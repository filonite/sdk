# filonite

La bibliothèque Python de [Filonite](https://filonite.fr), l'API pour les annonces Leboncoin. Cherche des annonces, surveille les nouvelles, compare les prix demandés et reçois chaque annonce par webhook.

Service indépendant, non affilié à Leboncoin.

```bash
pip install filonite
```

Python 3.11 ou plus récent. Aucune dépendance.

## Première annonce

Crée une clé dans [ton espace](https://app.filonite.fr), puis range-la dans une variable d'environnement :

```bash
export FILONITE_API_KEY="flk_live_..."
```

```python
from filonite import Filonite

filonite = Filonite()

page = filonite.listings.search(
    categories=["velos"], q="gravel", priceMaxCents=50000, limit=5
)
for listing in page["listings"]:
    print(f"{listing['priceCents'] / 100:.0f} €  {listing['title']}  {listing['url']}")
```

Une annonce reçue coûte 1 crédit. Garde ta clé côté serveur. Les champs ont les mêmes noms que dans [la documentation de l'API](https://filonite.fr/docs/reference).

## Plus d'une page

`max` est obligatoire : c'est aussi le nombre de crédits à ne pas dépasser.

```python
for listing in filonite.listings.search_all(categories=["velos"], max=200):
    print(listing["title"])
```

## Surveiller une recherche

Un radar est une recherche que Filonite surveille pour toi, jour et nuit. Il faut une clé `write`.

```python
monitor = filonite.monitors.create(
    name="Gravel dans le Rhône",
    criteria={"categories": ["velos"], "words": [["gravel"]], "departments": ["Rhône"]},
)["monitor"]

found = filonite.monitors.list_events(monitor["id"])
```

Garde `found["nextCursor"]` et donne-le dans `cursor` au prochain appel : tu recevras seulement les nouvelles annonces.

## Recevoir par webhook

Un webhook est l'adresse que Filonite appelle quand une annonce arrive. Vérifie chaque envoi avant de t'en servir, avec le corps reçu tel quel :

```python
import os
from filonite import verify_webhook

event = verify_webhook(raw_body, headers, os.environ["FILONITE_WEBHOOK_SECRET"])
if event["type"] == "listing.matched" and event["listing"]:
    print(event["listing"]["title"])
```

`verify_webhook` lève une erreur si l'envoi ne vient pas de Filonite ou s'il a plus de 5 minutes.

## Quand un appel échoue

La bibliothèque réessaie deux fois quand c'est sans risque, sans jamais te faire payer deux fois. Sinon, elle lève une `FiloniteError` :

```python
from filonite import FiloniteError

try:
    filonite.listings.search(categories=["velos"], q="gravel")
except FiloniteError as error:
    if error.code == "INSUFFICIENT_CREDITS":
        print(error.details)
```

L'erreur porte `code`, `status`, `details`, `idempotency_key` et `cursor`. Pour reprendre un appel perdu sans payer à nouveau, renvoie la même `idempotency_key` dans les 24 heures.

Tous les codes sont expliqués dans [la documentation](https://filonite.fr/docs/credits-et-erreurs). Une question ? Écris à hello@filonite.fr, sans jamais envoyer ta clé.
