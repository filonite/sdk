from typing import Any, Literal, NotRequired, TypeAlias, TypedDict

UnknownModelsItem = TypedDict(
    "UnknownModelsItem",
    {
        "model": str,
        "closest": list[str],
    },
)

UnknownModels: TypeAlias = list[UnknownModelsItem]

PriceRange = TypedDict(
    "PriceRange",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
    },
)

PriceSummaryPricePerSquareMeter = TypedDict(
    "PriceSummaryPricePerSquareMeter",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
        "sampleSize": int,
    },
)

PriceSummary = TypedDict(
    "PriceSummary",
    {
        "status": Literal["ok", "insufficient_data"],
        "sampleSize": int,
        "price": PriceRange | None,
        "pricePerSquareMeter": PriceSummaryPricePerSquareMeter | None,
    },
)

PriceComparisonPricePerSquareMeter = TypedDict(
    "PriceComparisonPricePerSquareMeter",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
        "sampleSize": int,
    },
)

PriceComparisonPeriod = TypedDict(
    "PriceComparisonPeriod",
    {
        "requestedFrom": str,
        "from": str,
        "to": str,
        "coveredDays": int,
    },
)

PriceComparisonGroupsItemPricePerSquareMeter = TypedDict(
    "PriceComparisonGroupsItemPricePerSquareMeter",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
        "sampleSize": int,
    },
)

PriceComparisonGroupsItem = TypedDict(
    "PriceComparisonGroupsItem",
    {
        "status": Literal["ok", "insufficient_data"],
        "sampleSize": int,
        "price": PriceRange | None,
        "pricePerSquareMeter": PriceComparisonGroupsItemPricePerSquareMeter | None,
        "key": str,
    },
)

PriceComparison = TypedDict(
    "PriceComparison",
    {
        "status": Literal["ok", "insufficient_data"],
        "sampleSize": int,
        "price": PriceRange | None,
        "pricePerSquareMeter": PriceComparisonPricePerSquareMeter | None,
        "spread": Literal["narrow", "medium", "wide"] | None,
        "refineWith": list[str],
        "unknownModels": UnknownModels,
        "basis": Literal["asking_price"],
        "period": PriceComparisonPeriod,
        "limitReached": bool,
        "groups": list[PriceComparisonGroupsItem],
    },
)

Condition: TypeAlias = Literal["neuf", "comme_neuf", "reconditionne", "tres_bon_etat", "bon_etat", "satisfaisant", "pour_pieces"]

Category = TypedDict(
    "Category",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "label": str,
        "dailyVolume": int | None,
        "criteria": list[str],
    },
)

ListingAttributes = TypedDict(
    "ListingAttributes",
    {
        "brand": NotRequired[str],
        "model": NotRequired[str],
        "color": NotRequired[str],
        "storage": NotRequired[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go"]],
        "productType": NotRequired[Literal["console", "accessoires"]],
        "year": NotRequired[float],
        "mileage": NotRequired[float],
        "fuel": NotRequired[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "autre"]],
        "gearbox": NotRequired[Literal["manuelle", "automatique"]],
        "vehicleType": NotRequired[str],
        "doors": NotRequired[float],
        "seats": NotRequired[float],
        "horsePower": NotRequired[float],
        "engineSize": NotRequired[float],
        "critAir": NotRequired[str],
        "propertyType": NotRequired[Literal["maison", "appartement", "terrain", "parking", "autre"]],
        "surface": NotRequired[float],
        "landSurface": NotRequired[float],
        "rooms": NotRequired[float],
        "bedrooms": NotRequired[float],
        "bathrooms": NotRequired[float],
        "parkingSpaces": NotRequired[float],
        "floor": NotRequired[float],
        "buildingYear": NotRequired[float],
        "energyRating": NotRequired[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]],
        "heating": NotRequired[Literal["electrique", "gaz", "fioul", "solaire", "autre"]],
        "furnished": NotRequired[bool],
        "elevator": NotRequired[bool],
        "chargesIncluded": NotRequired[bool],
    },
)

ListingApproximatePosition = TypedDict(
    "ListingApproximatePosition",
    {
        "lat": float,
        "lng": float,
    },
)

ListingDelivery = TypedDict(
    "ListingDelivery",
    {
        "carriers": list[str],
        "modalities": list[str],
    },
)

Listing = TypedDict(
    "Listing",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "externalId": str,
        "url": str,
        "category": str,
        "title": str | None,
        "description": str | None,
        "priceCents": int,
        "condition": str | None,
        "attributes": ListingAttributes,
        "imageUrls": list[str],
        "sellerType": Literal["pro", "private"] | None,
        "sellerId": str | None,
        "department": str | None,
        "city": str | None,
        "zipcode": str | None,
        "approximatePosition": ListingApproximatePosition | None,
        "distanceKm": int | None,
        "delivery": ListingDelivery,
        "publishedAt": str | None,
        "firstSeenAt": str,
        "lastSeenAt": str,
    },
)

SellerRating = TypedDict(
    "SellerRating",
    {
        "score": float,
        "count": int | None,
        "observedAt": str,
    },
)

SellerObservedListings = TypedDict(
    "SellerObservedListings",
    {
        "last30Days": int,
        "last60Days": int,
        "limitReached": bool,
        "since": str,
    },
)

Seller = TypedDict(
    "Seller",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "type": Literal["pro", "private"],
        "name": str | None,
        "profileUrl": str,
        "siren": str | None,
        "rating": SellerRating | None,
        "observedListings": SellerObservedListings,
        "observedAt": str,
    },
)

MonitorCriteria = TypedDict(
    "MonitorCriteria",
    {
        "categories": NotRequired[list[str] | None],
        "words": NotRequired[list[list[str]]],
        "excludeTitleWords": NotRequired[list[list[str]]],
        "priceMinCents": NotRequired[int | None],
        "priceMaxCents": NotRequired[int | None],
        "surfaceMin": NotRequired[float | None],
        "surfaceMax": NotRequired[float | None],
        "yearMin": NotRequired[int | None],
        "yearMax": NotRequired[int | None],
        "mileageMin": NotRequired[int | None],
        "mileageMax": NotRequired[int | None],
        "conditions": NotRequired[list[Condition] | None],
        "brands": NotRequired[list[str] | None],
        "models": NotRequired[list[str] | None],
        "sellerType": NotRequired[Literal["pro", "private"] | None],
        "sellerId": NotRequired[str | None],
        "departments": NotRequired[list[str] | None],
        "near": NotRequired[str | None],
        "radiusKm": NotRequired[int | None],
    },
)

MonitorChanges = TypedDict(
    "MonitorChanges",
    {
        "categories": NotRequired[list[str] | None],
        "words": NotRequired[list[list[str]] | None],
        "excludeTitleWords": NotRequired[list[list[str]] | None],
        "priceMinCents": NotRequired[int | None],
        "priceMaxCents": NotRequired[int | None],
        "surfaceMin": NotRequired[float | None],
        "surfaceMax": NotRequired[float | None],
        "yearMin": NotRequired[int | None],
        "yearMax": NotRequired[int | None],
        "mileageMin": NotRequired[int | None],
        "mileageMax": NotRequired[int | None],
        "conditions": NotRequired[list[Condition] | None],
        "brands": NotRequired[list[str] | None],
        "models": NotRequired[list[str] | None],
        "sellerType": NotRequired[Literal["pro", "private"] | None],
        "departments": NotRequired[list[str] | None],
        "near": NotRequired[str | None],
        "radiusKm": NotRequired[int | None],
    },
)

Monitor = TypedDict(
    "Monitor",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "name": str | None,
        "status": Literal["active", "paused", "frozen", "capped"],
        "criteria": MonitorCriteria,
        "createdAt": str,
    },
)

Webhook = TypedDict(
    "Webhook",
    {
        "id": str,
        "format": Literal["json", "discord", "slack", "telegram"],
        "url": str,
        "name": str | None,
        "status": Literal["active", "needs_attention", "stopped"],
        "monitorIds": list[str] | None,
        "createdAt": str,
    },
)

LastDeliveryFields = TypedDict(
    "LastDeliveryFields",
    {
        "id": str,
        "state": Literal["waiting", "retrying", "delivered", "failed"],
        "statusCode": int | None,
        "at": str | None,
    },
)

LastDelivery: TypeAlias = LastDeliveryFields | None

ListedWebhook = TypedDict(
    "ListedWebhook",
    {
        "id": str,
        "format": Literal["json", "discord", "slack", "telegram"],
        "url": str,
        "name": str | None,
        "status": Literal["active", "needs_attention", "stopped"],
        "monitorIds": list[str] | None,
        "createdAt": str,
        "lastEvent": LastDelivery,
        "lastTest": LastDelivery,
    },
)

IgnoredSellerListing = TypedDict(
    "IgnoredSellerListing",
    {
        "title": str | None,
        "url": str,
    },
)

IgnoredSeller = TypedDict(
    "IgnoredSeller",
    {
        "id": str,
        "ignoredAt": str,
        "listing": IgnoredSellerListing | None,
    },
)

Event = TypedDict(
    "Event",
    {
        "id": str,
        "type": Literal["listing.matched"],
        "monitorId": str,
        "matchedAt": str,
        "matchedWords": list[str],
        "priceCentsAtMatch": int,
        "listing": Listing | None,
    },
)

GetMeReplyAccount = TypedDict(
    "GetMeReplyAccount",
    {
        "id": str,
        "status": Literal["active", "suspended"],
        "createdAt": str,
    },
)

GetMeReplyKey = TypedDict(
    "GetMeReplyKey",
    {
        "prefix": str,
        "scopes": list[Literal["read", "write"]],
    },
)

GetMeReplyCredits = TypedDict(
    "GetMeReplyCredits",
    {
        "remaining": int,
        "hourlyCost": int,
    },
)

GetMeReplyOffer = TypedDict(
    "GetMeReplyOffer",
    {
        "code": str,
        "label": str | None,
    },
)

GetMeReplyMonitors = TypedDict(
    "GetMeReplyMonitors",
    {
        "used": int,
        "max": int,
        "active": int,
        "paused": int,
        "frozen": int,
    },
)

GetMeReply = TypedDict(
    "GetMeReply",
    {
        "account": GetMeReplyAccount,
        "key": GetMeReplyKey,
        "credits": GetMeReplyCredits,
        "offer": GetMeReplyOffer,
        "monitors": GetMeReplyMonitors,
    },
)

ListCategoriesReply = TypedDict(
    "ListCategoriesReply",
    {
        "categories": list[Category],
    },
)

SearchListingsParams = TypedDict(
    "SearchListingsParams",
    {
        "categories": NotRequired[list[str]],
        "sellerId": NotRequired[str],
        "q": NotRequired[str],
        "words": NotRequired[list[str]],
        "titleWords": NotRequired[list[str]],
        "excludeTitleWords": NotRequired[list[str]],
        "priceMinCents": NotRequired[int],
        "priceMaxCents": NotRequired[int],
        "conditions": NotRequired[list[Condition]],
        "brands": NotRequired[list[str]],
        "models": NotRequired[list[str]],
        "sellerType": NotRequired[Literal["pro", "private"]],
        "departments": NotRequired[list[str]],
        "zipcodes": NotRequired[list[str]],
        "near": NotRequired[str],
        "radiusKm": NotRequired[int],
        "surfaceMin": NotRequired[float],
        "surfaceMax": NotRequired[float],
        "roomsMin": NotRequired[int],
        "roomsMax": NotRequired[int],
        "bedroomsMin": NotRequired[int],
        "bedroomsMax": NotRequired[int],
        "propertyTypes": NotRequired[list[Literal["maison", "appartement", "terrain", "parking", "autre"]]],
        "energyRatings": NotRequired[list[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]]],
        "furnished": NotRequired[bool],
        "yearMin": NotRequired[int],
        "yearMax": NotRequired[int],
        "mileageMin": NotRequired[int],
        "mileageMax": NotRequired[int],
        "fuels": NotRequired[list[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "autre"]]],
        "storages": NotRequired[list[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go"]]],
        "productTypes": NotRequired[list[Literal["console", "accessoires"]]],
        "since": NotRequired[str],
        "preferWords": NotRequired[list[str]],
        "limit": NotRequired[int],
        "cursor": NotRequired[str],
    },
)

SearchListingsReplyPeriod = TypedDict(
    "SearchListingsReplyPeriod",
    {
        "from": str,
        "to": str,
        "widened": bool,
    },
)

SearchListingsReply = TypedDict(
    "SearchListingsReply",
    {
        "listings": list[Listing],
        "nextCursor": str | None,
        "hasMore": bool,
        "period": SearchListingsReplyPeriod,
        "unmatchedWords": list[list[str]],
        "unknownModels": UnknownModels,
        "preferenceLimited": bool,
    },
)

GetSellerReply = TypedDict(
    "GetSellerReply",
    {
        "seller": Seller,
    },
)

ResolveSellerBody = TypedDict(
    "ResolveSellerBody",
    {
        "url": str,
    },
)

ResolveSellerReplySeller = TypedDict(
    "ResolveSellerReplySeller",
    {
        "id": str,
    },
)

ResolveSellerReply = TypedDict(
    "ResolveSellerReply",
    {
        "seller": ResolveSellerReplySeller,
    },
)

ComparePricesParams = TypedDict(
    "ComparePricesParams",
    {
        "categories": list[str],
        "q": NotRequired[str],
        "words": NotRequired[list[str]],
        "titleWords": NotRequired[list[str]],
        "excludeTitleWords": NotRequired[list[str]],
        "priceMinCents": NotRequired[int],
        "priceMaxCents": NotRequired[int],
        "conditions": NotRequired[list[Condition]],
        "brands": NotRequired[list[str]],
        "models": NotRequired[list[str]],
        "sellerType": NotRequired[Literal["pro", "private"]],
        "departments": NotRequired[list[str]],
        "zipcodes": NotRequired[list[str]],
        "near": NotRequired[str],
        "radiusKm": NotRequired[int],
        "surfaceMin": NotRequired[float],
        "surfaceMax": NotRequired[float],
        "roomsMin": NotRequired[int],
        "roomsMax": NotRequired[int],
        "bedroomsMin": NotRequired[int],
        "bedroomsMax": NotRequired[int],
        "propertyTypes": NotRequired[list[Literal["maison", "appartement", "terrain", "parking", "autre"]]],
        "energyRatings": NotRequired[list[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]]],
        "furnished": NotRequired[bool],
        "yearMin": NotRequired[int],
        "yearMax": NotRequired[int],
        "mileageMin": NotRequired[int],
        "mileageMax": NotRequired[int],
        "fuels": NotRequired[list[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "autre"]]],
        "storages": NotRequired[list[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go"]]],
        "productTypes": NotRequired[list[Literal["console", "accessoires"]]],
        "since": NotRequired[str],
        "groupBy": NotRequired[Literal["department", "zipcode", "week", "word"]],
        "groupWord": NotRequired[str],
    },
)

ComparePricesReply = TypedDict(
    "ComparePricesReply",
    {
        "comparison": PriceComparison,
    },
)

GetListingReply = TypedDict(
    "GetListingReply",
    {
        "listing": Listing,
    },
)

GetListingBySourceReply = TypedDict(
    "GetListingBySourceReply",
    {
        "listing": Listing,
    },
)

ListMonitorsReply = TypedDict(
    "ListMonitorsReply",
    {
        "monitors": list[Monitor],
    },
)

CreateMonitorBody = TypedDict(
    "CreateMonitorBody",
    {
        "name": NotRequired[str | None],
        "criteria": MonitorCriteria,
    },
)

CreateMonitorReply = TypedDict(
    "CreateMonitorReply",
    {
        "monitor": Monitor,
        "unknownModels": UnknownModels,
        "sameSellerMonitorIds": list[str],
    },
)

PreviewMonitorBody = TypedDict(
    "PreviewMonitorBody",
    {
        "criteria": MonitorCriteria,
    },
)

PreviewMonitorReplyPeriod = TypedDict(
    "PreviewMonitorReplyPeriod",
    {
        "from": str,
        "to": str,
    },
)

PreviewMonitorReply = TypedDict(
    "PreviewMonitorReply",
    {
        "listings": list[Listing],
        "period": PreviewMonitorReplyPeriod,
        "unknownModels": UnknownModels,
    },
)

GetMonitorReply = TypedDict(
    "GetMonitorReply",
    {
        "monitor": Monitor,
    },
)

UpdateMonitorBody = TypedDict(
    "UpdateMonitorBody",
    {
        "name": NotRequired[str | None],
        "criteria": NotRequired[MonitorChanges],
        "paused": NotRequired[bool],
    },
)

UpdateMonitorReply = TypedDict(
    "UpdateMonitorReply",
    {
        "monitor": Monitor,
        "unknownModels": UnknownModels,
    },
)

ListMonitorEventsParams = TypedDict(
    "ListMonitorEventsParams",
    {
        "since": NotRequired[str],
        "cursor": NotRequired[str],
        "limit": NotRequired[int],
    },
)

ListMonitorEventsReply = TypedDict(
    "ListMonitorEventsReply",
    {
        "events": list[Event],
        "nextCursor": str | None,
        "hasMore": bool,
    },
)

GetEventReply = TypedDict(
    "GetEventReply",
    {
        "event": Event,
    },
)

ListIgnoredSellersReply = TypedDict(
    "ListIgnoredSellersReply",
    {
        "ignoredSellers": list[IgnoredSeller],
    },
)

IgnoreSellerBody = TypedDict(
    "IgnoreSellerBody",
    {
        "eventId": str,
    },
)

IgnoreSellerReply = TypedDict(
    "IgnoreSellerReply",
    {
        "ignoredSeller": IgnoredSeller,
    },
)

ListWebhooksReply = TypedDict(
    "ListWebhooksReply",
    {
        "webhooks": list[ListedWebhook],
    },
)

RegisterWebhookBody = TypedDict(
    "RegisterWebhookBody",
    {
        "url": str,
        "monitorIds": NotRequired[list[str] | None],
    },
)

RegisterWebhookReply = TypedDict(
    "RegisterWebhookReply",
    {
        "webhook": Webhook,
        "secret": NotRequired[str | None],
    },
)

UpdateWebhookBody = TypedDict(
    "UpdateWebhookBody",
    {
        "monitorIds": list[str] | None,
    },
)

UpdateWebhookReply = TypedDict(
    "UpdateWebhookReply",
    {
        "webhook": Webhook,
    },
)

TestWebhookReplyDelivery = TypedDict(
    "TestWebhookReplyDelivery",
    {
        "id": str,
    },
)

TestWebhookReply = TypedDict(
    "TestWebhookReply",
    {
        "delivery": TestWebhookReplyDelivery,
    },
)

RotateWebhookSecretReply = TypedDict(
    "RotateWebhookSecretReply",
    {
        "webhook": Webhook,
        "secret": str,
    },
)
