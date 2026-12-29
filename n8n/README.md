# n8n-nodes-filonite

n8n nodes for [Filonite](https://filonite.fr), the API for Leboncoin listings. Search listings, compare asking prices, and start a workflow each time a new listing matches your search.

Independent service, not affiliated with Leboncoin.

## Installation

Follow the [n8n guide](https://docs.n8n.io/integrations/community-nodes/installation/) and install `@filonite/n8n-nodes-filonite`.

Until n8n has verified this package, it can only be installed on a self-hosted n8n that allows unverified packages: set `N8N_UNVERIFIED_PACKAGES_ENABLED=true` and restart n8n. This setting allows every unverified package, not only this one.

## Credentials

1. Create an account on [filonite.fr](https://filonite.fr) and create an API key.
2. In n8n, create a **Filonite API** credential and paste the key.

A read key is enough to search listings and to use the trigger. Creating, pausing, resuming and deleting monitors requires a key with write permission.

## Filonite node

| Resource | Operation | Cost |
|---|---|---|
| Listing | Get Many | 1 credit per listing returned. With **Seen Since**, at least 1 credit |
| Listing | Get | 1 credit |
| Listing | Compare Prices | 5 credits, 0 when there are not enough listings to compare |
| Monitor | Create | 10 credits, then 10 credits per active hour |
| Monitor | Get Many, Pause, Delete | Free |
| Monitor | Resume | 10 credits right away, then 10 credits per active hour |

A monitor is a search that Filonite watches for you, day and night. It needs a category and at least one keyword or price.

Prices are asking prices, never sale prices. With **Simplify** on, they are in euros. The raw data gives them in cents.

**Retry On Fail is safe.** When n8n retries the node within the same execution, Filonite recognizes the request and does not charge it twice. Starting a new execution is a new request.

## Filonite Trigger node

The trigger starts your workflow with the new listings found by one monitor. Reading them is free.

- It starts from the moment you activate the workflow, not from the listings found before.
- If n8n restarts before the monitor has found its first listing, the trigger starts again from the restart.
- It reads up to 1,000 listings per check. The next check picks up the rest.
- While you build the workflow, **Fetch Test Event** shows a listing that the monitor has already found.

## Compatibility

Tested with n8n 3.8.2 and 2.49.9. The Filonite node was also tested as a tool for an AI agent on 2.49.9.

## Support

Write to hello@filonite.fr, and never send your key. Report security issues to the same address.

## License

[MIT](LICENSE)
