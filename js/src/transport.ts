import { FiloniteError } from "./error.js";
import { BASE_URL, ROUTES, type RouteId } from "./types.js";
import { VERSION } from "./version.js";

export interface FiloniteOptions {
  readonly apiKey?: string | undefined;
  readonly timeoutMs?: number | undefined;
  readonly baseUrl?: string | undefined;
}

export interface CallOptions {
  readonly signal?: AbortSignal | undefined;
}

export interface PaidCallOptions extends CallOptions {
  readonly idempotencyKey?: string | undefined;
}

export interface Request extends PaidCallOptions {
  readonly path?: Readonly<Record<string, string>>;
  readonly query?: Readonly<Record<string, unknown>> | undefined;
  readonly body?: unknown;
}

type Wait = (ms: number, signal: AbortSignal | undefined) => Promise<void>;

const MAX_RETRIES = 2;
const MAX_WAIT_MS = 60_000;
const DEFAULT_WAITS_MS = [1_000, 3_000];
const SAME_KEY_CODES = ["OPERATION_IN_PROGRESS", "MONITOR_CONFLICT"];
const LASTING_CODES = [
  "MONITOR_CREATION_RATE_LIMITED",
  "WEBHOOK_TEST_RATE_LIMITED",
  "SEARCH_DEGRADED",
  "MONITOR_CAPACITY_REACHED",
];
const REPEATABLE_POSTS: readonly RouteId[] = ["resolveSeller", "readSearchLink", "createMonitor"];

const isLost = (status: number) =>
  status === 500 || status === 502 || status === 504 || (status >= 520 && status <= 527);

const invalidArgument = (message: string) => new FiloniteError("INVALID_ARGUMENT", message);

const wait: Wait = (ms, signal) =>
  new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal?.addEventListener("abort", stop, { once: true });
  });

function readKey(given: string | undefined): string {
  const key = given ?? globalThis.process?.env.FILONITE_API_KEY ?? "";
  if (key === "") {
    throw invalidArgument("Clé d'API absente. Donne `apiKey`, ou remplis FILONITE_API_KEY.");
  }
  if (!/^[\x21-\x7e]+$/.test(key)) {
    throw invalidArgument(
      "Clé d'API mal formée : elle contient une espace ou un retour à la ligne.",
    );
  }
  return key;
}

function readBaseUrl(given: string): string {
  const url = URL.canParse(given) ? new URL(given) : null;
  const local = url?.hostname === "localhost" || url?.hostname === "127.0.0.1";
  if (!url || !(url.protocol === "https:" || (url.protocol === "http:" && local))) {
    throw invalidArgument("`baseUrl` doit commencer par https://.");
  }
  return url.href.replace(/\/+$/, "");
}

function segment(name: string, value: string | undefined): string {
  if (typeof value !== "string" || value === "" || value === "." || value === "..") {
    throw invalidArgument(`\`${name}\` est vide ou invalide.`);
  }
  return encodeURIComponent(value);
}

function queryString(query: Readonly<Record<string, unknown>> | undefined): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined && item !== null) params.append(name, String(item));
    }
  }
  const text = params.toString();
  return text === "" ? "" : `?${text}`;
}

function parse(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function waitBefore(retry: number, retryAfter: string | null): number {
  if (retryAfter !== null && /^\d+$/.test(retryAfter)) return Number(retryAfter) * 1000;
  const base = DEFAULT_WAITS_MS[retry] ?? MAX_WAIT_MS;
  return base * (1 + Math.random() / 4);
}

type Outcome =
  | { readonly ok: true; readonly body: unknown }
  | {
      readonly ok: false;
      readonly error: FiloniteError;
      readonly lost: boolean;
      readonly retryAfter: string | null;
    };

export class Transport {
  readonly #apiKey: string;
  readonly #baseUrl: string;
  readonly #timeoutMs: number;
  readonly #wait: Wait;

  constructor(options: FiloniteOptions = {}, pause: Wait = wait) {
    if ("window" in globalThis && "document" in globalThis) {
      throw invalidArgument(
        "Filonite ne s'utilise pas dans une page web : tes visiteurs verraient ta clé.",
      );
    }
    this.#apiKey = readKey(options.apiKey);
    this.#baseUrl = readBaseUrl(options.baseUrl ?? BASE_URL);
    this.#timeoutMs = options.timeoutMs ?? 30_000;
    this.#wait = pause;
  }

  async send<Reply>(id: RouteId, request: Request = {}): Promise<Reply> {
    const route = ROUTES[id];
    const { signal } = request;
    const key = route.idempotency ? (request.idempotencyKey ?? crypto.randomUUID()) : null;
    const url =
      this.#baseUrl +
      route.path.replace(/\{(\w+)\}/g, (_, name: string) => segment(name, request.path?.[name])) +
      queryString(request.query);
    const repeatable = route.method !== "POST" || REPEATABLE_POSTS.includes(id);

    let lostBefore = false;
    for (let retry = 0; ; retry++) {
      signal?.throwIfAborted();
      const outcome = await this.#attempt(route.method, url, request.body, key, signal);
      if (outcome.ok) return outcome.body as Reply;
      const { error, lost, retryAfter } = outcome;
      if (id === "deleteWebhook" && lostBefore && error.status === 404) return undefined as Reply;
      lostBefore ||= lost;

      const passing =
        !LASTING_CODES.includes(error.code) &&
        (error.status === 429 ||
          (repeatable &&
            (lost ||
              error.status === 503 ||
              (key !== null && SAME_KEY_CODES.includes(error.code)))));
      const pause = waitBefore(retry, retryAfter);
      if (!passing || retry >= MAX_RETRIES || pause > MAX_WAIT_MS) throw error;
      await this.#wait(pause, signal);
    }
  }

  async #attempt(
    method: string,
    url: string,
    body: unknown,
    key: string | null,
    signal: AbortSignal | undefined,
  ): Promise<Outcome> {
    const timeout = AbortSignal.timeout(this.#timeoutMs);
    const failed = (
      code: string,
      message: string,
      more: { status?: number; details?: unknown; cause?: unknown; lost?: boolean } = {},
      retryAfter: string | null = null,
    ): Outcome => ({
      ok: false,
      lost: more.lost ?? false,
      retryAfter,
      error: new FiloniteError(code, message, {
        status: more.status ?? null,
        details: (more.details as Record<string, unknown> | undefined) ?? null,
        idempotencyKey: key,
        cause: more.cause,
      }),
    });

    let response: Response;
    let text: string;
    try {
      response = await fetch(url, {
        method,
        redirect: "manual",
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        headers: {
          Authorization: `Bearer ${this.#apiKey}`,
          Accept: "application/json",
          "User-Agent": `filonite-js/${VERSION}`,
          ...(key === null ? {} : { "Idempotency-Key": key }),
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      text = await response.text();
    } catch (cause) {
      signal?.throwIfAborted();
      return timeout.aborted
        ? failed("TIMEOUT", "Filonite n'a pas répondu à temps.", { cause, lost: true })
        : failed("NETWORK_ERROR", "Filonite est injoignable.", { cause, lost: true });
    }

    const { status } = response;
    if (response.type === "opaqueredirect" || (status >= 300 && status < 400)) {
      return failed("REDIRECT_REFUSED", "Redirection refusée : ta clé n'y est pas envoyée.", {
        status,
      });
    }
    if (status === 204) return { ok: true, body: undefined };
    const parsed = parse(text);
    if (response.ok) {
      return parsed
        ? { ok: true, body: parsed }
        : failed("INVALID_RESPONSE", "Réponse illisible.", { status, lost: true });
    }
    const error = parsed?.error as
      | { code?: string; message?: string; details?: unknown }
      | undefined;
    return failed(
      error?.code ?? `HTTP_${status}`,
      error?.message ?? `Filonite a répondu ${status}.`,
      { status, details: error?.details, lost: isLost(status) },
      response.headers.get("retry-after"),
    );
  }
}
