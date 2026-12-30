# Filonite for JavaScript and TypeScript

[Français](https://github.com/filonite/sdk/blob/main/js/README.md) · **English**

[![npm](https://img.shields.io/npm/v/filonite?label=npm)](https://www.npmjs.com/package/filonite)
[![MIT license](https://img.shields.io/badge/license-MIT-17352b)](https://github.com/filonite/sdk/blob/main/LICENSE)

The library for [Filonite](https://filonite.fr), the API for Leboncoin listings, the French classifieds site. Search listings, watch for new ones and compare asking prices.

Independent service, not affiliated with Leboncoin. The website, the documentation and the error messages are in French.

## Install

```bash
npm install filonite
```

Requires Node 22.12 or Bun, or newer. No dependencies.

## First listing

Create a key in [your account](https://app.filonite.fr), then store it in an environment variable:

```bash
export FILONITE_API_KEY="flk_live_..."
```

```ts
import { Filonite } from "filonite";

const filonite = new Filonite();

const { listings } = await filonite.listings.search({
  categories: ["velos"],
  q: "gravel",
  priceMaxCents: 50000,
  limit: 3,
});

for (const { title, priceCents, department } of listings) {
  console.log(`${priceCents / 100} €  ${title} (${department})`);
}
```

```text
420 €  Gravel taille M, révisé (Rhône)
350 €  Vélo gravel acier (Isère)
480 €  Gravel alu, peu servi (Loire)
```

Each listing received costs 1 credit. Keep your key on your server: the library refuses to start in a web page.

## More pages

`searchAll` requests the pages one by one. `max` is required: it is also the most credits you agree to spend.

```ts
import { Filonite } from "filonite";

const filonite = new Filonite();

const query = { categories: ["velos"], q: "gravel" };

for await (const listing of filonite.listings.searchAll(query, { max: 200 })) {
  console.log(listing.title);
}
```

## Monitors

A monitor is a search that Filonite watches for you, day and night. You need a key with the `write` permission.

```ts
import { Filonite } from "filonite";

const filonite = new Filonite();

const { monitor } = await filonite.monitors.create({
  name: "Gravel dans le Rhône",
  criteria: { categories: ["velos"], words: [["gravel"]], departments: ["Rhône"] },
});

const { events, nextCursor } = await filonite.monitors.listEvents(monitor.id);
```

Only listings published after the creation count, so the first read is often empty. Keep `nextCursor` and pass it as `cursor` in the next call to receive only the new ones.

Creating a monitor costs 10 credits, then each active hour costs 10. Reading its listings is free. To stop, call `monitors.update(id, { paused: true })` or `monitors.delete(id)`.

## Webhooks

A webhook is the address Filonite calls when a listing arrives. Verify each delivery before you use it, with the body exactly as received:

```ts
import { verifyWebhook } from "filonite";

export async function POST(request: Request) {
  const body = await request.text();
  const event = verifyWebhook(body, request.headers, process.env.FILONITE_WEBHOOK_SECRET ?? "");
  if (event.type === "listing.matched") console.log(event.listing?.title);
  return new Response(null, { status: 200 });
}
```

`verifyWebhook` throws an error if the delivery does not come from Filonite or is more than 5 minutes old. The same delivery can arrive twice: keep the `event.id` values you have already handled.

## Errors and retries

An error is a `FiloniteError`. Rely on its `code`, which does not change:

```ts
import { Filonite, FiloniteError } from "filonite";

const filonite = new Filonite();

try {
  await filonite.listings.search({ categories: ["velos"], q: "gravel" });
} catch (error) {
  if (!(error instanceof FiloniteError)) throw error;
  console.error(error.code, error.message);
}
```

The library retries twice at most, without charging you twice:

| What happens | Retry |
|---|---|
| Too many requests (429) | Yes, after the requested wait, 60 seconds at most |
| Network failure, timeout, service unavailable | Yes to read, update, delete or create a monitor. No when a second request would be risky, such as adding a webhook |
| Key refused, no credits left, invalid filter | No |
| Monitor creation limit, search turned off | No, it can last |

The error also carries `status`, `details`, `idempotencyKey` and `cursor`. To resume a search without paying again, send the same request with this `idempotencyKey` within 24 hours. [reprise.mjs](https://github.com/filonite/sdk/blob/main/examples/reprise.mjs) does it for a long read.

All codes are in [the documentation](https://filonite.fr/docs/credits-et-erreurs), in French.

## Settings

```ts
import { Filonite } from "filonite";

const filonite = new Filonite({ apiKey: process.env.MA_CLE, timeoutMs: 10_000 });

await filonite.me({ signal: AbortSignal.timeout(20_000) });
```

| Setting | Role | Default |
|---|---|---|
| `apiKey` | Your key | `FILONITE_API_KEY` |
| `timeoutMs` | Length of one attempt, in milliseconds | 30,000 |
| `signal`, on each call | Stops the call, retries included | none |

The number of retries cannot be changed.

## Types

Types are included. Fields have the same names as in [the API reference](https://filonite.fr/docs/reference).

```ts
import type { Listing, SearchListingsParams } from "filonite";

const query: SearchListingsParams = { categories: ["velos"], conditions: ["comme_neuf"] };
const euros = (listing: Listing) => listing.priceCents / 100;
```

## Help and license

A bug or an idea: [open an issue](https://github.com/filonite/sdk/issues/new/choose). Your account, your credits or a security problem: hello@filonite.fr. Never send your key.

[MIT](https://github.com/filonite/sdk/blob/main/LICENSE).
