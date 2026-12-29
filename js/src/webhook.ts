import { createHmac, timingSafeEqual } from "node:crypto";
import { FiloniteError } from "./error.js";
import type { Event } from "./types.js";

export type WebhookEvent = Event | { readonly id: string; readonly type: "webhook.test" };

export type WebhookHeaders =
  | { get(name: string): string | null }
  | Readonly<Record<string, string | readonly string[] | undefined>>;

const MAX_AGE_SECONDS = 5 * 60;

const refused = (message: string) => new FiloniteError("INVALID_SIGNATURE", message);

function headerOf(headers: WebhookHeaders, name: string): string {
  if (typeof headers.get === "function") return headers.get(name) ?? "";
  const found = Object.entries(headers).find(([key]) => key.toLowerCase() === name)?.[1];
  return typeof found === "string" ? found : "";
}

export function verifyWebhook(
  rawBody: string | Uint8Array,
  headers: WebhookHeaders,
  secret: string,
): WebhookEvent {
  const encoded = /^whsec_([A-Za-z0-9+/]+={0,2})$/.exec(secret ?? "")?.[1];
  if (!encoded) throw refused("Secret de webhook absent ou mal formé.");

  const id = headerOf(headers, "webhook-id");
  const timestamp = headerOf(headers, "webhook-timestamp");
  if (id === "" || !/^\d{1,12}$/.test(timestamp)) throw refused("En-têtes de signature absents.");
  if (Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > MAX_AGE_SECONDS) {
    throw refused("Envoi trop ancien, ou horloge déréglée.");
  }

  const expected = createHmac("sha256", Buffer.from(encoded, "base64"))
    .update(`${id}.${timestamp}.`)
    .update(rawBody)
    .digest();
  const valid = headerOf(headers, "webhook-signature")
    .split(" ")
    .some((signature) => {
      if (!signature.startsWith("v1,")) return false;
      const received = Buffer.from(signature.slice(3), "base64");
      return received.length === expected.length && timingSafeEqual(received, expected);
    });
  if (!valid) throw refused("Signature invalide.");

  const text = typeof rawBody === "string" ? rawBody : new TextDecoder().decode(rawBody);
  return (JSON.parse(text) as { event: WebhookEvent }).event;
}
