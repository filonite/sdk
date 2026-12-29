import base64
import binascii
import hashlib
import hmac
import json
import re
import time
from collections.abc import Mapping
from typing import Any

from ._error import FiloniteError

MAX_AGE_SECONDS = 5 * 60


def _refused(message: str) -> FiloniteError:
    return FiloniteError("INVALID_SIGNATURE", message)


def verify_webhook(
    raw_body: bytes | str, headers: Mapping[str, str], secret: str
) -> dict[str, Any]:
    encoded = re.fullmatch(r"whsec_([A-Za-z0-9+/]+={0,2})", secret or "")
    try:
        key = base64.b64decode(encoded[1], validate=True) if encoded else b""
    except binascii.Error:
        key = b""
    if not key:
        raise _refused("Secret de webhook absent ou mal formé.")

    given = {name.lower(): value for name, value in headers.items()}
    webhook_id = given.get("webhook-id", "")
    timestamp = given.get("webhook-timestamp", "")
    if not webhook_id or not re.fullmatch(r"[0-9]{1,12}", timestamp):
        raise _refused("En-têtes de signature absents.")
    if abs(int(time.time()) - int(timestamp)) > MAX_AGE_SECONDS:
        raise _refused("Envoi trop ancien, ou horloge déréglée.")

    body = raw_body.encode() if isinstance(raw_body, str) else raw_body
    signed = f"{webhook_id}.{timestamp}.".encode() + body
    expected = b"v1," + base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest())
    signatures = given.get("webhook-signature", "").split(" ")
    if not any(hmac.compare_digest(signature.encode(), expected) for signature in signatures):
        raise _refused("Signature invalide.")
    event: dict[str, Any] = json.loads(body)["event"]
    return event
