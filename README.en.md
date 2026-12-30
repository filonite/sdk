<p>
  <a href="https://filonite.fr">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="n8n/icons/filonite.dark.svg">
      <img src="n8n/icons/filonite.svg" alt="Filonite" width="56" height="56">
    </picture>
  </a>
</p>

# Filonite

[Français](README.md) · **English**

The API for Leboncoin listings, the French classifieds site. Search listings, watch for new ones and compare asking prices, from your code or n8n.

[![npm](https://img.shields.io/npm/v/filonite?label=npm)](https://www.npmjs.com/package/filonite)
[![PyPI](https://img.shields.io/pypi/v/filonite?label=PyPI)](https://pypi.org/project/filonite/)
[![Checks](https://img.shields.io/github/actions/workflow/status/filonite/sdk/controles.yml?branch=main&label=checks)](https://github.com/filonite/sdk/actions/workflows/controles.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-17352b)](LICENSE)

Create a key in [your account](https://app.filonite.fr), then install the library:

```bash
npm install filonite
export FILONITE_API_KEY="flk_live_..."
```

```js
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

Three listings received, three credits.

## Choose your library

| | Install | You need |
|---|---|---|
| [JavaScript and TypeScript](js/README.en.md) | `npm install filonite` | Node 22.12 or Bun |
| [Python](python/README.en.md) | `pip install filonite` | Python 3.11 |
| [n8n](n8n/README.md) | `@filonite/n8n-nodes-filonite` | See its page |

A newer version of Node, Bun or Python works too. The JavaScript and Python libraries install nothing else.

The website, the documentation and the error messages are in French.

## Examples

Each program stands on its own and runs with your key.

| What you want to do | Program | Credits |
|---|---|---|
| Find your first listings | [JavaScript](examples/recherche.mjs) · [Python](examples/recherche.py) | 5 at most |
| Compare asking prices by department | [JavaScript](examples/comparer_prix.mjs) · [Python](examples/comparer_prix.py) | 5, or 0 without enough listings |
| Read 100 listings and resume after a network failure | [JavaScript](examples/reprise.mjs) | 100 at most |
| Save the listings of a monitor to a spreadsheet | [Python](examples/radar_vers_csv.py) | 0 |
| Receive each new listing on your server | [JavaScript](examples/webhook.mjs) · [Python](examples/webhook.py) | 0 on top of the monitor |
| Get alerts in a Discord channel | [JavaScript](examples/alerte_discord.mjs) | 10, then 10 per hour |

```bash
node recherche.mjs
python radar_vers_csv.py IDENTIFIANT_DU_RADAR annonces.csv
FILONITE_WEBHOOK_SECRET="whsec_..." node webhook.mjs
DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..." node alerte_discord.mjs
```

Replace `IDENTIFIANT_DU_RADAR` with the ID of your monitor. `radar_vers_csv.py` picks up where it stopped: run it whenever you want. The `webhook` programs keep the deliveries already handled in memory, because the same one can arrive twice. For a real service, store their IDs in your database.

`alerte_discord.mjs` creates a monitor linked to your channel, so it needs a `write` key. Create the address in the channel settings, under Integrations.

A monitor costs 10 credits to create, then 10 per active hour. Pause or delete it when you no longer need it.

## Three words to know

- **Monitor**: a search that Filonite watches for you, day and night. The website calls it a "radar".
- **Webhook**: the address Filonite calls when a listing arrives.
- **Credit**: the unit of usage. A listing returned by a search costs 1 credit.

## Help

- To learn more: [the documentation](https://filonite.fr/docs), in French.
- To get alerts in Slack, Telegram or Discord without coding: [the guides](https://filonite.fr/docs/webhooks), in French.
- A bug or an idea: [open an issue](https://github.com/filonite/sdk/issues/new/choose).
- Your account, your credits or a security problem: hello@filonite.fr.

Never send your key, neither in an issue nor by email.

## License

[MIT](LICENSE). Independent service, not affiliated with Leboncoin.
