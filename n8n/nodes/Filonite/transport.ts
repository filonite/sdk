import { createHash, randomUUID } from "node:crypto";
import type {
  IDataObject,
  IExecuteFunctions,
  ILoadOptionsFunctions,
  IPollFunctions,
  JsonObject,
} from "n8n-workflow";
import { NodeApiError, sleep } from "n8n-workflow";
import { ROUTES, type RouteId } from "./routes";

const BASE_URL = "https://data.filonite.fr/v1";

export interface FiloniteRequest {
  readonly id?: string;
  readonly qs?: IDataObject;
  readonly body?: IDataObject;
}

type Context = IExecuteFunctions | IPollFunctions | ILoadOptionsFunctions;

interface Failure {
  readonly code: string;
  readonly status: number | null;
  readonly text: string;
  readonly lost: boolean;
  readonly retryAfter: string | undefined;
}

const MAX_RETRIES = 2;
const MAX_WAIT_MS = 60_000;
const DEFAULT_WAITS_MS = [1_000, 3_000];
const SAME_KEY_CODES = ["OPERATION_IN_PROGRESS", "MONITOR_CONFLICT"];
const LASTING_CODES = [
  "MONITOR_CREATION_RATE_LIMITED",
  "SEARCH_DEGRADED",
  "MONITOR_CAPACITY_REACHED",
];

const MESSAGES: Readonly<Record<string, readonly [message: string, description: string]>> = {
  UNAUTHORIZED: [
    "Filonite does not accept this API key",
    "Check the key in your Filonite credential. It may have been revoked.",
  ],
  INSUFFICIENT_SCOPE: [
    "This API key is read-only",
    "Creating, pausing, resuming and deleting monitors requires a key with write permission.",
  ],
  ACCOUNT_SUSPENDED: ["This Filonite account is suspended", "Write to hello@filonite.fr."],
  INSUFFICIENT_CREDITS: [
    "Not enough Filonite credits",
    "Top up your account, ask for fewer listings, or pause a monitor.",
  ],
  LISTING_NOT_FOUND: [
    "Listing not found",
    "Filonite never received this listing, or it is too old.",
  ],
  MONITOR_NOT_FOUND: ["Monitor not found", "It may have been deleted. Choose another one."],
  MONITOR_LIMIT_REACHED: [
    "Your plan does not allow more monitors",
    "Delete a monitor, or choose a plan that allows more.",
  ],
  MONITOR_CREATION_RATE_LIMITED: ["Too many monitors created", "Try again later."],
  MONITOR_CAPACITY_REACHED: [
    "Filonite cannot run another monitor right now",
    "Nothing was charged. Try again later.",
  ],
  SEARCH_TOO_BROAD: [
    "This search takes too long",
    "Nothing was charged. Use a more recent start date, or change the filters.",
  ],
  SEARCH_BUSY: ["Filonite is busy", "Nothing was charged. Try again in a moment."],
  SEARCH_DEGRADED: ["Filonite is catching up on recent listings", "Try again in a few minutes."],
  RATE_LIMITED: [
    "Too many requests for your plan",
    "Slow down the workflow, or process fewer items.",
  ],
  TOO_MANY_CONCURRENT_OPERATIONS: [
    "Too many searches running on your account",
    "Wait for the other workflows to finish, then try again.",
  ],
  DAILY_LISTING_CAP_REACHED: [
    "Daily listing limit reached",
    "The limit of your plan resets at midnight UTC.",
  ],
  NETWORK_ERROR: ["Filonite cannot be reached", "Check the connection, then try again."],
  INVALID_RESPONSE: ["Filonite sent an unreadable response", "Try again in a moment."],
};

const REFUSED = ["INVALID_REQUEST", "INVALID_MONITOR_CRITERIA"];

export function describe({
  code,
  status,
  text,
}: Pick<Failure, "code" | "status" | "text">): readonly [string, string] {
  if (REFUSED.includes(code)) {
    return ["Filonite refused a value", `Check the fields of this node. Details: ${text}`];
  }
  const known = MESSAGES[code];
  if (known) return known;
  return status !== null && status >= 500
    ? ["Filonite cannot answer right now", `Try again in a moment. Error code: ${code}`]
    : ["Filonite refused the request", `Error code: ${code}`];
}

const isLost = (status: number) =>
  status === 500 || status === 502 || status === 504 || (status >= 520 && status <= 527);

function waitBefore(retry: number, retryAfter: string | undefined): number {
  if (retryAfter !== undefined && /^\d+$/.test(retryAfter)) return Number(retryAfter) * 1000;
  return (DEFAULT_WAITS_MS[retry] ?? MAX_WAIT_MS) * (1 + Math.random() / 4);
}

export function idempotencyKey(
  context: IExecuteFunctions,
  itemIndex: number,
  route: RouteId,
  request: FiloniteRequest,
): string {
  const execution = context.getExecutionId();
  if (!execution) return randomUUID();
  const parts = [
    context.getInstanceId(),
    context.getWorkflow().id,
    execution,
    context.getNode().id,
    context.getWorkflowDataProxy(itemIndex).$runIndex,
    itemIndex,
    route,
    request,
  ];
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}

async function attempt(
  context: Context,
  id: RouteId,
  request: FiloniteRequest,
  key: string | undefined,
): Promise<{ readonly body: IDataObject } | Failure> {
  const { method, path } = ROUTES[id];
  const failed = (code: string, more: Partial<Failure> = {}): Failure => ({
    code,
    status: null,
    text: "",
    lost: false,
    retryAfter: undefined,
    ...more,
  });

  let response: { statusCode: number; headers: IDataObject; body: unknown };
  try {
    response = await context.helpers.httpRequestWithAuthentication.call(context, "filoniteApi", {
      method,
      url: BASE_URL + path.replace(/\{\w+\}/, () => encodeURIComponent(request.id ?? "")),
      qs: request.qs,
      arrayFormat: "repeat",
      body: request.body,
      headers: key === undefined ? {} : { "Idempotency-Key": key },
      json: true,
      timeout: 30_000,
      returnFullResponse: true,
      ignoreHttpStatusErrors: true,
      disableFollowRedirect: true,
    });
  } catch {
    return failed("NETWORK_ERROR", { lost: true });
  }

  const { statusCode: status, headers } = response;
  if (status === 204) return { body: {} };
  if (status >= 300 && status < 400) return failed("REDIRECT_REFUSED", { status });
  const body =
    typeof response.body === "object" && response.body !== null
      ? (response.body as IDataObject)
      : null;
  if (status < 300) return body ? { body } : failed("INVALID_RESPONSE", { status, lost: true });
  const error = body?.error as
    | { code?: string; message?: string; details?: IDataObject }
    | undefined;
  const details = error?.details ? ` ${JSON.stringify(error.details)}` : "";
  return failed(error?.code ?? `HTTP_${status}`, {
    status,
    text: `${error?.message ?? ""}${details}`,
    lost: isLost(status),
    retryAfter: headers["retry-after"] as string | undefined,
  });
}

export async function callFilonite<Reply extends object>(
  context: Context,
  id: RouteId,
  request: FiloniteRequest = {},
  options: { readonly key?: string; readonly itemIndex?: number; readonly accept?: string } = {},
): Promise<Reply | null> {
  for (let retry = 0; ; retry++) {
    const outcome = await attempt(context, id, request, options.key);
    if ("body" in outcome) return outcome.body as Reply;
    if (outcome.code === options.accept) return null;

    const passing =
      !LASTING_CODES.includes(outcome.code) &&
      (outcome.status === 429 ||
        outcome.status === 503 ||
        outcome.lost ||
        (options.key !== undefined && SAME_KEY_CODES.includes(outcome.code)));
    const pause = waitBefore(retry, outcome.retryAfter);
    if (!passing || retry >= MAX_RETRIES || pause > MAX_WAIT_MS) {
      const [message, description] = describe(outcome);
      throw new NodeApiError(context.getNode(), { code: outcome.code } as JsonObject, {
        message,
        description,
        ...(outcome.status === null ? {} : { httpCode: String(outcome.status) }),
        ...(options.itemIndex === undefined ? {} : { itemIndex: options.itemIndex }),
      });
    }
    await sleep(pause);
  }
}
