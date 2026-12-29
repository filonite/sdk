import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { Filonite, type FiloniteError, type Listing, ROUTES_CALLED } from "./all-routes";

const listing = (id: number) => ({ id: String(id) }) as Listing;
let stub: ReturnType<typeof spyOn> | undefined;
afterEach(() => stub?.mockRestore());

function answering(replies: (Response | object)[]) {
  const calls: URL[] = [];
  const keys: (string | null)[] = [];
  stub = spyOn(globalThis, "fetch").mockImplementation((async (url: string, init: RequestInit) => {
    calls.push(new URL(url));
    keys.push(new Headers(init.headers).get("idempotency-key"));
    const reply = replies.shift() ?? {};
    return reply instanceof Response ? reply : Response.json(reply);
  }) as unknown as typeof fetch);
  return { calls, keys, filonite: new Filonite({ apiKey: "flk_live_x" }) };
}

const collect = async <T>(items: AsyncIterable<T>, into: T[] = []) => {
  for await (const item of items) into.push(item);
  return into;
};

describe("toutes les routes du contrat", () => {
  for (const [id, { route, call }] of Object.entries(ROUTES_CALLED)) {
    it(id, async () => {
      const { filonite } = answering([]);
      await call(filonite);
      const [url, init] = stub?.mock.calls[0] as unknown as [string, RequestInit];
      const { pathname } = new URL(url);
      const path = route.path.replace(/\{source\}/, "leboncoin").replace(/\{\w+\}/g, "x1");
      expect(`${init.method} ${pathname}`).toBe(`${route.method} /v1${path}`);
    });
  }
});

describe("searchAll", () => {
  it("s'arrête au maximum demandé, une clé par page", async () => {
    const first = Array.from({ length: 50 }, (_, index) => listing(index));
    const { calls, keys, filonite } = answering([
      { listings: first, nextCursor: "c2" },
      { listings: [listing(50), listing(51)], nextCursor: "c3" },
    ]);
    const found = await collect(filonite.listings.searchAll({ q: "vélo" }, { max: 52 }));
    expect(found).toHaveLength(52);
    expect(calls.map(({ searchParams }) => searchParams.get("limit"))).toEqual(["50", "2"]);
    expect(calls.map(({ searchParams }) => searchParams.get("cursor"))).toEqual([null, "c2"]);
    expect(new Set(keys).size).toBe(2);
  });

  it("rend le curseur et la clé de la page en échec", async () => {
    const refusal = { error: { code: "INSUFFICIENT_CREDITS", message: "Solde insuffisant." } };
    const { keys, filonite } = answering([
      { listings: [listing(1)], nextCursor: "c2" },
      Response.json(refusal, { status: 402 }),
    ]);
    const received: Listing[] = [];
    const error = await collect(filonite.listings.searchAll({}, { max: 100 }), received).catch(
      (failure: FiloniteError) => failure,
    );
    expect(received).toHaveLength(1);
    expect(error).toMatchObject({
      code: "INSUFFICIENT_CREDITS",
      cursor: "c2",
      idempotencyKey: keys[1],
    });
  });

  it("exige un maximum", () => {
    const { filonite } = answering([]);
    for (const max of [0, -1, 1.5, Number.NaN]) {
      expect(collect(filonite.listings.searchAll({}, { max }))).rejects.toThrow("max");
    }
  });
});

describe("monitors.events", () => {
  it("lit toutes les pages puis s'arrête, même si un curseur reste", async () => {
    const { calls, filonite } = answering([
      { events: [{ id: "1" }], nextCursor: "c2", hasMore: true },
      { events: [{ id: "2" }], nextCursor: "c3", hasMore: false },
    ]);
    const found = await collect(filonite.monitors.events("x1", { since: "2026-12-27" }));
    expect(found.map(({ id }) => id)).toEqual(["1", "2"]);
    expect(calls.map(({ search }) => search)).toEqual([
      "?since=2026-12-27",
      "?since=2026-12-27&cursor=c2",
    ]);
  });
});
