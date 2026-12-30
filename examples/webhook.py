import os
from http.server import BaseHTTPRequestHandler, HTTPServer

from filonite import FiloniteError, verify_webhook

MAX_BODY_BYTES = 1_000_000
secret = os.environ["FILONITE_WEBHOOK_SECRET"]
seen: set[str] = set()


class Webhook(BaseHTTPRequestHandler):
    timeout = 10

    def do_POST(self) -> None:
        length = self.headers.get("Content-Length", "")
        if not length.isdecimal():
            return self.reply(411)
        if int(length) > MAX_BODY_BYTES:
            return self.reply(413)
        try:
            event = verify_webhook(self.rfile.read(int(length)), dict(self.headers), secret)
        except FiloniteError:
            return self.reply(401)
        if event["id"] not in seen:
            seen.add(event["id"])
            if event["type"] == "listing.matched" and event["listing"]:
                print(event["listing"]["title"], event["listing"]["url"], flush=True)
            if event["type"] == "webhook.test":
                print("Essai reçu.", flush=True)
        self.reply(200)

    def reply(self, status: int) -> None:
        self.send_response(status)
        self.send_header("Content-Length", "0")
        self.end_headers()


port = int(os.environ.get("PORT", "3000"))
print(f"À l'écoute sur le port {port}.", flush=True)
HTTPServer(("", port), Webhook).serve_forever()
