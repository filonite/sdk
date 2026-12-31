import json
import pickle
import threading
import time
import traceback
import unittest
from collections.abc import Callable
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from unittest import mock

from filonite import Filonite, FiloniteError, verify_webhook
from filonite._routes import ROUTES
from filonite._transport import Transport

API_KEY = "cle-inventee-0001"
CASES = Path(__file__).parents[2] / "cases"

REQUESTS: dict[str, dict[str, Any]] = {
    "createMonitor": {"body": {"criteria": {}}},
    "registerWebhook": {"body": {"url": "https://exemple.fr"}},
    "updateMonitor": {"path": {"monitorId": "r1"}, "body": {"paused": True}},
    "rotateWebhookSecret": {"path": {"webhookId": "w1"}},
    "testWebhook": {"path": {"webhookId": "w1"}},
    "deleteWebhook": {"path": {"webhookId": "w1"}},
}


class Server:
    def __init__(self, replies: list[Any], elsewhere: str = "") -> None:
        received: list[tuple[str, str, Any, bytes]] = []

        class Handler(BaseHTTPRequestHandler):
            def reply(self) -> None:
                length = int(self.headers.get("Content-Length") or 0)
                received.append((self.command, self.path, self.headers, self.rfile.read(length)))
                reply = replies.pop(0) if replies else {}
                if reply == "perdue":
                    self.close_connection = True
                    return
                if reply == "lente":
                    time.sleep(0.3)
                    return
                headers = {}
                status, content = 200, b"{}"
                if reply == "illisible":
                    content = b"<html>"
                elif reply == "redirection":
                    status, headers["Location"] = 302, elsewhere
                elif isinstance(reply, dict):
                    content = json.dumps(reply).encode()
                else:
                    status, code, after = (
                        [*reply, None, None][:3] if isinstance(reply, list) else (reply, None, None)
                    )
                    if status >= 400:
                        error = {"error": {"code": code, "message": "refus"}}
                        content = json.dumps(error).encode() if code else b""
                    if after is not None:
                        headers["Retry-After"] = str(after)
                self.send_response(status)
                for name, value in headers.items():
                    self.send_header(name, value)
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)

            do_GET = do_POST = do_PATCH = do_DELETE = reply

            def log_message(self, *args: Any) -> None:
                pass

        self.received = received
        self._http = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self._http.server_port}/v1"
        threading.Thread(target=self._http.serve_forever, args=(0.01,), daemon=True).start()

    def close(self) -> None:
        self._http.shutdown()
        self._http.server_close()


class WithServer(unittest.TestCase):
    def serve(self, replies: list[Any], elsewhere: str = "") -> Server:
        server = Server(replies, elsewhere)
        self.addCleanup(server.close)
        return server


class Retries(WithServer):
    def test_scenarios_communs(self) -> None:
        for case in json.loads((CASES / "retries.json").read_text())["cases"]:
            with self.subTest(case["name"]):
                elsewhere = self.serve([])
                server = self.serve([*case["replies"]], elsewhere.url)
                waits: list[float] = []
                transport = Transport(API_KEY, base_url=server.url, sleep=waits.append)
                try:
                    transport.send(case["call"], **REQUESTS.get(case["call"], {}))
                    outcome = "ok"
                except FiloniteError as error:
                    outcome = error.code
                self.assertEqual(outcome, case["result"])
                self.assertEqual(len(server.received), case["requests"])
                self.assertEqual(len({r[2]["Idempotency-Key"] for r in server.received}), 1)
                self.assertEqual(len(waits), len(case["waits"]))
                for wait, (least, most) in zip(waits, case["waits"], strict=True):
                    self.assertTrue(least <= wait <= most, wait)
                self.assertEqual(elsewhere.received, [])

    def test_delai_depasse(self) -> None:
        server = self.serve(["lente"] * 3)
        transport = Transport(API_KEY, base_url=server.url, timeout=0.05, sleep=lambda _: None)
        with self.assertRaises(FiloniteError) as caught:
            transport.send("getMe")
        self.assertEqual(caught.exception.code, "TIMEOUT")
        self.assertEqual(len(server.received), 3)


class ApiKey(WithServer):
    def test_jamais_affichee(self) -> None:
        server = self.serve([[401, "UNAUTHORIZED"]])
        client = Filonite(API_KEY, base_url=server.url)
        with self.assertRaises(FiloniteError) as caught:
            client.me()
        error = caught.exception
        shown = [repr(client), repr(client._api), repr(error), str(vars(error))]
        shown += traceback.format_exception(error)
        self.assertNotIn(API_KEY, "".join(shown))
        with self.assertRaises(TypeError):
            pickle.dumps(client)

    def test_refusee_sans_etre_repetee(self) -> None:
        with (
            mock.patch.dict("os.environ", clear=True),
            self.assertRaisesRegex(FiloniteError, "absente"),
        ):
            Filonite()
        for key in (f"{API_KEY}\n", f"{API_KEY} x", f"{API_KEY}é"):
            with self.assertRaises(FiloniteError) as caught:
                Filonite(key)
            self.assertNotIn("cle-", str(caught.exception))

    def test_adresse_chiffree(self) -> None:
        for url in ("http://exemple.fr", "http://localhost.exemple.fr", "ftp://x", "x"):
            with self.assertRaisesRegex(FiloniteError, "https"):
                Filonite(API_KEY, base_url=url)


class Requests(WithServer):
    def test_adresse_et_parametres(self) -> None:
        server = self.serve([])
        client = Filonite(API_KEY, base_url=server.url)
        client.listings.search(categories=["velos", "motos"], q="a&b é", furnished=False)
        client.listings.get("a/../b?c")
        self.assertEqual(
            [request[1] for request in server.received],
            [
                "/v1/listings?categories=velos&categories=motos&q=a%26b+%C3%A9&furnished=false",
                "/v1/listings/a%2F..%2Fb%3Fc",
            ],
        )
        for empty in ("", ".", ".."):
            with self.assertRaisesRegex(FiloniteError, "listingId"):
                client.listings.get(empty)

    def test_toutes_les_routes(self) -> None:
        calls: dict[str, Callable[[Filonite], Any]] = {
            "getMe": lambda f: f.me(),
            "listCreditMovements": lambda f: f.credits.list_movements(limit=10),
            "listCategories": lambda f: f.categories.list(),
            "searchListings": lambda f: f.listings.search(categories=["velos"]),
            "getListing": lambda f: f.listings.get("x1"),
            "getListingBySource": lambda f: f.listings.get_by_source("x1"),
            "getSeller": lambda f: f.sellers.get("x1"),
            "resolveSeller": lambda f: f.sellers.resolve("https://www.leboncoin.fr/ad/velos/1"),
            "comparePrices": lambda f: f.prices.compare(categories=["velos"]),
            "listMonitors": lambda f: f.monitors.list(),
            "createMonitor": lambda f: f.monitors.create(criteria={"priceMaxCents": 100}),
            "previewMonitor": lambda f: f.monitors.preview(criteria={"priceMaxCents": 100}),
            "readSearchLink": lambda f: f.monitors.read_search_link(
                "https://www.leboncoin.fr/recherche?text=velo"
            ),
            "getMonitor": lambda f: f.monitors.get("x1"),
            "updateMonitor": lambda f: f.monitors.update("x1", paused=True),
            "deleteMonitor": lambda f: f.monitors.delete("x1"),
            "listMonitorEvents": lambda f: f.monitors.list_events("x1"),
            "listEvents": lambda f: f.events.list(),
            "getEvent": lambda f: f.events.get("x1"),
            "listIgnoredSellers": lambda f: f.ignored_sellers.list(),
            "ignoreSeller": lambda f: f.ignored_sellers.add("x1"),
            "stopIgnoringSeller": lambda f: f.ignored_sellers.remove("x1"),
            "listWebhooks": lambda f: f.webhooks.list(),
            "registerWebhook": lambda f: f.webhooks.create(url="https://exemple.fr"),
            "updateWebhook": lambda f: f.webhooks.update("x1", monitorIds=None),
            "deleteWebhook": lambda f: f.webhooks.delete("x1"),
            "testWebhook": lambda f: f.webhooks.test("x1"),
            "listWebhookDeliveries": lambda f: f.webhooks.list_deliveries("x1", limit=10),
            "replayWebhookDelivery": lambda f: f.webhooks.replay_delivery("x1", "x1"),
            "rotateWebhookSecret": lambda f: f.webhooks.rotate_secret("x1"),
        }
        self.assertEqual(set(calls), set(ROUTES))
        server = self.serve([])
        client = Filonite(API_KEY, base_url=server.url)
        for route_id, call in calls.items():
            call(client)
            method, path, _, _ = server.received[-1]
            expected = ROUTES[route_id].path.replace("{source}", "leboncoin")
            for name in (
                "listingId",
                "externalId",
                "sellerId",
                "monitorId",
                "eventId",
                "ignoredSellerId",
                "webhookId",
                "deliveryId",
            ):
                expected = expected.replace(f"{{{name}}}", "x1")
            self.assertEqual(
                (method, path.split("?")[0]), (ROUTES[route_id].method, f"/v1{expected}")
            )
        bodies = {path: body for _, path, _, body in server.received if body}
        self.assertEqual(json.loads(bodies["/v1/webhooks/x1"]), {"monitorIds": None})


class Pagination(WithServer):
    def test_s_arrete_au_maximum(self) -> None:
        first = [{"id": str(index)} for index in range(50)]
        server = self.serve(
            [
                {"listings": first, "nextCursor": "c2"},
                {"listings": [{"id": "50"}, {"id": "51"}], "nextCursor": "c3"},
            ]
        )
        client = Filonite(API_KEY, base_url=server.url)
        self.assertEqual(len(list(client.listings.search_all(q="velo", max=52))), 52)
        self.assertEqual(
            [request[1] for request in server.received],
            ["/v1/listings?q=velo&limit=50", "/v1/listings?q=velo&limit=2&cursor=c2"],
        )
        self.assertEqual(len({request[2]["Idempotency-Key"] for request in server.received}), 2)

    def test_page_en_echec(self) -> None:
        server = self.serve(
            [{"listings": [{"id": "1"}], "nextCursor": "c2"}, [402, "INSUFFICIENT_CREDITS"]]
        )
        pages = Filonite(API_KEY, base_url=server.url).listings.search_all(max=100)
        self.assertEqual(next(pages)["id"], "1")
        with self.assertRaises(FiloniteError) as caught:
            next(pages)
        self.assertEqual(caught.exception.cursor, "c2")
        self.assertEqual(caught.exception.idempotency_key, server.received[1][2]["Idempotency-Key"])

    def test_maximum_exige_des_l_appel(self) -> None:
        client = Filonite(API_KEY)
        wrongs: list[Any] = [0, -1, 1.5, True]
        for wrong in wrongs:
            with self.assertRaisesRegex(FiloniteError, "max"):
                client.listings.search_all(max=wrong)

    def test_evenements(self) -> None:
        server = self.serve(
            [
                {"events": [{"id": "1"}], "nextCursor": "c2", "hasMore": True},
                {"events": [{"id": "2"}], "nextCursor": "c3", "hasMore": False},
            ]
        )
        events = Filonite(API_KEY, base_url=server.url).monitors.events("x1")
        self.assertEqual([event["id"] for event in events], ["1", "2"])
        self.assertEqual(server.received[1][1], "/v1/monitors/x1/events?cursor=c2")


class Webhook(unittest.TestCase):
    def test_cas_signes_par_le_serveur(self) -> None:
        signatures = json.loads((CASES / "webhook-signatures.json").read_text())
        for case in signatures["cases"]:
            with (
                self.subTest(case["name"]),
                mock.patch("time.time", return_value=signatures["now"]),
            ):
                given = (case["body"].encode(), case["headers"], case["secret"])
                if case["valid"]:
                    self.assertEqual(verify_webhook(*given), json.loads(case["body"])["event"])
                else:
                    with self.assertRaises(FiloniteError) as caught:
                        verify_webhook(*given)
                    self.assertEqual(caught.exception.code, "INVALID_SIGNATURE")


if __name__ == "__main__":
    unittest.main()
