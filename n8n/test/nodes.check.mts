import { beforeAll, beforeEach, describe, expect, it } from "bun:test";
import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  ILoadOptionsFunctions,
  INode,
  IPollFunctions,
} from "n8n-workflow";
import { NodeApiError } from "n8n-workflow";
import retries from "../../cases/retries.json";
import { Filonite } from "../nodes/Filonite/Filonite.node";
import { FiloniteTrigger } from "../nodes/Filonite/FiloniteTrigger.node";
import { monitorCriteriaOf } from "../nodes/Filonite/data";
import { ROUTES, type RouteId } from "../nodes/Filonite/routes";
import { callFilonite, describe as explain } from "../nodes/Filonite/transport";

type Reply = string | number | (string | number)[] | { status?: number; body: unknown };

const NODE = { id: "bloc-1", name: "Filonite", type: "filonite", typeVersion: 1 } as INode;
const LISTING = {
  id: "a1",
  title: "Vélo gravel",
  priceCents: 28_050,
  url: "https://exemple.fr/a1",
  department: "Rhône",
  category: "velos",
  condition: "bon_etat",
  sellerType: "private",
  publishedAt: "2026-12-23T09:28:00.000Z",
  imageUrls: ["https://exemple.fr/a1.jpg"],
};

function answer(reply: Reply | undefined) {
  if (reply === undefined || reply === "perdue") throw new Error("coupure");
  if (reply === "illisible") return { statusCode: 200, headers: {}, body: "<html>" };
  if (reply === "redirection") return { statusCode: 302, headers: {}, body: "" };
  if (typeof reply === "object" && "body" in reply) {
    return { statusCode: reply.status ?? 200, headers: {}, body: reply.body };
  }
  const [status, code, retryAfter] = Array.isArray(reply) ? reply : [reply];
  return {
    statusCode: Number(status),
    headers: retryAfter === undefined ? {} : { "retry-after": String(retryAfter) },
    body: code ? { error: { code, message: "refus" } } : {},
  };
}

function fake(
  replies: Reply[],
  parameters: IDataObject = {},
  more: {
    mode?: string;
    memory?: IDataObject;
    execution?: string;
    run?: number;
    items?: number;
    tolerant?: boolean;
  } = {},
) {
  const sent: IHttpRequestOptions[] = [];
  const context = {
    getNode: () => NODE,
    getMode: () => more.mode ?? "trigger",
    getExecutionId: () => more.execution ?? "42",
    getInstanceId: () => "instance-1",
    getWorkflow: () => ({ id: "w1", active: true }),
    getWorkflowDataProxy: () => ({ $runIndex: more.run ?? 0 }),
    getWorkflowStaticData: () => more.memory ?? {},
    getInputData: () => Array.from({ length: more.items ?? 1 }, () => ({ json: {} })),
    continueOnFail: () => more.tolerant ?? false,
    getNodeParameter: (name: string) => parameters[name],
    helpers: {
      returnJsonArray: (rows: IDataObject[]) => rows.map((json) => ({ json })),
      httpRequestWithAuthentication: async (credential: string, options: IHttpRequestOptions) => {
        expect(credential).toBe("filoniteApi");
        sent.push(options);
        return answer(replies.shift());
      },
    },
  };
  return { context: context as unknown as IExecuteFunctions & IPollFunctions, sent };
}

const keyOf = (options: IHttpRequestOptions | undefined) => options?.headers?.["Idempotency-Key"];
const execute = (context: IExecuteFunctions) => new Filonite().execute.call(context);
const poll = (context: IPollFunctions) => new FiloniteTrigger().poll.call(context);

describe("relances (scénarios communs aux bibliothèques)", () => {
  const cases = retries.cases.filter(({ call }) => call in ROUTES || call === "getMe");
  const outcomes = new Map<string, { sent: IHttpRequestOptions[]; error: unknown; ms: number }>();

  beforeAll(async () => {
    await Promise.all(
      cases.map(async (scenario) => {
        const route = (scenario.call === "getMe" ? "listMonitors" : scenario.call) as RouteId;
        const { context, sent } = fake([...(scenario.replies as Reply[])]);
        const key = ROUTES[route].idempotency ? "cle-1" : undefined;
        const start = performance.now();
        const error = await callFilonite(context, route, { id: "r1" }, { key }).then(
          () => null,
          (failure: unknown) => failure,
        );
        outcomes.set(scenario.name, { sent, error, ms: performance.now() - start });
      }),
    );
  }, 20_000);

  for (const scenario of cases) {
    it(scenario.name, () => {
      const { sent, error, ms } = outcomes.get(scenario.name) ?? { sent: [], error: null, ms: 0 };
      expect(sent).toHaveLength(scenario.requests);
      expect(new Set(sent.map(keyOf)).size).toBe(1);
      const least = scenario.waits.reduce((sum, [from = 0]) => sum + from, 0);
      expect(ms).toBeGreaterThanOrEqual(least * 1000 - 20);
      if (scenario.result === "ok") {
        expect(error).toBeNull();
        return;
      }
      const status = Number(scenario.result.match(/^HTTP_(\d+)$/)?.[1] ?? 400);
      expect(error).toBeInstanceOf(NodeApiError);
      expect((error as Error).message).toBe(
        explain({ code: scenario.result, status, text: "" })[0],
      );
    });
  }
});

describe("clé d'idempotence", () => {
  const search = {
    resource: "listing",
    operation: "getAll",
    categories: ["velos"],
    filters: {},
    returnAll: false,
    limit: 5,
    simplify: true,
  };
  const page = { body: { listings: [LISTING], nextCursor: null } };
  const keyWith = async (parameters: IDataObject, more = {}) => {
    const { context, sent } = fake([page], parameters, more);
    await execute(context);
    return keyOf(sent[0]);
  };

  it("reste la même quand n8n relance le bloc", async () => {
    expect(await keyWith(search)).toBe(await keyWith(search));
  });

  it("change avec l'exécution, le passage dans une boucle et la recherche", async () => {
    const keys = [
      await keyWith(search),
      await keyWith(search, { execution: "43" }),
      await keyWith(search, { run: 1 }),
      await keyWith({ ...search, limit: 6 }),
    ];
    expect(new Set(keys).size).toBe(4);
  });

  it("est propre à chaque page et à chaque élément", async () => {
    const { context, sent } = fake(
      [{ body: { listings: [LISTING], nextCursor: "c1" } }, page, page],
      search,
      { items: 2 },
    );
    await execute(context);
    expect(sent.map(({ qs }) => qs?.cursor)).toEqual([undefined, "c1", undefined]);
    expect(new Set(sent.map(keyOf)).size).toBe(3);
  });
});

describe("bloc Filonite", () => {
  it("ne demande jamais plus d'annonces que la limite", async () => {
    const rows = (count: number) => Array.from({ length: count }, () => LISTING);
    const { context, sent } = fake(
      [
        { body: { listings: rows(50), nextCursor: "c1" } },
        { body: { listings: rows(10), nextCursor: "c2" } },
      ],
      {
        resource: "listing",
        operation: "getAll",
        categories: ["velos"],
        filters: {},
        returnAll: false,
        limit: 60,
        simplify: true,
      },
    );
    const [output] = await execute(context);
    expect(output).toHaveLength(60);
    expect(sent.map(({ qs }) => qs?.limit)).toEqual([50, 10]);
    expect(output?.[0]).toEqual({
      json: expect.objectContaining({ price: 280.5, imageUrl: LISTING.imageUrls[0] }),
      pairedItem: { item: 0 },
    });
  });

  it("traduit les filtres en paramètres de l'API", async () => {
    const { context, sent } = fake([{ body: { listings: [], nextCursor: null } }], {
      resource: "listing",
      operation: "getAll",
      categories: ["velos"],
      returnAll: true,
      simplify: false,
      filters: {
        words: " gravel, decathlon ,",
        priceMax: 299.99,
        brands: "",
        conditions: [],
        sellerType: "pro",
      },
    });
    await execute(context);
    expect(sent[0]?.qs).toEqual({
      categories: ["velos"],
      words: ["gravel", "decathlon"],
      priceMaxCents: 29_999,
      sellerType: "pro",
      limit: 50,
    });
  });

  it("met les mots d'un radar chacun dans son groupe", () => {
    expect(
      monitorCriteriaOf("velos", {
        words: "gravel, decathlon",
        excludeTitleWords: "cadre",
        priceMin: 10,
      }),
    ).toEqual({
      categories: ["velos"],
      words: [["gravel"], ["decathlon"]],
      excludeTitleWords: [["cadre"]],
      priceMinCents: 1000,
    });
  });

  it("met en pause, relance et supprime le radar choisi", async () => {
    for (const [operation, reply, body, result] of [
      ["pause", { body: { monitor: { id: "r1" } } }, { paused: true }, { id: "r1" }],
      ["resume", { body: { monitor: { id: "r1" } } }, { paused: false }, { id: "r1" }],
      ["delete", 204, undefined, { deleted: true }],
    ] as const) {
      const { context, sent } = fake([reply], { resource: "monitor", operation, monitorId: "r1" });
      const [output] = await execute(context);
      expect(sent[0]?.url).toEndWith("/monitors/r1");
      expect(sent[0]?.body).toEqual(body as IDataObject | undefined);
      expect(output?.[0]?.json).toEqual(result);
    }
  });

  it("refuse un identifiant vide sans rien envoyer", async () => {
    const { context, sent } = fake([], {
      resource: "monitor",
      operation: "delete",
      monitorId: " ",
    });
    await expect(execute(context)).rejects.toThrow("Monitor is empty");
    expect(sent).toHaveLength(0);
  });

  it("continue avec les autres éléments si on le lui demande", async () => {
    const parameters = { resource: "listing", operation: "get", listingId: "a1", simplify: true };
    const { context } = fake(
      [[404, "LISTING_NOT_FOUND"], { body: { listing: LISTING } }],
      parameters,
      {
        items: 2,
        tolerant: true,
      },
    );
    const [output] = await execute(context);
    expect(output?.map(({ json, pairedItem }) => [json.error ?? json.id, pairedItem])).toEqual([
      ["Listing not found", { item: 0 }],
      ["a1", { item: 1 }],
    ]);
  });

  it("propose les catégories et les radars du compte", async () => {
    const node = new Filonite();
    const categories = fake([
      {
        body: {
          categories: [
            { id: "velos", label: "Vélos" },
            { id: "autos", label: "Autos" },
          ],
        },
      },
    ]);
    const monitors = fake([
      {
        body: {
          monitors: [
            { id: "r1", name: "Gravel" },
            { id: "r2", name: null },
          ],
        },
      },
    ]);
    expect(
      await node.methods.loadOptions.getCategories.call(
        categories.context as unknown as ILoadOptionsFunctions,
      ),
    ).toEqual([
      { name: "Autos", value: "autos" },
      { name: "Vélos", value: "velos" },
    ]);
    expect(
      await node.methods.listSearch.searchMonitors.call(
        monitors.context as unknown as ILoadOptionsFunctions,
        "grav",
      ),
    ).toEqual({ results: [{ name: "Gravel", value: "r1" }] });
  });
});

describe("déclencheur", () => {
  const parameters = { monitorId: "r1", simplify: true };
  const event = (id: string) => ({
    id,
    monitorId: "r1",
    matchedAt: "2026-12-29T08:00:00.000Z",
    priceCentsAtMatch: 25_000,
    listing: LISTING,
  });
  const page = (ids: string[], nextCursor: string | null, hasMore = false) => ({
    body: { events: ids.map(event), nextCursor, hasMore },
  });
  let memory: IDataObject;
  beforeEach(() => {
    memory = {};
  });

  it("part de maintenant, puis reprend au curseur", async () => {
    const before = Date.now();
    const first = fake([page([], null)], parameters, { memory });
    expect(await poll(first.context)).toBeNull();
    expect(Date.parse(String(first.sent[0]?.qs?.since))).toBeGreaterThanOrEqual(before);

    const second = fake([page(["e1"], "c1", true), page(["e2"], "c2")], parameters, { memory });
    const output = await poll(second.context);
    expect(second.sent.map(({ qs }) => [qs?.since, qs?.cursor])).toEqual([
      [first.sent[0]?.qs?.since, undefined],
      [undefined, "c1"],
    ]);
    expect(output?.[0]?.map(({ json }) => [json.id, json.price])).toEqual([
      ["e1", 250],
      ["e2", 250],
    ]);
    expect(memory.cursor).toBe("c2");
  });

  it("ne perd rien si une lecture échoue en route", async () => {
    Object.assign(memory, { monitorId: "r1", cursor: "c1", since: "2026-12-29T07:00:00.000Z" });
    const saved = structuredClone(memory);
    const { context } = fake([page(["e1"], "c2", true), [401, "UNAUTHORIZED"]], parameters, {
      memory,
    });
    await expect(poll(context)).rejects.toThrow("does not accept this API key");
    expect(memory).toEqual(saved);
  });

  it("repart de la dernière lecture quand le curseur a expiré", async () => {
    const lastRead = "2026-12-29T07:00:00.000Z";
    Object.assign(memory, {
      monitorId: "r1",
      cursor: "vieux",
      since: "2026-11-01T00:00:00.000Z",
      lastRead,
    });
    const { context, sent } = fake([[410, "CURSOR_EXPIRED"], page(["e1"], "c1")], parameters, {
      memory,
    });
    expect((await poll(context))?.[0]).toHaveLength(1);
    expect(sent[1]?.qs).toEqual({ limit: 100, since: "2026-12-29T06:50:00.000Z" });
    expect(memory.cursor).toBe("c1");
  });

  it("repart de zéro quand on choisit un autre radar", async () => {
    Object.assign(memory, { monitorId: "r0", cursor: "c9", since: "2026-11-01T00:00:00.000Z" });
    const { context, sent } = fake([page([], null)], parameters, { memory });
    await poll(context);
    expect(sent[0]?.qs?.cursor).toBeUndefined();
    expect(memory.monitorId).toBe("r1");
  });

  it("montre une annonce déjà trouvée pendant un essai, sans avancer", async () => {
    const { context } = fake([page(["e1"], "c1")], parameters, { mode: "manual", memory });
    expect((await poll(context))?.[0]).toHaveLength(1);
    expect(memory).toEqual({});
    const empty = fake([page([], null)], parameters, { mode: "manual" });
    await expect(poll(empty.context)).rejects.toThrow("has not found any listing yet");
  });
});
