<p>
  <a href="https://filonite.fr">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="n8n/icons/filonite.dark.svg">
      <img src="n8n/icons/filonite.svg" alt="Filonite" width="56" height="56">
    </picture>
  </a>
</p>

# Filonite

**Français** · [English](README.en.md)

L'API pour les annonces Leboncoin. Cherche des annonces, surveille les nouvelles et compare les prix demandés, depuis ton code ou n8n.

[![npm](https://img.shields.io/npm/v/filonite?label=npm)](https://www.npmjs.com/package/filonite)
[![PyPI](https://img.shields.io/pypi/v/filonite?label=PyPI)](https://pypi.org/project/filonite/)
[![Contrôles](https://img.shields.io/github/actions/workflow/status/filonite/sdk/controles.yml?branch=main&label=contr%C3%B4les)](https://github.com/filonite/sdk/actions/workflows/controles.yml)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-17352b)](LICENSE)

Crée une clé dans [ton espace](https://app.filonite.fr), puis installe la bibliothèque :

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

Trois annonces reçues, trois crédits.

## Choisis ta bibliothèque

| | Installer | Il te faut |
|---|---|---|
| [JavaScript et TypeScript](js/README.md) | `npm install filonite` | Node 22.12 ou Bun |
| [Python](python/README.md) | `pip install filonite` | Python 3.11 |
| [n8n](n8n/README.md), en anglais | `@filonite/n8n-nodes-filonite` | Voir sa fiche |

Une version plus récente de Node, Bun ou Python convient aussi. Les bibliothèques JavaScript et Python n'installent rien d'autre.

## Exemples

Chaque programme se lit seul et se lance avec ta clé.

| Ce que tu veux faire | Programme | Crédits |
|---|---|---|
| Trouver tes premières annonces | [JavaScript](examples/recherche.mjs) · [Python](examples/recherche.py) | 5 au plus |
| Comparer les prix demandés par département | [JavaScript](examples/comparer_prix.mjs) · [Python](examples/comparer_prix.py) | 5, ou 0 sans assez d'annonces |
| Lire 100 annonces et reprendre après une coupure | [JavaScript](examples/reprise.mjs) | 100 au plus |
| Ranger les annonces d'un radar dans un tableau | [Python](examples/radar_vers_csv.py) | 0 |
| Recevoir chaque nouvelle annonce sur ton serveur | [JavaScript](examples/webhook.mjs) · [Python](examples/webhook.py) | 0 en plus du radar |
| Être prévenu dans un salon Discord | [JavaScript](examples/alerte_discord.mjs) | 10, puis 10 par heure |

```bash
node recherche.mjs
python radar_vers_csv.py IDENTIFIANT_DU_RADAR annonces.csv
FILONITE_WEBHOOK_SECRET="whsec_..." node webhook.mjs
DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..." node alerte_discord.mjs
```

`radar_vers_csv.py` reprend où il s'était arrêté : relance-le quand tu veux. Les programmes `webhook` gardent en mémoire les envois déjà traités, car un même envoi peut arriver deux fois. Pour un vrai service, garde leurs identifiants dans ta base.

`alerte_discord.mjs` crée un radar, relié à ton salon : il demande une clé `write`. L'adresse se crée dans les réglages du salon, partie Intégrations.

Un radar coûte 10 crédits à la création, puis 10 par heure active. Mets-le en pause ou supprime-le quand tu n'en as plus besoin.

## Trois mots à connaître

- **Radar** : une recherche que Filonite surveille pour toi, jour et nuit. Dans le code, `monitor`.
- **Webhook** : l'adresse que Filonite appelle quand une annonce arrive.
- **Crédit** : l'unité de consommation. Une annonce reçue par une recherche coûte 1 crédit.

## Aide

- Pour apprendre : [la documentation](https://filonite.fr/docs).
- Pour être prévenu dans Slack, Telegram ou Discord sans coder : [les guides](https://filonite.fr/docs/webhooks).
- Un défaut ou une idée : [ouvre une Issue](https://github.com/filonite/sdk/issues/new/choose).
- Ton compte, tes crédits ou une faille de sécurité : hello@filonite.fr.

N'envoie jamais ta clé, ni dans une Issue, ni par email.

## Licence

[MIT](LICENSE). Service indépendant, non affilié à Leboncoin.
