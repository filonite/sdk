import { afterEach, beforeEach, describe, expect, it, setSystemTime } from "bun:test";
import signatures from "../../cases/webhook-signatures.json";
import { verifyWebhook } from "../src/webhook";

beforeEach(() => void setSystemTime(new Date(signatures.now * 1000)));
afterEach(() => void setSystemTime());

describe("signature d'un webhook (cas signés par le serveur)", () => {
  for (const { name, secret, headers, body, valid } of signatures.cases) {
    it(name, () => {
      const given = headers as Record<string, string>;
      const verify = () => verifyWebhook(body, given, secret);
      if (!valid) {
        expect(verify).toThrow(expect.objectContaining({ code: "INVALID_SIGNATURE" }));
        return;
      }
      const { event } = JSON.parse(body);
      expect(verify()).toEqual(event);
      expect(verifyWebhook(new TextEncoder().encode(body), new Headers(given), secret)).toEqual(
        event,
      );
    });
  }
});
