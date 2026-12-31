import http.client
import json
import os
import random
import re
import time
import urllib.error
import urllib.request
import uuid
from collections.abc import Callable, Mapping
from typing import Any
from urllib.parse import quote, urlencode, urlsplit

from ._error import FiloniteError
from ._routes import BASE_URL, ROUTES
from ._version import VERSION

MAX_RETRIES = 2
MAX_WAIT = 60.0
DEFAULT_WAITS = (1.0, 3.0)
SAME_KEY_CODES = {"OPERATION_IN_PROGRESS", "MONITOR_CONFLICT"}
LASTING_CODES = {
    "MONITOR_CREATION_RATE_LIMITED",
    "WEBHOOK_TEST_RATE_LIMITED",
    "SEARCH_DEGRADED",
    "MONITOR_CAPACITY_REACHED",
}
REPEATABLE_POSTS = {"resolveSeller", "readSearchLink", "createMonitor"}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args: Any, **kwargs: Any) -> None:
        return None


def _invalid_argument(message: str) -> FiloniteError:
    return FiloniteError("INVALID_ARGUMENT", message)


def _read_key(given: str | None) -> str:
    key = os.environ.get("FILONITE_API_KEY", "") if given is None else given
    if not key:
        raise _invalid_argument("Clé d'API absente. Donne `api_key`, ou remplis FILONITE_API_KEY.")
    if not re.fullmatch(r"[\x21-\x7e]+", key):
        raise _invalid_argument(
            "Clé d'API mal formée : elle contient une espace ou un retour à la ligne."
        )
    return key


def _read_base_url(given: str) -> str:
    url = urlsplit(given)
    local = url.hostname in ("localhost", "127.0.0.1")
    if not url.hostname or not (url.scheme == "https" or (url.scheme == "http" and local)):
        raise _invalid_argument("`base_url` doit commencer par https://.")
    return given.rstrip("/")


def _segment(name: str, value: object) -> str:
    if not isinstance(value, str) or value in ("", ".", ".."):
        raise _invalid_argument(f"`{name}` est vide ou invalide.")
    return quote(value, safe="")


def _query_string(query: Mapping[str, Any]) -> str:
    pairs = [
        (name, str(item).lower() if isinstance(item, bool) else str(item))
        for name, value in query.items()
        for item in (value if isinstance(value, (list, tuple)) else [value])
        if item is not None
    ]
    return f"?{urlencode(pairs)}" if pairs else ""


def _parse(data: bytes) -> dict[str, Any] | None:
    try:
        value = json.loads(data)
    except ValueError:
        return None
    return value if isinstance(value, dict) else None


def _wait_before(retry: int, retry_after: str | None) -> float:
    if retry_after is not None and re.fullmatch(r"[0-9]+", retry_after):
        return float(retry_after)
    base = DEFAULT_WAITS[retry] if retry < len(DEFAULT_WAITS) else MAX_WAIT
    return base * (1 + random.random() / 4)


class _Failure(Exception):
    def __init__(
        self, error: FiloniteError, lost: bool = False, retry_after: str | None = None
    ) -> None:
        self.error = error
        self.lost = lost
        self.retry_after = retry_after


class Transport:
    def __init__(
        self,
        api_key: str | None = None,
        *,
        timeout: float = 30.0,
        base_url: str = BASE_URL,
        sleep: Callable[[float], None] = time.sleep,
    ) -> None:
        self.__api_key = _read_key(api_key)
        self._base_url = _read_base_url(base_url)
        self._timeout = timeout
        self._sleep = sleep
        self._opener = urllib.request.build_opener(_NoRedirect)

    def __getstate__(self) -> None:
        raise TypeError("Un client Filonite ne s'enregistre pas : il contient ta clé.")

    def send(
        self,
        route_id: str,
        *,
        path: Mapping[str, str] | None = None,
        query: Mapping[str, Any] | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        route = ROUTES[route_id]
        key = (idempotency_key or str(uuid.uuid4())) if route.idempotency else None
        filled = route.path
        for name in re.findall(r"\{(\w+)\}", route.path):
            filled = filled.replace(f"{{{name}}}", _segment(name, (path or {}).get(name)))
        url = self._base_url + filled + _query_string(query or {})
        repeatable = route.method != "POST" or route_id in REPEATABLE_POSTS

        lost_before = False
        retry = 0
        while True:
            try:
                return self._attempt(route.method, url, body, key)
            except _Failure as failure:
                error, lost, retry_after = failure.error, failure.lost, failure.retry_after
            if route_id == "deleteWebhook" and lost_before and error.status == 404:
                return None
            lost_before = lost_before or lost

            passing = error.code not in LASTING_CODES and (
                error.status == 429
                or (
                    repeatable
                    and (
                        lost
                        or error.status == 503
                        or (key is not None and error.code in SAME_KEY_CODES)
                    )
                )
            )
            pause = _wait_before(retry, retry_after)
            if not passing or retry >= MAX_RETRIES or pause > MAX_WAIT:
                raise error
            self._sleep(pause)
            retry += 1

    def _attempt(
        self, method: str, url: str, body: Mapping[str, Any] | None, key: str | None
    ) -> Any:
        headers = {
            "Authorization": f"Bearer {self.__api_key}",
            "Accept": "application/json",
            "User-Agent": f"filonite-python/{VERSION}",
        }
        if key is not None:
            headers["Idempotency-Key"] = key
        data = None
        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode()

        try:
            request = urllib.request.Request(url, data=data, headers=headers, method=method)
            try:
                with self._opener.open(request, timeout=self._timeout) as response:
                    status, reply_headers, content = (
                        response.status,
                        response.headers,
                        response.read(),
                    )
            except urllib.error.HTTPError as refusal:
                with refusal:
                    status, reply_headers, content = (
                        refusal.code,
                        refusal.headers,
                        refusal.read(),
                    )
        except (OSError, http.client.HTTPException) as cause:
            reason = getattr(cause, "reason", cause)
            code, message = (
                ("TIMEOUT", "Filonite n'a pas répondu à temps.")
                if isinstance(reason, TimeoutError)
                else ("NETWORK_ERROR", "Filonite est injoignable.")
            )
            error = FiloniteError(code, message, idempotency_key=key)
            error.__cause__ = cause
            raise _Failure(error, lost=True) from None

        if 300 <= status < 400:
            raise _Failure(
                FiloniteError(
                    "REDIRECT_REFUSED",
                    "Redirection refusée : ta clé n'y est pas envoyée.",
                    status=status,
                    idempotency_key=key,
                )
            )
        if status == 204:
            return None
        parsed = _parse(content)
        if status < 300:
            if parsed is None:
                raise _Failure(
                    FiloniteError(
                        "INVALID_RESPONSE",
                        "Réponse illisible.",
                        status=status,
                        idempotency_key=key,
                    ),
                    lost=True,
                )
            return parsed
        given = (parsed or {}).get("error")
        refusal_body = given if isinstance(given, dict) else {}
        raise _Failure(
            FiloniteError(
                refusal_body.get("code") or f"HTTP_{status}",
                refusal_body.get("message") or f"Filonite a répondu {status}.",
                status=status,
                details=refusal_body.get("details"),
                idempotency_key=key,
            ),
            lost=status in (500, 502, 504) or 520 <= status <= 527,
            retry_after=reply_headers.get("Retry-After"),
        )
