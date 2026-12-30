# Filonite pour Python

**Français** · [English](https://github.com/filonite/sdk/blob/main/python/README.en.md)

[![PyPI](https://img.shields.io/pypi/v/filonite?label=PyPI)](https://pypi.org/project/filonite/)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-17352b)](https://github.com/filonite/sdk/blob/main/LICENSE)

La bibliothèque de [Filonite](https://filonite.fr), l'API pour les annonces Leboncoin. Cherche des annonces, surveille les nouvelles et compare les prix demandés.

Service indépendant, non affilié à Leboncoin.

## Installer

```bash
pip install filonite
```

Il faut Python 3.11, ou plus récent. Aucune dépendance.

## Première annonce

Crée une clé dans [ton espace](https://app.filonite.fr), puis range-la dans une variable d'environnement :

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

Une annonce reçue coûte 1 crédit. Garde ta clé sur ton serveur.

## Pages suivantes

`search_all` demande les pages une par une. `max` est obligatoire : c'est aussi le nombre de crédits à ne pas dépasser.

```python
from filonite import Filonite

filonite = Filonite()

for listing in filonite.listings.search_all(categories=["velos"], q="gravel", max=200):
    print(listing["title"])
```

## Radars

Un radar est une recherche que Filonite surveille pour toi, jour et nuit. Il faut une clé avec la permission `write`.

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

Seules les annonces publiées après la création comptent : la première lecture est souvent vide. Garde `nextCursor` et donne-le dans `cursor` au prochain appel, tu recevras seulement les nouvelles.

Créer un radar coûte 10 crédits, puis chaque heure active en coûte 10. Lire ses annonces est gratuit. Pour arrêter, appelle `monitors.update(id, paused=True)` ou `monitors.delete(id)`.

## Webhooks

Un webhook est l'adresse que Filonite appelle quand une annonce arrive. Vérifie chaque envoi avant de t'en servir, avec le corps reçu tel quel :

```python
import os
from collections.abc import Mapping

from filonite import verify_webhook


def receive(raw_body: bytes, headers: Mapping[str, str]) -> None:
    event = verify_webhook(raw_body, headers, os.environ["FILONITE_WEBHOOK_SECRET"])
    if event["type"] == "listing.matched" and event["listing"]:
        print(event["listing"]["title"])
```

`verify_webhook` lève une erreur si l'envoi ne vient pas de Filonite ou s'il a plus de 5 minutes. Un même envoi peut arriver deux fois : garde les `event["id"]` déjà traités.

## Erreurs et nouveaux essais

Une erreur est une `FiloniteError`. Appuie-toi sur son `code`, qui ne change pas :

```python
from filonite import Filonite, FiloniteError

filonite = Filonite()

try:
    filonite.listings.search(categories=["velos"], q="gravel")
except FiloniteError as error:
    print(error.code, error)
```

La bibliothèque réessaie deux fois au plus, sans te faire payer deux fois :

| Ce qui arrive | Nouvel essai |
|---|---|
| Trop de requêtes (429) | Oui, après l'attente demandée, 60 secondes au plus |
| Coupure, délai dépassé, service indisponible | Oui pour lire, modifier, supprimer ou créer un radar. Non quand un second envoi serait risqué, comme pour ajouter un webhook |
| Clé refusée, crédits épuisés, filtre invalide | Non |
| Limite de création de radars, recherche coupée | Non, elle peut durer |

L'erreur porte aussi `status`, `details`, `idempotency_key` et `cursor`. Pour reprendre une recherche sans la repayer, renvoie la même demande avec cette `idempotency_key` dans les 24 heures.

Tous les codes sont dans [la documentation](https://filonite.fr/docs/credits-et-erreurs).

## Réglages

```python
import os

from filonite import Filonite

filonite = Filonite(os.environ["FILONITE_API_KEY"], timeout=10)
```

| Réglage | Rôle | Au départ |
|---|---|---|
| `api_key` | Ta clé | `FILONITE_API_KEY` |
| `timeout` | Attente maximale d'une réponse, en secondes, à chaque essai | 30 |

Le nombre d'essais ne se règle pas.

## Types

Les types sont compris. Les champs ont les mêmes noms que dans [la référence](https://filonite.fr/docs/reference), en Python aussi : `priceCents`, pas `price_cents`.

```python
from filonite.types import Listing, SearchListingsParams

query: SearchListingsParams = {"categories": ["velos"], "conditions": ["comme_neuf"]}


def euros(listing: Listing) -> float:
    return listing["priceCents"] / 100
```

## Aide et licence

Un défaut ou une idée : [ouvre une Issue](https://github.com/filonite/sdk/issues/new/choose). Ton compte, tes crédits ou une faille de sécurité : hello@filonite.fr. N'envoie jamais ta clé.

[MIT](https://github.com/filonite/sdk/blob/main/LICENSE).
