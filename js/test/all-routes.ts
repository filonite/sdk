import type { Filonite } from "../src/index";
import { ROUTES, type RouteId } from "../src/types";

export { Filonite, type FiloniteError, type Listing } from "../src/index";

type Call = (filonite: Filonite) => Promise<unknown>;

const CALLS: Record<RouteId, Call> = {
  getMe: (f) => f.me(),
  listCreditMovements: (f) => f.credits.listMovements({ limit: 10 }),
  listCategories: (f) => f.categories.list(),
  searchListings: (f) => f.listings.search({ categories: ["velos"] }),
  getListing: (f) => f.listings.get("x1"),
  getListingBySource: (f) => f.listings.getBySource("x1"),
  getSeller: (f) => f.sellers.get("x1"),
  resolveSeller: (f) => f.sellers.resolve("https://www.leboncoin.fr/ad/velos/1"),
  comparePrices: (f) => f.prices.compare({ categories: ["velos"] }),
  listMonitors: (f) => f.monitors.list(),
  createMonitor: (f) => f.monitors.create({ criteria: { priceMaxCents: 100 } }),
  previewMonitor: (f) => f.monitors.preview({ criteria: { priceMaxCents: 100 } }),
  readSearchLink: (f) => f.monitors.readSearchLink("https://www.leboncoin.fr/recherche?text=velo"),
  getMonitor: (f) => f.monitors.get("x1"),
  updateMonitor: (f) => f.monitors.update("x1", { paused: true }),
  deleteMonitor: (f) => f.monitors.delete("x1"),
  listMonitorEvents: (f) => f.monitors.listEvents("x1"),
  listEvents: (f) => f.events.list(),
  getEvent: (f) => f.events.get("x1"),
  listIgnoredSellers: (f) => f.ignoredSellers.list(),
  ignoreSeller: (f) => f.ignoredSellers.add("x1"),
  stopIgnoringSeller: (f) => f.ignoredSellers.remove("x1"),
  listWebhooks: (f) => f.webhooks.list(),
  registerWebhook: (f) => f.webhooks.create({ url: "https://exemple.fr" }),
  updateWebhook: (f) => f.webhooks.update("x1", { monitorIds: null }),
  deleteWebhook: (f) => f.webhooks.delete("x1"),
  testWebhook: (f) => f.webhooks.test("x1"),
  listWebhookDeliveries: (f) => f.webhooks.listDeliveries("x1", { limit: 10 }),
  replayWebhookDelivery: (f) => f.webhooks.replayDelivery("x1", "x1"),
  rotateWebhookSecret: (f) => f.webhooks.rotateSecret("x1"),
};

export const ROUTES_CALLED = Object.fromEntries(
  Object.entries(ROUTES).map(([id, route]) => [id, { route, call: CALLS[id as RouteId] }]),
);
