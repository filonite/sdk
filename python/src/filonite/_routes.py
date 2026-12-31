from typing import NamedTuple

BASE_URL = "https://data.filonite.fr/v1"


class Route(NamedTuple):
    method: str
    path: str
    idempotency: bool


ROUTES = {
    "getMe": Route("GET", "/me", False),
    "listCreditMovements": Route("GET", "/credits/movements", False),
    "listCategories": Route("GET", "/categories", False),
    "searchListings": Route("GET", "/listings", True),
    "getSeller": Route("GET", "/sellers/{sellerId}", True),
    "resolveSeller": Route("POST", "/sellers/resolve", False),
    "comparePrices": Route("GET", "/prices/compare", True),
    "getListing": Route("GET", "/listings/{listingId}", True),
    "getListingBySource": Route("GET", "/listings/by-source/{source}/{externalId}", True),
    "listMonitors": Route("GET", "/monitors", False),
    "createMonitor": Route("POST", "/monitors", True),
    "previewMonitor": Route("POST", "/monitors/preview", True),
    "readSearchLink": Route("POST", "/search-links/read", False),
    "getMonitor": Route("GET", "/monitors/{monitorId}", False),
    "updateMonitor": Route("PATCH", "/monitors/{monitorId}", False),
    "deleteMonitor": Route("DELETE", "/monitors/{monitorId}", False),
    "listMonitorEvents": Route("GET", "/monitors/{monitorId}/events", False),
    "listEvents": Route("GET", "/events", False),
    "getEvent": Route("GET", "/events/{eventId}", False),
    "listIgnoredSellers": Route("GET", "/ignored-sellers", False),
    "ignoreSeller": Route("POST", "/ignored-sellers", False),
    "stopIgnoringSeller": Route("DELETE", "/ignored-sellers/{ignoredSellerId}", False),
    "listWebhooks": Route("GET", "/webhooks", False),
    "registerWebhook": Route("POST", "/webhooks", True),
    "updateWebhook": Route("PATCH", "/webhooks/{webhookId}", False),
    "deleteWebhook": Route("DELETE", "/webhooks/{webhookId}", False),
    "testWebhook": Route("POST", "/webhooks/{webhookId}/test", False),
    "listWebhookDeliveries": Route("GET", "/webhooks/{webhookId}/deliveries", False),
    "replayWebhookDelivery": Route("POST", "/webhooks/{webhookId}/deliveries/{deliveryId}/replay", False),
    "rotateWebhookSecret": Route("POST", "/webhooks/{webhookId}/rotate", False),
}
