# Versions

## 0.3.0 (2026-12-31)

Annonces trouvées par tous les radars en un appel (`events.list`), avec le nom du radar dans chacune (`monitorName`). Lien d'une recherche Leboncoin transformé en critères (`monitors.read_search_link`). Historique des crédits (`credits.list_movements`). Envois d'un webhook et relance d'un envoi abandonné (`webhooks.list_deliveries`, `webhooks.replay_delivery`). Nouveaux filtres par catégorie, codes postaux, note et avis du vendeur, en recherche comme en radar. `productType` devient un texte libre.

Listings found by all monitors in one call (`events.list`), with the monitor name on each (`monitorName`). Turn a Leboncoin search link into criteria (`monitors.read_search_link`). Credit history (`credits.list_movements`). Webhook deliveries and replay of a failed one (`webhooks.list_deliveries`, `webhooks.replay_delivery`). New filters per category, postcodes, seller rating and reviews, for searches and monitors. `productType` is now a plain string.

## 0.2.0 (2026-12-30)

Recherche et radars autour d'un lieu (`near`, `radiusKm`). Ville, code postal, position approximative et distance sur chaque annonce. Date à laquelle Filonite a vu l'annonce pour la dernière fois (`lastSeenAt`). Essai d'un radar avant de le créer (`monitors.preview`). Vendeurs à ignorer (`ignored_sellers`). README en français et en anglais.

Search and monitors around a place (`near`, `radiusKm`). City, postcode, approximate position and distance on each listing. Date Filonite last saw the listing (`lastSeenAt`). Try a monitor before creating it (`monitors.preview`). Sellers to ignore (`ignored_sellers`). README in French and English.

## 0.1.0 (2026-12-29)

Première version : recherche, prix demandés, radars, webhooks.

First version: search, asking prices, monitors, webhooks.
