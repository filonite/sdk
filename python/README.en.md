# Filonite for Python

[Français](https://github.com/filonite/sdk/blob/main/python/README.md) · **English**

[![PyPI](https://img.shields.io/pypi/v/filonite?label=PyPI)](https://pypi.org/project/filonite/)
[![MIT license](https://img.shields.io/badge/license-MIT-17352b)](https://github.com/filonite/sdk/blob/main/LICENSE)

The library for [Filonite](https://filonite.fr), the API for Leboncoin listings, the French classifieds site. Search listings, watch for new ones and compare asking prices.

Independent service, not affiliated with Leboncoin. The website, the documentation and the error messages are in French.

## Install

```bash
pip install filonite
```

Requires Python 3.11 or newer. No dependencies.

## First listing

Create a key in [your account](https://app.filonite.fr), then store it in an environment variable:

```bash
export FILONITE_API_KEY="flk_live_..."
```

```python
from filonite import Filonite

filonite = Filonite()

page = filonite.listings.search(categories=["velos"], q="gravel", priceMaxCents=50000, limit=3)

for listing in page["listings"]:
    print(f"{listing['priceCents'] / 100:g} €  {listing['title']} ({listing['department']})")
```

```text
420 €  Gravel taille M, révisé (Rhône)
350 €  Vélo gravel acier (Isère)
480 €  Gravel alu, peu servi (Loire)
```

Each listing received costs 1 credit. Keep your key on your server.

## More pages

`search_all` requests the pages one by one. `max` is required: it is also the most credits you agree to spend.

```python
from filonite import Filonite

filonite = Filonite()

for listing in filonite.listings.search_all(categories=["velos"], q="gravel", max=200):
    print(listing["title"])
```

## Monitors

A monitor is a search that Filonite watches for you, day and night. You need a key with the `write` permission.

```python
from filonite import Filonite

filonite = Filonite()

created = filonite.monitors.create(
    name="Gravel dans le Rhône",
    criteria={"categories": ["velos"], "words": [["gravel"]], "departments": ["Rhône"]},
)

found = filonite.monitors.list_events(created["monitor"]["id"])
events, next_cursor = found["events"], found["nextCursor"]
```

Only listings published after the creation count, so the first read is often empty. Keep `nextCursor` and pass it as `cursor` in the next call to receive only the new ones.

Creating a monitor costs 10 credits, then each active hour costs 10. Reading its listings is free. To stop, call `monitors.update(id, paused=True)` or `monitors.delete(id)`.

## Webhooks

A webhook is the address Filonite calls when a listing arrives. Verify each delivery before you use it, with the body exactly as received:

```python
import os
from collections.abc import Mapping

from filonite import verify_webhook


def receive(raw_body: bytes, headers: Mapping[str, str]) -> None:
    event = verify_webhook(raw_body, headers, os.environ["FILONITE_WEBHOOK_SECRET"])
    if event["type"] == "listing.matched" and event["listing"]:
        print(event["listing"]["title"])
```

`verify_webhook` raises an error if the delivery does not come from Filonite or is more than 5 minutes old. The same delivery can arrive twice: keep the `event["id"]` values you have already handled.

## Errors and retries

An error is a `FiloniteError`. Rely on its `code`, which does not change:

```python
from filonite import Filonite, FiloniteError

filonite = Filonite()

try:
    filonite.listings.search(categories=["velos"], q="gravel")
except FiloniteError as error:
    print(error.code, error)
```

The library retries twice at most, without charging you twice:

| What happens | Retry |
|---|---|
| Too many requests (429) | Yes, after the requested wait, 60 seconds at most |
| Network failure, timeout, service unavailable | Yes to read, update, delete or create a monitor. No when a second request would be risky, such as adding a webhook |
| Key refused, no credits left, invalid filter | No |
| Monitor creation limit, search turned off | No, it can last |

The error also carries `status`, `details`, `idempotency_key` and `cursor`. To resume a search without paying again, send the same request with this `idempotency_key` within 24 hours.

All codes are in [the documentation](https://filonite.fr/docs/credits-et-erreurs), in French.

## Settings

```python
import os

from filonite import Filonite

filonite = Filonite(os.environ["FILONITE_API_KEY"], timeout=10)
```

| Setting | Role | Default |
|---|---|---|
| `api_key` | Your key | `FILONITE_API_KEY` |
| `timeout` | Longest wait for a reply, in seconds, for each attempt | 30 |

The number of retries cannot be changed.

## Types

Types are included. Fields have the same names as in [the API reference](https://filonite.fr/docs/reference), in Python too: `priceCents`, not `price_cents`.

```python
from filonite.types import Listing, SearchListingsParams

query: SearchListingsParams = {"categories": ["velos"], "conditions": ["comme_neuf"]}


def euros(listing: Listing) -> float:
    return listing["priceCents"] / 100
```

## Help and license

A bug or an idea: [open an issue](https://github.com/filonite/sdk/issues/new/choose). Your account, your credits or a security problem: hello@filonite.fr. Never send your key.

[MIT](https://github.com/filonite/sdk/blob/main/LICENSE).
