export const BASE_URL = "https://data.filonite.fr/v1";

export const ROUTES = {
  getMe: { method: "GET", path: "/me", idempotency: false },
  listCategories: { method: "GET", path: "/categories", idempotency: false },
  searchListings: { method: "GET", path: "/listings", idempotency: true },
  getSeller: { method: "GET", path: "/sellers/{sellerId}", idempotency: true },
  resolveSeller: { method: "POST", path: "/sellers/resolve", idempotency: false },
  comparePrices: { method: "GET", path: "/prices/compare", idempotency: true },
  getListing: { method: "GET", path: "/listings/{listingId}", idempotency: true },
  getListingBySource: { method: "GET", path: "/listings/by-source/{source}/{externalId}", idempotency: true },
  listMonitors: { method: "GET", path: "/monitors", idempotency: false },
  createMonitor: { method: "POST", path: "/monitors", idempotency: true },
  previewMonitor: { method: "POST", path: "/monitors/preview", idempotency: true },
  getMonitor: { method: "GET", path: "/monitors/{monitorId}", idempotency: false },
  updateMonitor: { method: "PATCH", path: "/monitors/{monitorId}", idempotency: false },
  deleteMonitor: { method: "DELETE", path: "/monitors/{monitorId}", idempotency: false },
  listMonitorEvents: { method: "GET", path: "/monitors/{monitorId}/events", idempotency: false },
  getEvent: { method: "GET", path: "/events/{eventId}", idempotency: false },
  listIgnoredSellers: { method: "GET", path: "/ignored-sellers", idempotency: false },
  ignoreSeller: { method: "POST", path: "/ignored-sellers", idempotency: false },
  stopIgnoringSeller: { method: "DELETE", path: "/ignored-sellers/{ignoredSellerId}", idempotency: false },
  listWebhooks: { method: "GET", path: "/webhooks", idempotency: false },
  registerWebhook: { method: "POST", path: "/webhooks", idempotency: true },
  updateWebhook: { method: "PATCH", path: "/webhooks/{webhookId}", idempotency: false },
  deleteWebhook: { method: "DELETE", path: "/webhooks/{webhookId}", idempotency: false },
  testWebhook: { method: "POST", path: "/webhooks/{webhookId}/test", idempotency: false },
  rotateWebhookSecret: { method: "POST", path: "/webhooks/{webhookId}/rotate", idempotency: false },
} as const;

export type RouteId = keyof typeof ROUTES;

export type UnknownModels = Array<{
  model: string;
  closest: string[];
}>;

export type PriceRange = {
  medianCents: number;
  p25Cents: number | null;
  p75Cents: number | null;
};

export type PriceSummary = {
  status: "ok" | "insufficient_data";
  sampleSize: number;
  price: PriceRange | null;
  pricePerSquareMeter: PriceRange & {
    sampleSize: number;
  } | null;
};

export type PriceComparison = PriceSummary & {
  spread: "narrow" | "medium" | "wide" | null;
  refineWith: string[];
  unknownModels: UnknownModels;
  basis: "asking_price";
  period: {
    requestedFrom: string;
    from: string;
    to: string;
    coveredDays: number;
  };
  limitReached: boolean;
  groups: Array<PriceSummary & {
    key: string;
  }>;
};

export type Condition = "neuf" | "comme_neuf" | "reconditionne" | "tres_bon_etat" | "bon_etat" | "satisfaisant" | "pour_pieces";

export type Category = {
  id: string;
  source: "leboncoin";
  label: string;
  dailyVolume: number | null;
  criteria: string[];
};

export type Listing = {
  id: string;
  source: "leboncoin";
  externalId: string;
  url: string;
  category: string;
  title: string | null;
  description: string | null;
  priceCents: number;
  condition: string | null;
  attributes: {
    brand?: string | undefined;
    model?: string | undefined;
    color?: string | undefined;
    storage?: "8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go" | undefined;
    productType?: "console" | "accessoires" | undefined;
    year?: number | undefined;
    mileage?: number | undefined;
    fuel?: "essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "autre" | undefined;
    gearbox?: "manuelle" | "automatique" | undefined;
    vehicleType?: string | undefined;
    doors?: number | undefined;
    seats?: number | undefined;
    horsePower?: number | undefined;
    engineSize?: number | undefined;
    critAir?: string | undefined;
    propertyType?: "maison" | "appartement" | "terrain" | "parking" | "autre" | undefined;
    surface?: number | undefined;
    landSurface?: number | undefined;
    rooms?: number | undefined;
    bedrooms?: number | undefined;
    bathrooms?: number | undefined;
    parkingSpaces?: number | undefined;
    floor?: number | undefined;
    buildingYear?: number | undefined;
    energyRating?: "a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis" | undefined;
    heating?: "electrique" | "gaz" | "fioul" | "solaire" | "autre" | undefined;
    furnished?: boolean | undefined;
    elevator?: boolean | undefined;
    chargesIncluded?: boolean | undefined;
    [key: string]: string | number | boolean | undefined;
  };
  imageUrls: string[];
  sellerType: "pro" | "private" | null;
  sellerId: string | null;
  department: string | null;
  city: string | null;
  zipcode: string | null;
  approximatePosition: {
    lat: number;
    lng: number;
  } | null;
  distanceKm: number | null;
  delivery: {
    carriers: string[];
    modalities: string[];
  };
  publishedAt: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
};

export type Seller = {
  id: string;
  source: "leboncoin";
  type: "pro" | "private";
  name: string | null;
  profileUrl: string;
  siren: string | null;
  rating: {
    score: number;
    count: number | null;
    observedAt: string;
  } | null;
  observedListings: {
    last30Days: number;
    last60Days: number;
    limitReached: boolean;
    since: string;
  };
  observedAt: string;
};

export type MonitorCriteria = {
  categories?: string[] | null | undefined;
  words?: string[][] | undefined;
  excludeTitleWords?: string[][] | undefined;
  priceMinCents?: number | null | undefined;
  priceMaxCents?: number | null | undefined;
  surfaceMin?: number | null | undefined;
  surfaceMax?: number | null | undefined;
  yearMin?: number | null | undefined;
  yearMax?: number | null | undefined;
  mileageMin?: number | null | undefined;
  mileageMax?: number | null | undefined;
  conditions?: Condition[] | null | undefined;
  brands?: string[] | null | undefined;
  models?: string[] | null | undefined;
  sellerType?: "pro" | "private" | null | undefined;
  sellerId?: string | null | undefined;
  departments?: string[] | null | undefined;
  near?: string | null | undefined;
  radiusKm?: number | null | undefined;
};

export type MonitorChanges = {
  categories?: string[] | null | undefined;
  words?: string[][] | null | undefined;
  excludeTitleWords?: string[][] | null | undefined;
  priceMinCents?: number | null | undefined;
  priceMaxCents?: number | null | undefined;
  surfaceMin?: number | null | undefined;
  surfaceMax?: number | null | undefined;
  yearMin?: number | null | undefined;
  yearMax?: number | null | undefined;
  mileageMin?: number | null | undefined;
  mileageMax?: number | null | undefined;
  conditions?: Condition[] | null | undefined;
  brands?: string[] | null | undefined;
  models?: string[] | null | undefined;
  sellerType?: "pro" | "private" | null | undefined;
  departments?: string[] | null | undefined;
  near?: string | null | undefined;
  radiusKm?: number | null | undefined;
};

export type Monitor = {
  id: string;
  source: "leboncoin";
  name: string | null;
  status: "active" | "paused" | "frozen" | "capped";
  criteria: MonitorCriteria;
  createdAt: string;
};

export type Webhook = {
  id: string;
  format: "json" | "discord" | "slack" | "telegram";
  url: string;
  name: string | null;
  status: "active" | "needs_attention" | "stopped";
  monitorIds: string[] | null;
  createdAt: string;
};

export type ListedWebhook = Webhook & {
  lastEvent: LastDelivery;
  lastTest: LastDelivery;
};

export type LastDelivery = {
  id: string;
  state: "waiting" | "retrying" | "delivered" | "failed";
  statusCode: number | null;
  at: string | null;
} | null;

export type IgnoredSeller = {
  id: string;
  ignoredAt: string;
  listing: {
    title: string | null;
    url: string;
  } | null;
};

export type Event = {
  id: string;
  type: "listing.matched";
  monitorId: string;
  matchedAt: string;
  matchedWords: string[];
  priceCentsAtMatch: number;
  listing: Listing | null;
};

export type GetMeReply = {
  account: {
    id: string;
    status: "active" | "suspended";
    createdAt: string;
  };
  key: {
    prefix: string;
    scopes: Array<"read" | "write">;
  };
  credits: {
    remaining: number;
    hourlyCost: number;
  };
  offer: {
    code: string;
    label: string | null;
  };
  monitors: {
    used: number;
    max: number;
    active: number;
    paused: number;
    frozen: number;
  };
};

export type ListCategoriesReply = {
  categories: Category[];
};

export type SearchListingsParams = {
  categories?: string[] | undefined;
  sellerId?: string | undefined;
  q?: string | undefined;
  words?: string[] | undefined;
  titleWords?: string[] | undefined;
  excludeTitleWords?: string[] | undefined;
  priceMinCents?: number | undefined;
  priceMaxCents?: number | undefined;
  conditions?: Condition[] | undefined;
  brands?: string[] | undefined;
  models?: string[] | undefined;
  sellerType?: "pro" | "private" | undefined;
  departments?: string[] | undefined;
  zipcodes?: string[] | undefined;
  near?: string | undefined;
  radiusKm?: number | undefined;
  surfaceMin?: number | undefined;
  surfaceMax?: number | undefined;
  roomsMin?: number | undefined;
  roomsMax?: number | undefined;
  bedroomsMin?: number | undefined;
  bedroomsMax?: number | undefined;
  propertyTypes?: Array<"maison" | "appartement" | "terrain" | "parking" | "autre"> | undefined;
  energyRatings?: Array<"a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis"> | undefined;
  furnished?: boolean | undefined;
  yearMin?: number | undefined;
  yearMax?: number | undefined;
  mileageMin?: number | undefined;
  mileageMax?: number | undefined;
  fuels?: Array<"essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "autre"> | undefined;
  storages?: Array<"8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go"> | undefined;
  productTypes?: Array<"console" | "accessoires"> | undefined;
  since?: string | undefined;
  preferWords?: string[] | undefined;
  limit?: number | undefined;
  cursor?: string | undefined;
};

export type SearchListingsReply = {
  listings: Listing[];
  nextCursor: string | null;
  hasMore: boolean;
  period: {
    from: string;
    to: string;
    widened: boolean;
  };
  unmatchedWords: string[][];
  unknownModels: UnknownModels;
  preferenceLimited: boolean;
};

export type GetSellerReply = {
  seller: Seller;
};

export type ResolveSellerBody = {
  url: string;
};

export type ResolveSellerReply = {
  seller: {
    id: string;
  };
};

export type ComparePricesParams = {
  categories: string[];
  q?: string | undefined;
  words?: string[] | undefined;
  titleWords?: string[] | undefined;
  excludeTitleWords?: string[] | undefined;
  priceMinCents?: number | undefined;
  priceMaxCents?: number | undefined;
  conditions?: Condition[] | undefined;
  brands?: string[] | undefined;
  models?: string[] | undefined;
  sellerType?: "pro" | "private" | undefined;
  departments?: string[] | undefined;
  zipcodes?: string[] | undefined;
  near?: string | undefined;
  radiusKm?: number | undefined;
  surfaceMin?: number | undefined;
  surfaceMax?: number | undefined;
  roomsMin?: number | undefined;
  roomsMax?: number | undefined;
  bedroomsMin?: number | undefined;
  bedroomsMax?: number | undefined;
  propertyTypes?: Array<"maison" | "appartement" | "terrain" | "parking" | "autre"> | undefined;
  energyRatings?: Array<"a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis"> | undefined;
  furnished?: boolean | undefined;
  yearMin?: number | undefined;
  yearMax?: number | undefined;
  mileageMin?: number | undefined;
  mileageMax?: number | undefined;
  fuels?: Array<"essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "autre"> | undefined;
  storages?: Array<"8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go"> | undefined;
  productTypes?: Array<"console" | "accessoires"> | undefined;
  since?: string | undefined;
  groupBy?: "department" | "zipcode" | "week" | "word" | undefined;
  groupWord?: string | undefined;
};

export type ComparePricesReply = {
  comparison: PriceComparison;
};

export type GetListingReply = {
  listing: Listing;
};

export type GetListingBySourceReply = {
  listing: Listing;
};

export type ListMonitorsReply = {
  monitors: Monitor[];
};

export type CreateMonitorBody = {
  name?: string | null | undefined;
  criteria: MonitorCriteria;
};

export type CreateMonitorReply = {
  monitor: Monitor;
  unknownModels: UnknownModels;
  sameSellerMonitorIds: string[];
};

export type PreviewMonitorBody = {
  criteria: MonitorCriteria;
};

export type PreviewMonitorReply = {
  listings: Listing[];
  period: {
    from: string;
    to: string;
  };
  unknownModels: UnknownModels;
};

export type GetMonitorReply = {
  monitor: Monitor;
};

export type UpdateMonitorBody = {
  name?: string | null | undefined;
  criteria?: MonitorChanges | undefined;
  paused?: boolean | undefined;
};

export type UpdateMonitorReply = {
  monitor: Monitor;
  unknownModels: UnknownModels;
};

export type ListMonitorEventsParams = {
  since?: string | undefined;
  cursor?: string | undefined;
  limit?: number | undefined;
};

export type ListMonitorEventsReply = {
  events: Event[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type GetEventReply = {
  event: Event;
};

export type ListIgnoredSellersReply = {
  ignoredSellers: IgnoredSeller[];
};

export type IgnoreSellerBody = {
  eventId: string;
};

export type IgnoreSellerReply = {
  ignoredSeller: IgnoredSeller;
};

export type ListWebhooksReply = {
  webhooks: ListedWebhook[];
};

export type RegisterWebhookBody = {
  url: string;
  monitorIds?: string[] | null | undefined;
};

export type RegisterWebhookReply = {
  webhook: Webhook;
  secret?: string | null | undefined;
};

export type UpdateWebhookBody = {
  monitorIds: string[] | null;
};

export type UpdateWebhookReply = {
  webhook: Webhook;
};

export type TestWebhookReply = {
  delivery: {
    id: string;
  };
};

export type RotateWebhookSecretReply = {
  webhook: Webhook;
  secret: string;
};
