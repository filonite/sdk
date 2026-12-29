# Filonite

Les bibliothèques et les exemples de [Filonite](https://filonite.fr), l'API pour les annonces Leboncoin.

Service indépendant, non affilié à Leboncoin.

| | Installer | Fiche |
|---|---|---|
| JavaScript et TypeScript | `npm install filonite` | [js](js/README.md) |
| Python | `pip install filonite` | [python](python/README.md) |
| n8n, en anglais | `@filonite/n8n-nodes-filonite` | [n8n](n8n/README.md) |

## Exemples

| Exemple | Ce qu'il fait |
|---|---|
| [recherche.mjs](examples/recherche.mjs), [recherche.py](examples/recherche.py) | Trouver ses cinq premières annonces |
| [webhook.mjs](examples/webhook.mjs) | Recevoir les nouvelles annonces et vérifier chaque envoi |
| [radar_vers_csv.py](examples/radar_vers_csv.py) | Ranger les annonces d'un radar dans un tableau |

```bash
export FILONITE_API_KEY="flk_live_..."

node recherche.mjs
python recherche.py
python radar_vers_csv.py IDENTIFIANT_DU_RADAR annonces.csv
FILONITE_WEBHOOK_SECRET="whsec_..." node webhook.mjs
```

Une recherche coûte 1 crédit par annonce reçue. Lire les annonces d'un radar est gratuit : relance `radar_vers_csv.py` quand tu veux, il reprend où il s'était arrêté.

`webhook.mjs` garde en mémoire les envois déjà traités, car un même envoi peut arriver deux fois. En vrai, garde leurs identifiants dans ta base.

Un radar est une recherche que Filonite surveille pour toi. Un webhook est l'adresse que Filonite appelle quand une annonce arrive.

## Une question, un défaut ?

Écris à hello@filonite.fr, sans jamais envoyer ta clé. Une faille de sécurité se signale à la même adresse, pas dans une discussion publique.

Ce dépôt est une copie : chaque version y est envoyée d'un bloc, depuis notre dépôt de travail.
