import type { IHttpRequestMethods } from "n8n-workflow";

export const ROUTES = {
  listCategories: { method: "GET", path: "/categories", idempotency: false },
  searchListings: { method: "GET", path: "/listings", idempotency: true },
  getListing: { method: "GET", path: "/listings/{listingId}", idempotency: true },
  comparePrices: { method: "GET", path: "/prices/compare", idempotency: true },
  listMonitors: { method: "GET", path: "/monitors", idempotency: false },
  createMonitor: { method: "POST", path: "/monitors", idempotency: true },
  updateMonitor: { method: "PATCH", path: "/monitors/{monitorId}", idempotency: false },
  deleteMonitor: { method: "DELETE", path: "/monitors/{monitorId}", idempotency: false },
  listMonitorEvents: { method: "GET", path: "/monitors/{monitorId}/events", idempotency: false },
} as const satisfies Record<
  string,
  { method: IHttpRequestMethods; path: string; idempotency: boolean }
>;

export type RouteId = keyof typeof ROUTES;
