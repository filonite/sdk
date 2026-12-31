from collections.abc import Iterator
from contextlib import contextmanager
from typing import Unpack, cast

from . import types as api
from ._error import FiloniteError
from ._routes import BASE_URL
from ._transport import Transport

PAGE_SIZE = 50


@contextmanager
def _page(cursor: str | None) -> Iterator[None]:
    try:
        yield
    except FiloniteError as error:
        error.cursor = cursor
        raise


class _Group:
    def __init__(self, transport: Transport) -> None:
        self._api = transport


class Credits(_Group):
    def list_movements(
        self, **query: Unpack[api.ListCreditMovementsParams]
    ) -> api.ListCreditMovementsReply:
        reply = self._api.send("listCreditMovements", query=query)
        return cast(api.ListCreditMovementsReply, reply)


class Categories(_Group):
    def list(self) -> api.ListCategoriesReply:
        return cast(api.ListCategoriesReply, self._api.send("listCategories"))


class Listings(_Group):
    def search(
        self, *, idempotency_key: str | None = None, **query: Unpack[api.SearchListingsParams]
    ) -> api.SearchListingsReply:
        reply = self._api.send("searchListings", query=query, idempotency_key=idempotency_key)
        return cast(api.SearchListingsReply, reply)

    def search_all(
        self,
        *,
        max: int,
        idempotency_key: str | None = None,
        **query: Unpack[api.SearchListingsParams],
    ) -> Iterator[api.Listing]:
        if isinstance(max, bool) or not isinstance(max, int) or max < 1:
            raise FiloniteError("INVALID_ARGUMENT", "`max` doit être un entier positif.")
        if "limit" in query:
            raise FiloniteError("INVALID_ARGUMENT", "Utilise `max`, pas `limit`.")
        return self._pages(max, idempotency_key, query)

    def _pages(
        self, left: int, key: str | None, query: api.SearchListingsParams
    ) -> Iterator[api.Listing]:
        cursor = query.get("cursor")
        while left > 0:
            asked = query.copy()
            asked["limit"] = min(left, PAGE_SIZE)
            if cursor is not None:
                asked["cursor"] = cursor
            with _page(cursor):
                found = self.search(idempotency_key=key, **asked)
            yield from found["listings"]
            if found["nextCursor"] is None:
                return
            left -= len(found["listings"])
            cursor, key = found["nextCursor"], None

    def get(self, listing_id: str, *, idempotency_key: str | None = None) -> api.GetListingReply:
        path = {"listingId": listing_id}
        reply = self._api.send("getListing", path=path, idempotency_key=idempotency_key)
        return cast(api.GetListingReply, reply)

    def get_by_source(
        self, external_id: str, *, idempotency_key: str | None = None
    ) -> api.GetListingBySourceReply:
        path = {"source": "leboncoin", "externalId": external_id}
        reply = self._api.send("getListingBySource", path=path, idempotency_key=idempotency_key)
        return cast(api.GetListingBySourceReply, reply)


class Sellers(_Group):
    def get(self, seller_id: str, *, idempotency_key: str | None = None) -> api.GetSellerReply:
        path = {"sellerId": seller_id}
        reply = self._api.send("getSeller", path=path, idempotency_key=idempotency_key)
        return cast(api.GetSellerReply, reply)

    def resolve(self, url: str) -> api.ResolveSellerReply:
        return cast(api.ResolveSellerReply, self._api.send("resolveSeller", body={"url": url}))


class Prices(_Group):
    def compare(
        self, *, idempotency_key: str | None = None, **query: Unpack[api.ComparePricesParams]
    ) -> api.ComparePricesReply:
        reply = self._api.send("comparePrices", query=query, idempotency_key=idempotency_key)
        return cast(api.ComparePricesReply, reply)


class Monitors(_Group):
    def list(self) -> api.ListMonitorsReply:
        return cast(api.ListMonitorsReply, self._api.send("listMonitors"))

    def create(
        self, *, idempotency_key: str | None = None, **body: Unpack[api.CreateMonitorBody]
    ) -> api.CreateMonitorReply:
        reply = self._api.send("createMonitor", body=body, idempotency_key=idempotency_key)
        return cast(api.CreateMonitorReply, reply)

    def preview(
        self, *, idempotency_key: str | None = None, **body: Unpack[api.PreviewMonitorBody]
    ) -> api.PreviewMonitorReply:
        reply = self._api.send("previewMonitor", body=body, idempotency_key=idempotency_key)
        return cast(api.PreviewMonitorReply, reply)

    def read_search_link(self, url: str) -> api.ReadSearchLinkReply:
        reply = self._api.send("readSearchLink", body={"url": url})
        return cast(api.ReadSearchLinkReply, reply)

    def get(self, monitor_id: str) -> api.GetMonitorReply:
        path = {"monitorId": monitor_id}
        return cast(api.GetMonitorReply, self._api.send("getMonitor", path=path))

    def update(
        self, monitor_id: str, **body: Unpack[api.UpdateMonitorBody]
    ) -> api.UpdateMonitorReply:
        reply = self._api.send("updateMonitor", path={"monitorId": monitor_id}, body=body)
        return cast(api.UpdateMonitorReply, reply)

    def delete(self, monitor_id: str) -> None:
        self._api.send("deleteMonitor", path={"monitorId": monitor_id})

    def list_events(
        self, monitor_id: str, **query: Unpack[api.ListMonitorEventsParams]
    ) -> api.ListMonitorEventsReply:
        reply = self._api.send("listMonitorEvents", path={"monitorId": monitor_id}, query=query)
        return cast(api.ListMonitorEventsReply, reply)

    def events(
        self, monitor_id: str, **query: Unpack[api.ListMonitorEventsParams]
    ) -> Iterator[api.Event]:
        cursor = query.get("cursor")
        while True:
            asked = query.copy()
            if cursor is not None:
                asked["cursor"] = cursor
            with _page(cursor):
                found = self.list_events(monitor_id, **asked)
            yield from found["events"]
            if not found["hasMore"] or found["nextCursor"] is None:
                return
            cursor = found["nextCursor"]


class Events(_Group):
    def list(self, **query: Unpack[api.ListEventsParams]) -> api.ListEventsReply:
        return cast(api.ListEventsReply, self._api.send("listEvents", query=query))

    def get(self, event_id: str) -> api.GetEventReply:
        return cast(api.GetEventReply, self._api.send("getEvent", path={"eventId": event_id}))


class IgnoredSellers(_Group):
    def list(self) -> api.ListIgnoredSellersReply:
        return cast(api.ListIgnoredSellersReply, self._api.send("listIgnoredSellers"))

    def add(self, event_id: str) -> api.IgnoreSellerReply:
        reply = self._api.send("ignoreSeller", body={"eventId": event_id})
        return cast(api.IgnoreSellerReply, reply)

    def remove(self, ignored_seller_id: str) -> None:
        self._api.send("stopIgnoringSeller", path={"ignoredSellerId": ignored_seller_id})


class Webhooks(_Group):
    def list(self) -> api.ListWebhooksReply:
        return cast(api.ListWebhooksReply, self._api.send("listWebhooks"))

    def create(
        self, *, idempotency_key: str | None = None, **body: Unpack[api.RegisterWebhookBody]
    ) -> api.RegisterWebhookReply:
        reply = self._api.send("registerWebhook", body=body, idempotency_key=idempotency_key)
        return cast(api.RegisterWebhookReply, reply)

    def update(
        self, webhook_id: str, **body: Unpack[api.UpdateWebhookBody]
    ) -> api.UpdateWebhookReply:
        reply = self._api.send("updateWebhook", path={"webhookId": webhook_id}, body=body)
        return cast(api.UpdateWebhookReply, reply)

    def delete(self, webhook_id: str) -> None:
        self._api.send("deleteWebhook", path={"webhookId": webhook_id})

    def test(self, webhook_id: str) -> api.TestWebhookReply:
        reply = self._api.send("testWebhook", path={"webhookId": webhook_id})
        return cast(api.TestWebhookReply, reply)

    def list_deliveries(
        self, webhook_id: str, **query: Unpack[api.ListWebhookDeliveriesParams]
    ) -> api.ListWebhookDeliveriesReply:
        path = {"webhookId": webhook_id}
        reply = self._api.send("listWebhookDeliveries", path=path, query=query)
        return cast(api.ListWebhookDeliveriesReply, reply)

    def replay_delivery(self, webhook_id: str, delivery_id: str) -> api.ReplayWebhookDeliveryReply:
        path = {"webhookId": webhook_id, "deliveryId": delivery_id}
        reply = self._api.send("replayWebhookDelivery", path=path)
        return cast(api.ReplayWebhookDeliveryReply, reply)

    def rotate_secret(self, webhook_id: str) -> api.RotateWebhookSecretReply:
        reply = self._api.send("rotateWebhookSecret", path={"webhookId": webhook_id})
        return cast(api.RotateWebhookSecretReply, reply)


class Filonite:
    def __init__(
        self, api_key: str | None = None, *, timeout: float = 30.0, base_url: str = BASE_URL
    ) -> None:
        self._api = Transport(api_key, timeout=timeout, base_url=base_url)
        self.credits = Credits(self._api)
        self.categories = Categories(self._api)
        self.listings = Listings(self._api)
        self.sellers = Sellers(self._api)
        self.prices = Prices(self._api)
        self.monitors = Monitors(self._api)
        self.events = Events(self._api)
        self.ignored_sellers = IgnoredSellers(self._api)
        self.webhooks = Webhooks(self._api)

    def me(self) -> api.GetMeReply:
        return cast(api.GetMeReply, self._api.send("getMe"))
