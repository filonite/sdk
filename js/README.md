# filonite

La bibliothèque JavaScript et TypeScript de [Filonite](https://filonite.fr), l'API pour les annonces Leboncoin. Cherche des annonces, surveille les nouvelles, compare les prix demandés et reçois chaque annonce par webhook.

Service indépendant, non affilié à Leboncoin.

```bash
npm install filonite
```

Node 22.12 ou plus récent, ou Bun. Aucune dépendance.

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
  limit: 5,
});

for (const { title, priceCents, url } of listings) {
  console.log(`${priceCents / 100} €  ${title}  ${url}`);
}
```

Une annonce reçue coûte 1 crédit. Garde ta clé côté serveur : la bibliothèque refuse de démarrer dans une page web.

## Plus d'une page

`max` est obligatoire : c'est aussi le nombre de crédits à ne pas dépasser.

```ts
for await (const listing of filonite.listings.searchAll({ categories: ["velos"] }, { max: 200 })) {
  console.log(listing.title);
}
```

## Surveiller une recherche

Un radar est une recherche que Filonite surveille pour toi, jour et nuit. Il faut une clé `write`.

```ts
const { monitor } = await filonite.monitors.create({
  name: "Gravel dans le Rhône",
  criteria: { categories: ["velos"], words: [["gravel"]], departments: ["Rhône"] },
});

const { events, nextCursor } = await filonite.monitors.listEvents(monitor.id);
```

Garde `nextCursor` : au prochain appel, il te donne seulement les nouvelles annonces.

## Recevoir par webhook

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

`verifyWebhook` lève une erreur si l'envoi ne vient pas de Filonite ou s'il a plus de 5 minutes.

## Quand un appel échoue

La bibliothèque réessaie deux fois quand c'est sans risque, sans jamais te faire payer deux fois. Sinon, elle lève une `FiloniteError` :

```ts
import { FiloniteError } from "filonite";

try {
  await filonite.listings.search({ categories: ["velos"], q: "gravel" });
} catch (error) {
  if (error instanceof FiloniteError && error.code === "INSUFFICIENT_CREDITS") {
    console.log(error.details);
  }
}
```

L'erreur porte `code`, `status`, `details`, `idempotencyKey` et `cursor`. Pour reprendre un appel perdu sans payer à nouveau, renvoie la même `idempotencyKey` dans les 24 heures.

Tous les codes sont expliqués dans [la documentation](https://filonite.fr/docs/credits-et-erreurs). Une question ? Écris à hello@filonite.fr, sans jamais envoyer ta clé.
