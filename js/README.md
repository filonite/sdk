# Filonite pour JavaScript et TypeScript

**Français** · [English](https://github.com/filonite/sdk/blob/main/js/README.en.md)

[![npm](https://img.shields.io/npm/v/filonite?label=npm)](https://www.npmjs.com/package/filonite)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-17352b)](https://github.com/filonite/sdk/blob/main/LICENSE)

La bibliothèque de [Filonite](https://filonite.fr), l'API pour les annonces Leboncoin. Cherche des annonces, surveille les nouvelles et compare les prix demandés.

Service indépendant, non affilié à Leboncoin.

## Installer

```bash
npm install filonite
```

Il faut Node 22.12 ou Bun, ou plus récent. Aucune dépendance.

## Première annonce

Crée une clé dans [ton espace](https://app.filonite.fr), puis range-la dans une variable d'environnement :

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

Une annonce reçue coûte 1 crédit. Garde ta clé sur ton serveur : la bibliothèque refuse de démarrer dans une page web.

## Pages suivantes

`searchAll` demande les pages une par une. `max` est obligatoire : c'est aussi le nombre de crédits à ne pas dépasser.

```ts
import { Filonite } from "filonite";

const filonite = new Filonite();

const query = { categories: ["velos"], q: "gravel" };

for await (const listing of filonite.listings.searchAll(query, { max: 200 })) {
  console.log(listing.title);
}
```

## Radars

Un radar est une recherche que Filonite surveille pour toi, jour et nuit. Il faut une clé avec la permission `write`.

```ts
import { Filonite } from "filonite";

const filonite = new Filonite();

const { monitor } = await filonite.monitors.create({
  name: "Gravel dans le Rhône",
  criteria: { categories: ["velos"], words: [["gravel"]], departments: ["Rhône"] },
});

const { events, nextCursor } = await filonite.monitors.listEvents(monitor.id);
```

Seules les annonces publiées après la création comptent : la première lecture est souvent vide. Garde `nextCursor` et donne-le dans `cursor` au prochain appel, tu recevras seulement les nouvelles.

Créer un radar coûte 10 crédits, puis chaque heure active en coûte 10. Lire ses annonces est gratuit. Pour arrêter, appelle `monitors.update(id, { paused: true })` ou `monitors.delete(id)`.

## Webhooks

Un webhook est l'adresse que Filonite appelle quand une annonce arrive. Vérifie chaque envoi avant de t'en servir, avec le corps reçu tel quel :

```ts
import { verifyWebhook } from "filonite";

export async function POST(request: Request) {
  const body = await request.text();
  const event = verifyWebhook(body, request.headers, process.env.FILONITE_WEBHOOK_SECRET ?? "");
  if (event.type === "listing.matched") console.log(event.listing?.title);
  return new Response(null, { status: 200 });
}
```

`verifyWebhook` lève une erreur si l'envoi ne vient pas de Filonite ou s'il a plus de 5 minutes. Un même envoi peut arriver deux fois : garde les `event.id` déjà traités.

## Erreurs et nouveaux essais

Une erreur est une `FiloniteError`. Appuie-toi sur son `code`, qui ne change pas :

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

La bibliothèque réessaie deux fois au plus, sans te faire payer deux fois :

| Ce qui arrive | Nouvel essai |
|---|---|
| Trop de requêtes (429) | Oui, après l'attente demandée, 60 secondes au plus |
| Coupure, délai dépassé, service indisponible | Oui pour lire, modifier, supprimer ou créer un radar. Non quand un second envoi serait risqué, comme pour ajouter un webhook |
| Clé refusée, crédits épuisés, filtre invalide | Non |
| Limite de création de radars, recherche coupée | Non, elle peut durer |

L'erreur porte aussi `status`, `details`, `idempotencyKey` et `cursor`. Pour reprendre une recherche sans la repayer, renvoie la même demande avec cette `idempotencyKey` dans les 24 heures. [reprise.mjs](https://github.com/filonite/sdk/blob/main/examples/reprise.mjs) le fait pour une longue lecture.

Tous les codes sont dans [la documentation](https://filonite.fr/docs/credits-et-erreurs).

## Réglages

```ts
import { Filonite } from "filonite";

const filonite = new Filonite({ apiKey: process.env.MA_CLE, timeoutMs: 10_000 });

await filonite.me({ signal: AbortSignal.timeout(20_000) });
```

| Réglage | Rôle | Au départ |
|---|---|---|
| `apiKey` | Ta clé | `FILONITE_API_KEY` |
| `timeoutMs` | Durée d'un essai, en millisecondes | 30 000 |
| `signal`, sur chaque appel | Arrête l'appel, nouveaux essais compris | aucun |

Le nombre d'essais ne se règle pas.

## Types

Les types sont compris. Les champs ont les mêmes noms que dans [la référence](https://filonite.fr/docs/reference).

```ts
import type { Listing, SearchListingsParams } from "filonite";

const query: SearchListingsParams = { categories: ["velos"], conditions: ["comme_neuf"] };
const euros = (listing: Listing) => listing.priceCents / 100;
```

## Aide et licence

Un défaut ou une idée : [ouvre une Issue](https://github.com/filonite/sdk/issues/new/choose). Ton compte, tes crédits ou une faille de sécurité : hello@filonite.fr. N'envoie jamais ta clé.

[MIT](https://github.com/filonite/sdk/blob/main/LICENSE).
