import { afterAll, describe, expect, it } from "bun:test";
import { type IncomingMessage, type ServerResponse, createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { inspect } from "node:util";
import retries from "../../cases/retries.json";
import { FiloniteError } from "../src/error";
import { type Request, Transport } from "../src/transport";
import type { RouteId } from "../src/types";

const API_KEY = "cle-inventee-0001";
type Reply = string | number | (string | number)[];

const requestOf: Partial<Record<RouteId, Request>> = {
  createMonitor: { body: { criteria: {} } },
  registerWebhook: { body: { url: "https://exemple.fr" } },
  updateMonitor: { path: { monitorId: "r1" }, body: { paused: true } },
  rotateWebhookSecret: { path: { webhookId: "w1" } },
  testWebhook: { path: { webhookId: "w1" } },
  deleteWebhook: { path: { webhookId: "w1" } },
};

const stops: (() => void)[] = [];
afterAll(() => {
  for (const stop of stops) stop();
});

async function serve(reply: (request: IncomingMessage, response: ServerResponse) => void) {
  const received: IncomingMessage[] = [];
  const server = createServer((request, response) => {
    received.push(request);
    reply(request, response);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  stops.push(() => server.close());
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`, received };
}

function answer(response: ServerResponse, reply: Reply | undefined, elsewhere: string): void {
  if (reply === "perdue") {
    response.socket?.destroy();
    return;
  }
  if (reply === "illisible") {
    response.end("<html>");
    return;
  }
  if (reply === "redirection") {
    response.writeHead(302, { location: elsewhere }).end();
    return;
  }
  const [status, code, retryAfter] = Array.isArray(reply) ? reply : [reply];
  const failed = Number(status) >= 400;
  if (retryAfter !== undefined) response.setHeader("Retry-After", String(retryAfter));
  response.setHeader("Connection", "close");
  response.writeHead(Number(status));
  response.end(failed ? (code ? JSON.stringify({ error: { code, message: "refus" } }) : "") : "{}");
}

describe("relances (scénarios communs à JavaScript et Python)", () => {
  for (const scenario of retries.cases) {
    it(scenario.name, async () => {
      const elsewhere = await serve((_, response) => void response.end("{}"));
      const replies = [...(scenario.replies as Reply[])];
      const { url, received } = await serve((_, response) =>
        answer(response, replies.shift(), elsewhere.url),
      );
      const waits: number[] = [];
      const transport = new Transport({ apiKey: API_KEY, baseUrl: url }, async (ms) => {
        waits.push(ms / 1000);
      });
      const id = scenario.call as RouteId;

      const outcome = await transport.send(id, requestOf[id]).then(
        () => "ok",
        (error: FiloniteError) => error.code,
      );

      expect(outcome).toBe(scenario.result);
      expect(received).toHaveLength(scenario.requests);
      expect(new Set(received.map(({ headers }) => headers["idempotency-key"])).size).toBe(1);
      expect(waits).toHaveLength(scenario.waits.length);
      scenario.waits.forEach(([least = 0, most = 0], index) => {
        expect(waits[index]).toBeGreaterThanOrEqual(least);
        expect(waits[index]).toBeLessThanOrEqual(most);
      });
      expect(elsewhere.received).toHaveLength(0);
    });
  }
});

describe("clé d'API", () => {
  it("n'apparaît ni dans le client affiché ni dans une erreur", async () => {
    const { url } = await serve((_, response) => answer(response, [401, "UNAUTHORIZED"], ""));
    const transport = new Transport({ apiKey: API_KEY, baseUrl: url });
    const error = await transport.send("getMe").catch((failure: unknown) => failure);
    expect(error).toBeInstanceOf(FiloniteError);
    expect(inspect([transport, error], { depth: 9, showHidden: true })).not.toContain(API_KEY);
    expect(JSON.stringify([transport, error])).not.toContain(API_KEY);
  });

  it("est refusée si elle est absente ou mal formée, sans être répétée", () => {
    expect(() => new Transport({ apiKey: "" })).toThrow("absente");
    for (const apiKey of [`${API_KEY}\n`, `${API_KEY} x`, `${API_KEY}é`]) {
      expect(() => new Transport({ apiKey })).toThrow(/^Clé d'API mal formée(?!.*cle-)/);
    }
  });

  it("ne part que vers une adresse chiffrée", () => {
    for (const baseUrl of ["http://exemple.fr", "http://localhost.exemple.fr", "ftp://x", "x"]) {
      expect(() => new Transport({ apiKey: API_KEY, baseUrl })).toThrow("https");
    }
  });

  it("est refusée dans une page web", () => {
    Object.assign(globalThis, { window: {}, document: {} });
    try {
      expect(() => new Transport({ apiKey: API_KEY })).toThrow("page web");
    } finally {
      Reflect.deleteProperty(globalThis, "window");
      Reflect.deleteProperty(globalThis, "document");
    }
  });
});

describe("requête", () => {
  it("répète les listes, ignore les valeurs absentes et protège le chemin", async () => {
    const { url, received } = await serve((_, response) => void response.end("{}"));
    const transport = new Transport({ apiKey: API_KEY, baseUrl: url });
    const query = {
      categories: ["velos", "motos"],
      q: "a&b é",
      furnished: false,
      since: undefined,
    };
    await transport.send("searchListings", { query });
    await transport.send("getListing", { path: { listingId: "a/../b?c" } });
    expect(received.map((request) => request.url)).toEqual([
      "/v1/listings?categories=velos&categories=motos&q=a%26b+%C3%A9&furnished=false",
      "/v1/listings/a%2F..%2Fb%3Fc",
    ]);
    expect(received[0]?.headers.authorization).toBe(`Bearer ${API_KEY}`);
    for (const listingId of ["", ".", ".."]) {
      expect(transport.send("getListing", { path: { listingId } })).rejects.toThrow("listingId");
    }
  });

  it("garde la clé d'idempotence donnée et la rend avec l'erreur", async () => {
    const { url, received } = await serve((_, response) =>
      answer(response, [402, "INSUFFICIENT_CREDITS"], ""),
    );
    const transport = new Transport({ apiKey: API_KEY, baseUrl: url });
    const error = await transport
      .send("searchListings", { idempotencyKey: "ma-cle" })
      .catch((failure: FiloniteError) => failure);
    expect(error).toMatchObject({ status: 402, idempotencyKey: "ma-cle", cursor: null });
    expect(received[0]?.headers["idempotency-key"]).toBe("ma-cle");
  });

  it("dépasse son délai avec une erreur claire", async () => {
    const { url, received } = await serve(() => {});
    const options = { apiKey: API_KEY, baseUrl: url, timeoutMs: 40 };
    const transport = new Transport(options, async () => {});
    const error = await transport.send("getMe").catch((failure: FiloniteError) => failure);
    expect(error).toMatchObject({ code: "TIMEOUT", status: null });
    expect(received).toHaveLength(3);
  });

  it("s'arrête à l'abandon, même pendant une pause", async () => {
    const { url, received } = await serve((_, response) => answer(response, "perdue", ""));
    const transport = new Transport({ apiKey: API_KEY, baseUrl: url });
    const signal = AbortSignal.timeout(100);
    const error = await transport.send("getMe", { signal }).catch((failure: Error) => failure);
    expect((error as Error).name).toBe("TimeoutError");
    expect(received).toHaveLength(1);
  });
});
