import { FiloniteError } from "./error.js";
import {
  type CallOptions,
  type FiloniteOptions,
  type PaidCallOptions,
  Transport,
} from "./transport.js";
import type * as Api from "./types.js";

export interface SearchAllOptions extends PaidCallOptions {
  readonly max: number;
}

const PAGE_SIZE = 50;

async function page<Reply>(cursor: string | undefined, read: () => Promise<Reply>): Promise<Reply> {
  try {
    return await read();
  } catch (error) {
    if (!(error instanceof FiloniteError)) throw error;
    const { status, details, idempotencyKey } = error;
    throw new FiloniteError(error.code, error.message, {
      status,
      details,
      idempotencyKey,
      cursor: cursor ?? null,
      cause: error.cause,
    });
  }
}

export class Filonite {
  readonly #api: Transport;

  constructor(options: FiloniteOptions = {}) {
    this.#api = new Transport(options);
  }

  me(options?: CallOptions) {
    return this.#api.send<Api.GetMeReply>("getMe", options);
  }

  readonly credits = {
    listMovements: (query: Api.ListCreditMovementsParams = {}, options?: CallOptions) =>
      this.#api.send<Api.ListCreditMovementsReply>("listCreditMovements", { ...options, query }),
  };

  readonly categories = {
    list: (options?: CallOptions) =>
      this.#api.send<Api.ListCategoriesReply>("listCategories", options),
  };

  readonly listings = {
    search: (query: Api.SearchListingsParams, options?: PaidCallOptions) =>
      this.#api.send<Api.SearchListingsReply>("searchListings", { ...options, query }),

    searchAll: (query: Omit<Api.SearchListingsParams, "limit">, options: SearchAllOptions) =>
      this.#searchAll(query, options),

    get: (listingId: string, options?: PaidCallOptions) =>
      this.#api.send<Api.GetListingReply>("getListing", { ...options, path: { listingId } }),

    getBySource: (externalId: string, options?: PaidCallOptions) =>
      this.#api.send<Api.GetListingBySourceReply>("getListingBySource", {
        ...options,
        path: { source: "leboncoin", externalId },
      }),
  };

  readonly sellers = {
    get: (sellerId: string, options?: PaidCallOptions) =>
      this.#api.send<Api.GetSellerReply>("getSeller", { ...options, path: { sellerId } }),

    resolve: (url: string, options?: CallOptions) =>
      this.#api.send<Api.ResolveSellerReply>("resolveSeller", {
        ...options,
        body: { url } satisfies Api.ResolveSellerBody,
      }),
  };

  readonly prices = {
    compare: (query: Api.ComparePricesParams, options?: PaidCallOptions) =>
      this.#api.send<Api.ComparePricesReply>("comparePrices", { ...options, query }),
  };

  readonly monitors = {
    list: (options?: CallOptions) => this.#api.send<Api.ListMonitorsReply>("listMonitors", options),

    create: (body: Api.CreateMonitorBody, options?: PaidCallOptions) =>
      this.#api.send<Api.CreateMonitorReply>("createMonitor", { ...options, body }),

    preview: (body: Api.PreviewMonitorBody, options?: PaidCallOptions) =>
      this.#api.send<Api.PreviewMonitorReply>("previewMonitor", { ...options, body }),

    readSearchLink: (url: string, options?: CallOptions) =>
      this.#api.send<Api.ReadSearchLinkReply>("readSearchLink", {
        ...options,
        body: { url } satisfies Api.ReadSearchLinkBody,
      }),

    get: (monitorId: string, options?: CallOptions) =>
      this.#api.send<Api.GetMonitorReply>("getMonitor", { ...options, path: { monitorId } }),

    update: (monitorId: string, body: Api.UpdateMonitorBody, options?: CallOptions) =>
      this.#api.send<Api.UpdateMonitorReply>("updateMonitor", {
        ...options,
        path: { monitorId },
        body,
      }),

    delete: (monitorId: string, options?: CallOptions) =>
      this.#api.send<void>("deleteMonitor", { ...options, path: { monitorId } }),

    listEvents: (monitorId: string, query?: Api.ListMonitorEventsParams, options?: CallOptions) =>
      this.#api.send<Api.ListMonitorEventsReply>("listMonitorEvents", {
        ...options,
        path: { monitorId },
        query,
      }),

    events: (monitorId: string, query?: Api.ListMonitorEventsParams, options?: CallOptions) =>
      this.#events(monitorId, query, options),
  };

  readonly events = {
    list: (query?: Api.ListEventsParams, options?: CallOptions) =>
      this.#api.send<Api.ListEventsReply>("listEvents", { ...options, query }),

    get: (eventId: string, options?: CallOptions) =>
      this.#api.send<Api.GetEventReply>("getEvent", { ...options, path: { eventId } }),
  };

  readonly ignoredSellers = {
    list: (options?: CallOptions) =>
      this.#api.send<Api.ListIgnoredSellersReply>("listIgnoredSellers", options),

    add: (eventId: string, options?: CallOptions) =>
      this.#api.send<Api.IgnoreSellerReply>("ignoreSeller", {
        ...options,
        body: { eventId } satisfies Api.IgnoreSellerBody,
      }),

    remove: (ignoredSellerId: string, options?: CallOptions) =>
      this.#api.send<void>("stopIgnoringSeller", { ...options, path: { ignoredSellerId } }),
  };

  readonly webhooks = {
    list: (options?: CallOptions) => this.#api.send<Api.ListWebhooksReply>("listWebhooks", options),

    create: (body: Api.RegisterWebhookBody, options?: PaidCallOptions) =>
      this.#api.send<Api.RegisterWebhookReply>("registerWebhook", { ...options, body }),

    update: (webhookId: string, body: Api.UpdateWebhookBody, options?: CallOptions) =>
      this.#api.send<Api.UpdateWebhookReply>("updateWebhook", {
        ...options,
        path: { webhookId },
        body,
      }),

    delete: (webhookId: string, options?: CallOptions) =>
      this.#api.send<void>("deleteWebhook", { ...options, path: { webhookId } }),

    test: (webhookId: string, options?: CallOptions) =>
      this.#api.send<Api.TestWebhookReply>("testWebhook", { ...options, path: { webhookId } }),

    listDeliveries: (
      webhookId: string,
      query: Api.ListWebhookDeliveriesParams = {},
      options?: CallOptions,
    ) =>
      this.#api.send<Api.ListWebhookDeliveriesReply>("listWebhookDeliveries", {
        ...options,
        path: { webhookId },
        query,
      }),

    replayDelivery: (webhookId: string, deliveryId: string, options?: CallOptions) =>
      this.#api.send<Api.ReplayWebhookDeliveryReply>("replayWebhookDelivery", {
        ...options,
        path: { webhookId, deliveryId },
      }),

    rotateSecret: (webhookId: string, options?: CallOptions) =>
      this.#api.send<Api.RotateWebhookSecretReply>("rotateWebhookSecret", {
        ...options,
        path: { webhookId },
      }),
  };

  async *#searchAll(
    query: Omit<Api.SearchListingsParams, "limit">,
    { max, idempotencyKey, signal }: SearchAllOptions,
  ): AsyncGenerator<Api.Listing, void, undefined> {
    if (!Number.isInteger(max) || max < 1) {
      throw new FiloniteError("INVALID_ARGUMENT", "`max` doit être un entier positif.");
    }
    let cursor = query.cursor;
    let key = idempotencyKey;
    let left = max;
    while (left > 0) {
      const found = await page(cursor, () =>
        this.listings.search(
          { ...query, cursor, limit: Math.min(left, PAGE_SIZE) },
          { signal, idempotencyKey: key },
        ),
      );
      yield* found.listings;
      if (found.nextCursor === null) return;
      left -= found.listings.length;
      cursor = found.nextCursor;
      key = undefined;
    }
  }

  async *#events(
    monitorId: string,
    query: Api.ListMonitorEventsParams = {},
    options?: CallOptions,
  ): AsyncGenerator<Api.Event, void, undefined> {
    let cursor = query.cursor;
    while (true) {
      const found = await page(cursor, () =>
        this.monitors.listEvents(monitorId, { ...query, cursor }, options),
      );
      yield* found.events;
      if (!found.hasMore || found.nextCursor === null) return;
      cursor = found.nextCursor;
    }
  }
}
