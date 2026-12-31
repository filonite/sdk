export const BASE_URL = "https://data.filonite.fr/v1";

export const ROUTES = {
  getMe: { method: "GET", path: "/me", idempotency: false },
  listCreditMovements: { method: "GET", path: "/credits/movements", idempotency: false },
  listCategories: { method: "GET", path: "/categories", idempotency: false },
  searchListings: { method: "GET", path: "/listings", idempotency: true },
  getSeller: { method: "GET", path: "/sellers/{sellerId}", idempotency: true },
  resolveSeller: { method: "POST", path: "/sellers/resolve", idempotency: false },
  comparePrices: { method: "GET", path: "/prices/compare", idempotency: true },
  getListing: { method: "GET", path: "/listings/{listingId}", idempotency: true },
  getListingBySource: { method: "GET", path: "/listings/by-source/{source}/{externalId}", idempotency: true },
  listMonitors: { method: "GET", path: "/monitors", idempotency: false },
  createMonitor: { method: "POST", path: "/monitors", idempotency: true },
  previewMonitor: { method: "POST", path: "/monitors/preview", idempotency: true },
  readSearchLink: { method: "POST", path: "/search-links/read", idempotency: false },
  getMonitor: { method: "GET", path: "/monitors/{monitorId}", idempotency: false },
  updateMonitor: { method: "PATCH", path: "/monitors/{monitorId}", idempotency: false },
  deleteMonitor: { method: "DELETE", path: "/monitors/{monitorId}", idempotency: false },
  listMonitorEvents: { method: "GET", path: "/monitors/{monitorId}/events", idempotency: false },
  listEvents: { method: "GET", path: "/events", idempotency: false },
  getEvent: { method: "GET", path: "/events/{eventId}", idempotency: false },
  listIgnoredSellers: { method: "GET", path: "/ignored-sellers", idempotency: false },
  ignoreSeller: { method: "POST", path: "/ignored-sellers", idempotency: false },
  stopIgnoringSeller: { method: "DELETE", path: "/ignored-sellers/{ignoredSellerId}", idempotency: false },
  listWebhooks: { method: "GET", path: "/webhooks", idempotency: false },
  registerWebhook: { method: "POST", path: "/webhooks", idempotency: true },
  updateWebhook: { method: "PATCH", path: "/webhooks/{webhookId}", idempotency: false },
  deleteWebhook: { method: "DELETE", path: "/webhooks/{webhookId}", idempotency: false },
  testWebhook: { method: "POST", path: "/webhooks/{webhookId}/test", idempotency: false },
  listWebhookDeliveries: { method: "GET", path: "/webhooks/{webhookId}/deliveries", idempotency: false },
  replayWebhookDelivery: { method: "POST", path: "/webhooks/{webhookId}/deliveries/{deliveryId}/replay", idempotency: false },
  rotateWebhookSecret: { method: "POST", path: "/webhooks/{webhookId}/rotate", idempotency: false },
} as const;

export type RouteId = keyof typeof ROUTES;

export type UnknownModels = Array<{
  model: string;
  closest: string[];
}>;

export type PriceRange = {
  medianCents: number;
  p25Cents: number | null;
  p75Cents: number | null;
};

export type PriceSummary = {
  status: "ok" | "insufficient_data";
  sampleSize: number;
  price: PriceRange | null;
  pricePerSquareMeter: PriceRange & {
    sampleSize: number;
  } | null;
};

export type PriceComparison = PriceSummary & {
  spread: "narrow" | "medium" | "wide" | null;
  refineWith: string[];
  unknownModels: UnknownModels;
  basis: "asking_price";
  period: {
    requestedFrom: string;
    from: string;
    to: string;
    coveredDays: number;
  };
  limitReached: boolean;
  groups: Array<PriceSummary & {
    key: string;
  }>;
};

export type Condition = "neuf" | "comme_neuf" | "reconditionne" | "tres_bon_etat" | "bon_etat" | "satisfaisant" | "pour_pieces";

export type Category = {
  id: string;
  source: "leboncoin";
  label: string;
  externalId: string;
  dailyVolume: number | null;
  criteria: string[];
};

export type Listing = {
  id: string;
  source: "leboncoin";
  externalId: string;
  url: string;
  category: string;
  title: string | null;
  description: string | null;
  priceCents: number;
  condition: string | null;
  attributes: {
    brand?: string | undefined;
    model?: string | undefined;
    color?: string | undefined;
    storage?: "8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go" | "plus_de_512go" | undefined;
    productType?: string | undefined;
    year?: number | undefined;
    mileage?: number | undefined;
    fuel?: "essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "hydrogene" | "autre" | undefined;
    gearbox?: "manuelle" | "automatique" | undefined;
    vehicleType?: string | undefined;
    licence?: "a" | "a1" | "a2" | "al" | "am" | "sans_permis" | undefined;
    doors?: number | undefined;
    seats?: number | undefined;
    horsePower?: number | undefined;
    engineSize?: number | undefined;
    critAir?: string | undefined;
    propertyType?: "maison" | "appartement" | "terrain" | "parking" | "autre" | undefined;
    surface?: number | undefined;
    landSurface?: number | undefined;
    rooms?: number | undefined;
    bedrooms?: number | undefined;
    bathrooms?: number | undefined;
    parkingSpaces?: number | undefined;
    floor?: number | undefined;
    buildingYear?: number | undefined;
    energyRating?: "a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis" | undefined;
    heating?: "electrique" | "gaz" | "fioul" | "solaire" | "autre" | undefined;
    furnished?: boolean | undefined;
    elevator?: boolean | undefined;
    saleType?: "ancien" | "neuf" | "viager" | undefined;
    audience?: string | undefined;
    size?: string | undefined;
    shoeSize?: string | undefined;
    bikeSize?: "xs" | "s" | "m" | "l" | "xl" | undefined;
    material?: string | undefined;
    roomType?: string | undefined;
    toyAge?: "de_0_a_3_ans" | "de_4_a_6_ans" | "de_7_a_12_ans" | "12_ans_et_plus" | undefined;
    genre?: string | undefined;
    format?: string | undefined;
    language?: string | undefined;
    computerUse?: "bureautique" | "gaming" | "polyvalent" | undefined;
    contractType?: string | undefined;
    workingTime?: string | undefined;
    jobSector?: string | undefined;
    lodgingType?: string | undefined;
    capacity?: number | undefined;
    petsAllowed?: boolean | undefined;
    chargesIncluded?: boolean | undefined;
    [key: string]: string | number | boolean | undefined;
  };
  imageUrls: string[];
  sellerType: "pro" | "private" | null;
  sellerId: string | null;
  sellerRating: {
    score: number | null;
    count: number | null;
  } | null;
  department: string | null;
  city: string | null;
  zipcode: string | null;
  approximatePosition: {
    lat: number;
    lng: number;
  } | null;
  distanceKm: number | null;
  delivery: {
    carriers: string[];
    modalities: string[];
  };
  publishedAt: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
};

export type Seller = {
  id: string;
  source: "leboncoin";
  type: "pro" | "private";
  name: string | null;
  profileUrl: string;
  siren: string | null;
  rating: {
    score: number;
    count: number | null;
    observedAt: string;
  } | null;
  observedListings: {
    last30Days: number;
    last60Days: number;
    limitReached: boolean;
    since: string;
  };
  observedAt: string;
};

export type MonitorCriteria = {
  categories?: string[] | null | undefined;
  words?: string[][] | undefined;
  excludeTitleWords?: string[][] | undefined;
  priceMinCents?: number | null | undefined;
  priceMaxCents?: number | null | undefined;
  surfaceMin?: number | null | undefined;
  surfaceMax?: number | null | undefined;
  energyRatings?: Array<"a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis"> | null | undefined;
  roomsMin?: number | null | undefined;
  roomsMax?: number | null | undefined;
  bedroomsMin?: number | null | undefined;
  bedroomsMax?: number | null | undefined;
  propertyTypes?: Array<"maison" | "appartement" | "terrain" | "parking" | "autre"> | null | undefined;
  furnished?: boolean | null | undefined;
  yearMin?: number | null | undefined;
  yearMax?: number | null | undefined;
  mileageMin?: number | null | undefined;
  mileageMax?: number | null | undefined;
  fuels?: Array<"essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "hydrogene" | "autre"> | null | undefined;
  storages?: Array<"8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go" | "plus_de_512go"> | null | undefined;
  productTypes?: string[] | null | undefined;
  gearboxes?: Array<"manuelle" | "automatique"> | null | undefined;
  audiences?: Array<"femme" | "homme" | "enfant" | "maternite" | "fille" | "garcon" | "mixte" | "autre"> | null | undefined;
  sizes?: Array<"xxxs" | "xxs" | "xs" | "s" | "m" | "l" | "xl" | "xxl" | "xxxl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl" | "taille_unique" | "premature" | "naissance" | "1_mois" | "3_mois" | "6_mois" | "9_mois" | "12_mois" | "18_mois" | "24_mois" | "36_mois" | "3_ans" | "4_ans" | "5_ans" | "6_ans" | "7_ans" | "8_ans" | "9_ans" | "10_ans" | "11_ans" | "12_ans" | "13_ans" | "14_ans" | "15_ans" | "16_ans" | "18_ans"> | null | undefined;
  shoeSizes?: Array<"16" | "16.5" | "17" | "17.5" | "18" | "18.5" | "19" | "19.5" | "20" | "20.5" | "21" | "21.5" | "22" | "22.5" | "23" | "23.5" | "24" | "24.5" | "25" | "25.5" | "26" | "26.5" | "27" | "27.5" | "28" | "28.5" | "29" | "29.5" | "30" | "30.5" | "31" | "31.5" | "32" | "32.5" | "33" | "33.5" | "34" | "34.5" | "35" | "35.5" | "36" | "36.5" | "37" | "37.5" | "38" | "38.5" | "39" | "39.5" | "40" | "40.5" | "41" | "41.5" | "42" | "42.5" | "43" | "43.5" | "44" | "44.5" | "45" | "45.5" | "46" | "46.5" | "47" | "47.5" | "48" | "48.5" | "49" | "49.5" | "50"> | null | undefined;
  bikeSizes?: Array<"xs" | "s" | "m" | "l" | "xl"> | null | undefined;
  saleTypes?: Array<"ancien" | "neuf" | "viager"> | null | undefined;
  landSurfaceMin?: number | null | undefined;
  landSurfaceMax?: number | null | undefined;
  floorMin?: number | null | undefined;
  floorMax?: number | null | undefined;
  elevator?: boolean | null | undefined;
  vehicleTypes?: Array<"berline" | "break" | "citadine" | "4x4" | "monospace" | "coupe" | "cabriolet" | "voituresociete" | "moto" | "scooter" | "cyclomoteur" | "quad" | "caravane" | "camping_car_integre" | "camping_car_semi_integre" | "camping_car_alcove" | "fourgon" | "autre"> | null | undefined;
  horsePowerMin?: number | null | undefined;
  horsePowerMax?: number | null | undefined;
  seatsMin?: number | null | undefined;
  seatsMax?: number | null | undefined;
  doorsMin?: number | null | undefined;
  doorsMax?: number | null | undefined;
  licences?: Array<"a" | "a1" | "a2" | "am" | "al" | "sans_permis"> | null | undefined;
  engineSizeMin?: number | null | undefined;
  engineSizeMax?: number | null | undefined;
  colors?: Array<"noir" | "blanc" | "gris" | "argent" | "bleu" | "marine" | "rouge" | "bordeaux" | "vert" | "kaki" | "jaune" | "orange" | "marron" | "beige" | "creme" | "ivoire" | "rose" | "violet" | "lavande" | "or" | "or_rose" | "multicolore" | "imprime" | "bois" | "transparent" | "autre"> | null | undefined;
  materials?: Array<"acier" | "bois" | "bois_massif" | "bronze" | "ceramique" | "chene" | "cuir" | "fer" | "formica" | "laque" | "marbre" | "metal" | "pierre" | "pin" | "plastique" | "rotin_et_osier" | "tissu" | "velours" | "verre" | "acrylique" | "aluminium" | "ardoise" | "argenterie" | "bambou" | "caoutchouc" | "carton" | "coton" | "cristal" | "cuivre" | "email" | "faience" | "fer_forge" | "fonte" | "gres" | "inox" | "papier" | "polyester" | "porcelaine" | "pvc" | "resine" | "silicone" | "terre_cuite" | "tole_emaillee" | "zinc" | "chanvre" | "coton_biologique" | "eponge" | "fausse_fourrure" | "fibres_naturelles" | "flanelle" | "gaze_de_coton" | "jersey" | "laine" | "lin" | "metis" | "microfibre" | "percale_de_coton" | "polyester_polyester_coton" | "pvc_et_synthetique" | "satin_de_coton" | "toile_ciree" | "viscose" | "argent" | "diamant" | "dore" | "or_blanc" | "or_jaune" | "or_jaune_et_blanc" | "or_rose" | "perles" | "plaque_or" | "titan" | "carton_papier" | "gonflable" | "matiere_recyclee" | "tissu_textile" | "autre"> | null | undefined;
  roomTypes?: Array<"bureau" | "chambre" | "cuisine" | "cuisine_et_salle_a_manger" | "entree" | "salle_a_manger" | "salle_de_bains" | "salon" | "autre"> | null | undefined;
  toyAges?: Array<"de_0_a_3_ans" | "de_4_a_6_ans" | "de_7_a_12_ans" | "12_ans_et_plus"> | null | undefined;
  genres?: Array<"art_et_culture" | "bande_dessinee_et_manga" | "cuisine" | "developpement_personnel" | "essai_et_societe" | "guide_de_voyage" | "livre_ancien" | "livre_pour_enfant_et_adolescent" | "manuel_scolaire" | "policier" | "revue_et_magazine" | "roman_litterature" | "science_fiction" | "vie_pratique_et_loisirs" | "albums_country" | "bo_musiques_de_films_comedies_musicales" | "compilations_dance" | "electro" | "hard_rock_metal" | "jazz_blues" | "k_pop" | "musique_classique" | "musique_enfants" | "musiques_de_jeux_video" | "musiques_du_monde" | "pop_rock_inde" | "r_b_soul_funk" | "rap" | "reggae_ragga_roots" | "variete_francaise" | "variete_internationale" | "action_policier_aventure" | "angoisse_horreur" | "animation_japonaise" | "cinema_asiatique" | "comedie" | "documentaire_sport" | "drame_emotions" | "enfant" | "fantastique_science_fiction" | "films_musicaux" | "grands_classiques" | "humour_theatre" | "series_tv" | "autre"> | null | undefined;
  formats?: Array<"collection_specifique" | "grand_format" | "illustre" | "poche" | "relie" | "blu_ray_audio" | "cassette_audio" | "cd" | "coffrets_et_integrales" | "dvd_et_blu_ray_musicaux" | "vinyles" | "blu_ray" | "cassettes_video" | "dvd" | "autre"> | null | undefined;
  languages?: Array<"allemand" | "anglais" | "arabe" | "autre_multilingue" | "chinois" | "espagnol" | "francais" | "italien" | "japonais" | "portugais" | "russe"> | null | undefined;
  computerUses?: Array<"bureautique" | "gaming" | "polyvalent"> | null | undefined;
  contractTypes?: Array<"cdd" | "cdi" | "interim" | "independant_franchise" | "apprentissage_alternance" | "stage" | "benevolat"> | null | undefined;
  workingTimes?: Array<"temps_plein" | "temps_partiel" | "temps_plein_ou_temps_partiel"> | null | undefined;
  jobSectors?: Array<"agriculture" | "btp_et_construction" | "commerce_et_distribution" | "banque_assurance_et_finance" | "industrie_et_environnement" | "immobilier" | "services_publics_et_administrations" | "medecine_et_sante" | "services" | "telecom_internet_et_medias" | "transport_et_logistique" | "restaurant_hotellerie_et_tourisme" | "textile_mode_et_luxe" | "sport" | "service_a_la_personne" | "automobile" | "autre"> | null | undefined;
  lodgingTypes?: Array<"appartement" | "bateau" | "bungalow" | "cabane" | "caravane" | "chalet" | "chambre" | "chateau" | "emplacement_de_camping" | "ferme" | "gite" | "grange_amenagee" | "maison" | "maison_bulle" | "mobil_home" | "moulin" | "roulotte" | "studio" | "tente" | "van" | "villa" | "yourte" | "autre"> | null | undefined;
  capacityMin?: number | null | undefined;
  capacityMax?: number | null | undefined;
  petsAllowed?: boolean | null | undefined;
  conditions?: Condition[] | null | undefined;
  brands?: string[] | null | undefined;
  models?: string[] | null | undefined;
  sellerType?: "pro" | "private" | null | undefined;
  sellerId?: string | null | undefined;
  departments?: string[] | null | undefined;
  zipcodes?: string[] | null | undefined;
  sellerRatingMin?: number | null | undefined;
  sellerReviewsMin?: number | null | undefined;
  delivery?: true | null | undefined;
  near?: string | null | undefined;
  radiusKm?: number | null | undefined;
};

export type LinkCriteria = {
  categories?: string[] | undefined;
  words?: string[][] | undefined;
  excludeTitleWords?: string[][] | undefined;
  priceMinCents?: number | undefined;
  priceMaxCents?: number | undefined;
  delivery?: true | undefined;
  surfaceMin?: number | undefined;
  surfaceMax?: number | undefined;
  energyRatings?: Array<"a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis"> | undefined;
  roomsMin?: number | undefined;
  roomsMax?: number | undefined;
  bedroomsMin?: number | undefined;
  bedroomsMax?: number | undefined;
  propertyTypes?: Array<"maison" | "appartement" | "terrain" | "parking" | "autre"> | undefined;
  furnished?: boolean | undefined;
  yearMin?: number | undefined;
  yearMax?: number | undefined;
  mileageMin?: number | undefined;
  mileageMax?: number | undefined;
  fuels?: Array<"essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "hydrogene" | "autre"> | undefined;
  storages?: Array<"8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go" | "plus_de_512go"> | undefined;
  productTypes?: string[] | undefined;
  gearboxes?: Array<"manuelle" | "automatique"> | undefined;
  audiences?: Array<"femme" | "homme" | "enfant" | "maternite" | "fille" | "garcon" | "mixte" | "autre"> | undefined;
  sizes?: Array<"xxxs" | "xxs" | "xs" | "s" | "m" | "l" | "xl" | "xxl" | "xxxl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl" | "taille_unique" | "premature" | "naissance" | "1_mois" | "3_mois" | "6_mois" | "9_mois" | "12_mois" | "18_mois" | "24_mois" | "36_mois" | "3_ans" | "4_ans" | "5_ans" | "6_ans" | "7_ans" | "8_ans" | "9_ans" | "10_ans" | "11_ans" | "12_ans" | "13_ans" | "14_ans" | "15_ans" | "16_ans" | "18_ans"> | undefined;
  shoeSizes?: Array<"16" | "16.5" | "17" | "17.5" | "18" | "18.5" | "19" | "19.5" | "20" | "20.5" | "21" | "21.5" | "22" | "22.5" | "23" | "23.5" | "24" | "24.5" | "25" | "25.5" | "26" | "26.5" | "27" | "27.5" | "28" | "28.5" | "29" | "29.5" | "30" | "30.5" | "31" | "31.5" | "32" | "32.5" | "33" | "33.5" | "34" | "34.5" | "35" | "35.5" | "36" | "36.5" | "37" | "37.5" | "38" | "38.5" | "39" | "39.5" | "40" | "40.5" | "41" | "41.5" | "42" | "42.5" | "43" | "43.5" | "44" | "44.5" | "45" | "45.5" | "46" | "46.5" | "47" | "47.5" | "48" | "48.5" | "49" | "49.5" | "50"> | undefined;
  bikeSizes?: Array<"xs" | "s" | "m" | "l" | "xl"> | undefined;
  saleTypes?: Array<"ancien" | "neuf" | "viager"> | undefined;
  landSurfaceMin?: number | undefined;
  landSurfaceMax?: number | undefined;
  floorMin?: number | undefined;
  floorMax?: number | undefined;
  elevator?: boolean | undefined;
  vehicleTypes?: Array<"berline" | "break" | "citadine" | "4x4" | "monospace" | "coupe" | "cabriolet" | "voituresociete" | "moto" | "scooter" | "cyclomoteur" | "quad" | "caravane" | "camping_car_integre" | "camping_car_semi_integre" | "camping_car_alcove" | "fourgon" | "autre"> | undefined;
  horsePowerMin?: number | undefined;
  horsePowerMax?: number | undefined;
  seatsMin?: number | undefined;
  seatsMax?: number | undefined;
  doorsMin?: number | undefined;
  doorsMax?: number | undefined;
  licences?: Array<"a" | "a1" | "a2" | "am" | "al" | "sans_permis"> | undefined;
  engineSizeMin?: number | undefined;
  engineSizeMax?: number | undefined;
  colors?: Array<"noir" | "blanc" | "gris" | "argent" | "bleu" | "marine" | "rouge" | "bordeaux" | "vert" | "kaki" | "jaune" | "orange" | "marron" | "beige" | "creme" | "ivoire" | "rose" | "violet" | "lavande" | "or" | "or_rose" | "multicolore" | "imprime" | "bois" | "transparent" | "autre"> | undefined;
  materials?: Array<"acier" | "bois" | "bois_massif" | "bronze" | "ceramique" | "chene" | "cuir" | "fer" | "formica" | "laque" | "marbre" | "metal" | "pierre" | "pin" | "plastique" | "rotin_et_osier" | "tissu" | "velours" | "verre" | "acrylique" | "aluminium" | "ardoise" | "argenterie" | "bambou" | "caoutchouc" | "carton" | "coton" | "cristal" | "cuivre" | "email" | "faience" | "fer_forge" | "fonte" | "gres" | "inox" | "papier" | "polyester" | "porcelaine" | "pvc" | "resine" | "silicone" | "terre_cuite" | "tole_emaillee" | "zinc" | "chanvre" | "coton_biologique" | "eponge" | "fausse_fourrure" | "fibres_naturelles" | "flanelle" | "gaze_de_coton" | "jersey" | "laine" | "lin" | "metis" | "microfibre" | "percale_de_coton" | "polyester_polyester_coton" | "pvc_et_synthetique" | "satin_de_coton" | "toile_ciree" | "viscose" | "argent" | "diamant" | "dore" | "or_blanc" | "or_jaune" | "or_jaune_et_blanc" | "or_rose" | "perles" | "plaque_or" | "titan" | "carton_papier" | "gonflable" | "matiere_recyclee" | "tissu_textile" | "autre"> | undefined;
  roomTypes?: Array<"bureau" | "chambre" | "cuisine" | "cuisine_et_salle_a_manger" | "entree" | "salle_a_manger" | "salle_de_bains" | "salon" | "autre"> | undefined;
  toyAges?: Array<"de_0_a_3_ans" | "de_4_a_6_ans" | "de_7_a_12_ans" | "12_ans_et_plus"> | undefined;
  genres?: Array<"art_et_culture" | "bande_dessinee_et_manga" | "cuisine" | "developpement_personnel" | "essai_et_societe" | "guide_de_voyage" | "livre_ancien" | "livre_pour_enfant_et_adolescent" | "manuel_scolaire" | "policier" | "revue_et_magazine" | "roman_litterature" | "science_fiction" | "vie_pratique_et_loisirs" | "albums_country" | "bo_musiques_de_films_comedies_musicales" | "compilations_dance" | "electro" | "hard_rock_metal" | "jazz_blues" | "k_pop" | "musique_classique" | "musique_enfants" | "musiques_de_jeux_video" | "musiques_du_monde" | "pop_rock_inde" | "r_b_soul_funk" | "rap" | "reggae_ragga_roots" | "variete_francaise" | "variete_internationale" | "action_policier_aventure" | "angoisse_horreur" | "animation_japonaise" | "cinema_asiatique" | "comedie" | "documentaire_sport" | "drame_emotions" | "enfant" | "fantastique_science_fiction" | "films_musicaux" | "grands_classiques" | "humour_theatre" | "series_tv" | "autre"> | undefined;
  formats?: Array<"collection_specifique" | "grand_format" | "illustre" | "poche" | "relie" | "blu_ray_audio" | "cassette_audio" | "cd" | "coffrets_et_integrales" | "dvd_et_blu_ray_musicaux" | "vinyles" | "blu_ray" | "cassettes_video" | "dvd" | "autre"> | undefined;
  languages?: Array<"allemand" | "anglais" | "arabe" | "autre_multilingue" | "chinois" | "espagnol" | "francais" | "italien" | "japonais" | "portugais" | "russe"> | undefined;
  computerUses?: Array<"bureautique" | "gaming" | "polyvalent"> | undefined;
  contractTypes?: Array<"cdd" | "cdi" | "interim" | "independant_franchise" | "apprentissage_alternance" | "stage" | "benevolat"> | undefined;
  workingTimes?: Array<"temps_plein" | "temps_partiel" | "temps_plein_ou_temps_partiel"> | undefined;
  jobSectors?: Array<"agriculture" | "btp_et_construction" | "commerce_et_distribution" | "banque_assurance_et_finance" | "industrie_et_environnement" | "immobilier" | "services_publics_et_administrations" | "medecine_et_sante" | "services" | "telecom_internet_et_medias" | "transport_et_logistique" | "restaurant_hotellerie_et_tourisme" | "textile_mode_et_luxe" | "sport" | "service_a_la_personne" | "automobile" | "autre"> | undefined;
  lodgingTypes?: Array<"appartement" | "bateau" | "bungalow" | "cabane" | "caravane" | "chalet" | "chambre" | "chateau" | "emplacement_de_camping" | "ferme" | "gite" | "grange_amenagee" | "maison" | "maison_bulle" | "mobil_home" | "moulin" | "roulotte" | "studio" | "tente" | "van" | "villa" | "yourte" | "autre"> | undefined;
  capacityMin?: number | undefined;
  capacityMax?: number | undefined;
  petsAllowed?: boolean | undefined;
  conditions?: Condition[] | undefined;
  brands?: string[] | undefined;
  models?: string[] | undefined;
  sellerType?: "pro" | "private" | undefined;
  departments?: string[] | undefined;
  near?: string | undefined;
  radiusKm?: number | undefined;
};

export type MonitorChanges = {
  categories?: string[] | null | undefined;
  words?: string[][] | null | undefined;
  excludeTitleWords?: string[][] | null | undefined;
  priceMinCents?: number | null | undefined;
  priceMaxCents?: number | null | undefined;
  surfaceMin?: number | null | undefined;
  surfaceMax?: number | null | undefined;
  energyRatings?: Array<"a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis"> | null | undefined;
  roomsMin?: number | null | undefined;
  roomsMax?: number | null | undefined;
  bedroomsMin?: number | null | undefined;
  bedroomsMax?: number | null | undefined;
  propertyTypes?: Array<"maison" | "appartement" | "terrain" | "parking" | "autre"> | null | undefined;
  furnished?: boolean | null | undefined;
  yearMin?: number | null | undefined;
  yearMax?: number | null | undefined;
  mileageMin?: number | null | undefined;
  mileageMax?: number | null | undefined;
  fuels?: Array<"essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "hydrogene" | "autre"> | null | undefined;
  storages?: Array<"8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go" | "plus_de_512go"> | null | undefined;
  productTypes?: string[] | null | undefined;
  gearboxes?: Array<"manuelle" | "automatique"> | null | undefined;
  audiences?: Array<"femme" | "homme" | "enfant" | "maternite" | "fille" | "garcon" | "mixte" | "autre"> | null | undefined;
  sizes?: Array<"xxxs" | "xxs" | "xs" | "s" | "m" | "l" | "xl" | "xxl" | "xxxl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl" | "taille_unique" | "premature" | "naissance" | "1_mois" | "3_mois" | "6_mois" | "9_mois" | "12_mois" | "18_mois" | "24_mois" | "36_mois" | "3_ans" | "4_ans" | "5_ans" | "6_ans" | "7_ans" | "8_ans" | "9_ans" | "10_ans" | "11_ans" | "12_ans" | "13_ans" | "14_ans" | "15_ans" | "16_ans" | "18_ans"> | null | undefined;
  shoeSizes?: Array<"16" | "16.5" | "17" | "17.5" | "18" | "18.5" | "19" | "19.5" | "20" | "20.5" | "21" | "21.5" | "22" | "22.5" | "23" | "23.5" | "24" | "24.5" | "25" | "25.5" | "26" | "26.5" | "27" | "27.5" | "28" | "28.5" | "29" | "29.5" | "30" | "30.5" | "31" | "31.5" | "32" | "32.5" | "33" | "33.5" | "34" | "34.5" | "35" | "35.5" | "36" | "36.5" | "37" | "37.5" | "38" | "38.5" | "39" | "39.5" | "40" | "40.5" | "41" | "41.5" | "42" | "42.5" | "43" | "43.5" | "44" | "44.5" | "45" | "45.5" | "46" | "46.5" | "47" | "47.5" | "48" | "48.5" | "49" | "49.5" | "50"> | null | undefined;
  bikeSizes?: Array<"xs" | "s" | "m" | "l" | "xl"> | null | undefined;
  saleTypes?: Array<"ancien" | "neuf" | "viager"> | null | undefined;
  landSurfaceMin?: number | null | undefined;
  landSurfaceMax?: number | null | undefined;
  floorMin?: number | null | undefined;
  floorMax?: number | null | undefined;
  elevator?: boolean | null | undefined;
  vehicleTypes?: Array<"berline" | "break" | "citadine" | "4x4" | "monospace" | "coupe" | "cabriolet" | "voituresociete" | "moto" | "scooter" | "cyclomoteur" | "quad" | "caravane" | "camping_car_integre" | "camping_car_semi_integre" | "camping_car_alcove" | "fourgon" | "autre"> | null | undefined;
  horsePowerMin?: number | null | undefined;
  horsePowerMax?: number | null | undefined;
  seatsMin?: number | null | undefined;
  seatsMax?: number | null | undefined;
  doorsMin?: number | null | undefined;
  doorsMax?: number | null | undefined;
  licences?: Array<"a" | "a1" | "a2" | "am" | "al" | "sans_permis"> | null | undefined;
  engineSizeMin?: number | null | undefined;
  engineSizeMax?: number | null | undefined;
  colors?: Array<"noir" | "blanc" | "gris" | "argent" | "bleu" | "marine" | "rouge" | "bordeaux" | "vert" | "kaki" | "jaune" | "orange" | "marron" | "beige" | "creme" | "ivoire" | "rose" | "violet" | "lavande" | "or" | "or_rose" | "multicolore" | "imprime" | "bois" | "transparent" | "autre"> | null | undefined;
  materials?: Array<"acier" | "bois" | "bois_massif" | "bronze" | "ceramique" | "chene" | "cuir" | "fer" | "formica" | "laque" | "marbre" | "metal" | "pierre" | "pin" | "plastique" | "rotin_et_osier" | "tissu" | "velours" | "verre" | "acrylique" | "aluminium" | "ardoise" | "argenterie" | "bambou" | "caoutchouc" | "carton" | "coton" | "cristal" | "cuivre" | "email" | "faience" | "fer_forge" | "fonte" | "gres" | "inox" | "papier" | "polyester" | "porcelaine" | "pvc" | "resine" | "silicone" | "terre_cuite" | "tole_emaillee" | "zinc" | "chanvre" | "coton_biologique" | "eponge" | "fausse_fourrure" | "fibres_naturelles" | "flanelle" | "gaze_de_coton" | "jersey" | "laine" | "lin" | "metis" | "microfibre" | "percale_de_coton" | "polyester_polyester_coton" | "pvc_et_synthetique" | "satin_de_coton" | "toile_ciree" | "viscose" | "argent" | "diamant" | "dore" | "or_blanc" | "or_jaune" | "or_jaune_et_blanc" | "or_rose" | "perles" | "plaque_or" | "titan" | "carton_papier" | "gonflable" | "matiere_recyclee" | "tissu_textile" | "autre"> | null | undefined;
  roomTypes?: Array<"bureau" | "chambre" | "cuisine" | "cuisine_et_salle_a_manger" | "entree" | "salle_a_manger" | "salle_de_bains" | "salon" | "autre"> | null | undefined;
  toyAges?: Array<"de_0_a_3_ans" | "de_4_a_6_ans" | "de_7_a_12_ans" | "12_ans_et_plus"> | null | undefined;
  genres?: Array<"art_et_culture" | "bande_dessinee_et_manga" | "cuisine" | "developpement_personnel" | "essai_et_societe" | "guide_de_voyage" | "livre_ancien" | "livre_pour_enfant_et_adolescent" | "manuel_scolaire" | "policier" | "revue_et_magazine" | "roman_litterature" | "science_fiction" | "vie_pratique_et_loisirs" | "albums_country" | "bo_musiques_de_films_comedies_musicales" | "compilations_dance" | "electro" | "hard_rock_metal" | "jazz_blues" | "k_pop" | "musique_classique" | "musique_enfants" | "musiques_de_jeux_video" | "musiques_du_monde" | "pop_rock_inde" | "r_b_soul_funk" | "rap" | "reggae_ragga_roots" | "variete_francaise" | "variete_internationale" | "action_policier_aventure" | "angoisse_horreur" | "animation_japonaise" | "cinema_asiatique" | "comedie" | "documentaire_sport" | "drame_emotions" | "enfant" | "fantastique_science_fiction" | "films_musicaux" | "grands_classiques" | "humour_theatre" | "series_tv" | "autre"> | null | undefined;
  formats?: Array<"collection_specifique" | "grand_format" | "illustre" | "poche" | "relie" | "blu_ray_audio" | "cassette_audio" | "cd" | "coffrets_et_integrales" | "dvd_et_blu_ray_musicaux" | "vinyles" | "blu_ray" | "cassettes_video" | "dvd" | "autre"> | null | undefined;
  languages?: Array<"allemand" | "anglais" | "arabe" | "autre_multilingue" | "chinois" | "espagnol" | "francais" | "italien" | "japonais" | "portugais" | "russe"> | null | undefined;
  computerUses?: Array<"bureautique" | "gaming" | "polyvalent"> | null | undefined;
  contractTypes?: Array<"cdd" | "cdi" | "interim" | "independant_franchise" | "apprentissage_alternance" | "stage" | "benevolat"> | null | undefined;
  workingTimes?: Array<"temps_plein" | "temps_partiel" | "temps_plein_ou_temps_partiel"> | null | undefined;
  jobSectors?: Array<"agriculture" | "btp_et_construction" | "commerce_et_distribution" | "banque_assurance_et_finance" | "industrie_et_environnement" | "immobilier" | "services_publics_et_administrations" | "medecine_et_sante" | "services" | "telecom_internet_et_medias" | "transport_et_logistique" | "restaurant_hotellerie_et_tourisme" | "textile_mode_et_luxe" | "sport" | "service_a_la_personne" | "automobile" | "autre"> | null | undefined;
  lodgingTypes?: Array<"appartement" | "bateau" | "bungalow" | "cabane" | "caravane" | "chalet" | "chambre" | "chateau" | "emplacement_de_camping" | "ferme" | "gite" | "grange_amenagee" | "maison" | "maison_bulle" | "mobil_home" | "moulin" | "roulotte" | "studio" | "tente" | "van" | "villa" | "yourte" | "autre"> | null | undefined;
  capacityMin?: number | null | undefined;
  capacityMax?: number | null | undefined;
  petsAllowed?: boolean | null | undefined;
  conditions?: Condition[] | null | undefined;
  brands?: string[] | null | undefined;
  models?: string[] | null | undefined;
  sellerType?: "pro" | "private" | null | undefined;
  departments?: string[] | null | undefined;
  zipcodes?: string[] | null | undefined;
  sellerRatingMin?: number | null | undefined;
  sellerReviewsMin?: number | null | undefined;
  delivery?: true | null | undefined;
  near?: string | null | undefined;
  radiusKm?: number | null | undefined;
};

export type Monitor = {
  id: string;
  source: "leboncoin";
  name: string | null;
  status: "active" | "paused" | "frozen" | "capped";
  criteria: MonitorCriteria;
  createdAt: string;
};

export type CreditMovement = {
  id: string;
  kind: "grant" | "debit" | "expire" | "adjust";
  operation: string;
  credits: number;
  balanceAfter: number;
  occurredAt: string;
};

export type Webhook = {
  id: string;
  format: "json" | "discord" | "slack" | "telegram";
  url: string;
  name: string | null;
  status: "active" | "needs_attention" | "stopped";
  monitorIds: string[] | null;
  createdAt: string;
};

export type ListedWebhook = Webhook & {
  lastEvent: LastDelivery;
  lastTest: LastDelivery;
};

export type WebhookDelivery = {
  id: string;
  eventId: string | null;
  state: "waiting" | "retrying" | "delivered" | "failed";
  statusCode: number | null;
  attempts: number;
  createdAt: string;
  at: string | null;
};

export type LastDelivery = {
  id: string;
  state: "waiting" | "retrying" | "delivered" | "failed";
  statusCode: number | null;
  at: string | null;
} | null;

export type IgnoredSeller = {
  id: string;
  ignoredAt: string;
  listing: {
    title: string | null;
    url: string;
  } | null;
};

export type Event = {
  id: string;
  type: "listing.matched";
  monitorId: string;
  monitorName: string | null;
  matchedAt: string;
  matchedWords: string[];
  priceCentsAtMatch: number;
  listing: Listing | null;
};

export type GetMeReply = {
  account: {
    id: string;
    status: "active" | "suspended";
    createdAt: string;
  };
  key: {
    prefix: string;
    scopes: Array<"read" | "write">;
  };
  credits: {
    remaining: number;
    hourlyCost: number;
  };
  offer: {
    code: string;
    label: string | null;
  };
  monitors: {
    used: number;
    max: number;
    active: number;
    paused: number;
    frozen: number;
  };
};

export type ListCreditMovementsParams = {
  cursor?: string | undefined;
  limit?: number | undefined;
};

export type ListCreditMovementsReply = {
  movements: CreditMovement[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ListCategoriesReply = {
  categories: Category[];
};

export type SearchListingsParams = {
  categories?: string[] | undefined;
  sellerId?: string | undefined;
  q?: string | undefined;
  words?: string[] | undefined;
  titleWords?: string[] | undefined;
  excludeTitleWords?: string[] | undefined;
  priceMinCents?: number | undefined;
  priceMaxCents?: number | undefined;
  conditions?: Condition[] | undefined;
  brands?: string[] | undefined;
  models?: string[] | undefined;
  sellerType?: "pro" | "private" | undefined;
  departments?: string[] | undefined;
  zipcodes?: string[] | undefined;
  near?: string | undefined;
  radiusKm?: number | undefined;
  sellerRatingMin?: number | undefined;
  sellerReviewsMin?: number | undefined;
  delivery?: true | undefined;
  surfaceMin?: number | undefined;
  surfaceMax?: number | undefined;
  energyRatings?: Array<"a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis"> | undefined;
  roomsMin?: number | undefined;
  roomsMax?: number | undefined;
  bedroomsMin?: number | undefined;
  bedroomsMax?: number | undefined;
  propertyTypes?: Array<"maison" | "appartement" | "terrain" | "parking" | "autre"> | undefined;
  furnished?: boolean | undefined;
  yearMin?: number | undefined;
  yearMax?: number | undefined;
  mileageMin?: number | undefined;
  mileageMax?: number | undefined;
  fuels?: Array<"essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "hydrogene" | "autre"> | undefined;
  storages?: Array<"8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go" | "plus_de_512go"> | undefined;
  productTypes?: string[] | undefined;
  gearboxes?: Array<"manuelle" | "automatique"> | undefined;
  audiences?: Array<"femme" | "homme" | "enfant" | "maternite" | "fille" | "garcon" | "mixte" | "autre"> | undefined;
  sizes?: Array<"xxxs" | "xxs" | "xs" | "s" | "m" | "l" | "xl" | "xxl" | "xxxl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl" | "taille_unique" | "premature" | "naissance" | "1_mois" | "3_mois" | "6_mois" | "9_mois" | "12_mois" | "18_mois" | "24_mois" | "36_mois" | "3_ans" | "4_ans" | "5_ans" | "6_ans" | "7_ans" | "8_ans" | "9_ans" | "10_ans" | "11_ans" | "12_ans" | "13_ans" | "14_ans" | "15_ans" | "16_ans" | "18_ans"> | undefined;
  shoeSizes?: Array<"16" | "16.5" | "17" | "17.5" | "18" | "18.5" | "19" | "19.5" | "20" | "20.5" | "21" | "21.5" | "22" | "22.5" | "23" | "23.5" | "24" | "24.5" | "25" | "25.5" | "26" | "26.5" | "27" | "27.5" | "28" | "28.5" | "29" | "29.5" | "30" | "30.5" | "31" | "31.5" | "32" | "32.5" | "33" | "33.5" | "34" | "34.5" | "35" | "35.5" | "36" | "36.5" | "37" | "37.5" | "38" | "38.5" | "39" | "39.5" | "40" | "40.5" | "41" | "41.5" | "42" | "42.5" | "43" | "43.5" | "44" | "44.5" | "45" | "45.5" | "46" | "46.5" | "47" | "47.5" | "48" | "48.5" | "49" | "49.5" | "50"> | undefined;
  bikeSizes?: Array<"xs" | "s" | "m" | "l" | "xl"> | undefined;
  saleTypes?: Array<"ancien" | "neuf" | "viager"> | undefined;
  landSurfaceMin?: number | undefined;
  landSurfaceMax?: number | undefined;
  floorMin?: number | undefined;
  floorMax?: number | undefined;
  elevator?: boolean | undefined;
  vehicleTypes?: Array<"berline" | "break" | "citadine" | "4x4" | "monospace" | "coupe" | "cabriolet" | "voituresociete" | "moto" | "scooter" | "cyclomoteur" | "quad" | "caravane" | "camping_car_integre" | "camping_car_semi_integre" | "camping_car_alcove" | "fourgon" | "autre"> | undefined;
  horsePowerMin?: number | undefined;
  horsePowerMax?: number | undefined;
  seatsMin?: number | undefined;
  seatsMax?: number | undefined;
  doorsMin?: number | undefined;
  doorsMax?: number | undefined;
  licences?: Array<"a" | "a1" | "a2" | "am" | "al" | "sans_permis"> | undefined;
  engineSizeMin?: number | undefined;
  engineSizeMax?: number | undefined;
  colors?: Array<"noir" | "blanc" | "gris" | "argent" | "bleu" | "marine" | "rouge" | "bordeaux" | "vert" | "kaki" | "jaune" | "orange" | "marron" | "beige" | "creme" | "ivoire" | "rose" | "violet" | "lavande" | "or" | "or_rose" | "multicolore" | "imprime" | "bois" | "transparent" | "autre"> | undefined;
  materials?: Array<"acier" | "bois" | "bois_massif" | "bronze" | "ceramique" | "chene" | "cuir" | "fer" | "formica" | "laque" | "marbre" | "metal" | "pierre" | "pin" | "plastique" | "rotin_et_osier" | "tissu" | "velours" | "verre" | "acrylique" | "aluminium" | "ardoise" | "argenterie" | "bambou" | "caoutchouc" | "carton" | "coton" | "cristal" | "cuivre" | "email" | "faience" | "fer_forge" | "fonte" | "gres" | "inox" | "papier" | "polyester" | "porcelaine" | "pvc" | "resine" | "silicone" | "terre_cuite" | "tole_emaillee" | "zinc" | "chanvre" | "coton_biologique" | "eponge" | "fausse_fourrure" | "fibres_naturelles" | "flanelle" | "gaze_de_coton" | "jersey" | "laine" | "lin" | "metis" | "microfibre" | "percale_de_coton" | "polyester_polyester_coton" | "pvc_et_synthetique" | "satin_de_coton" | "toile_ciree" | "viscose" | "argent" | "diamant" | "dore" | "or_blanc" | "or_jaune" | "or_jaune_et_blanc" | "or_rose" | "perles" | "plaque_or" | "titan" | "carton_papier" | "gonflable" | "matiere_recyclee" | "tissu_textile" | "autre"> | undefined;
  roomTypes?: Array<"bureau" | "chambre" | "cuisine" | "cuisine_et_salle_a_manger" | "entree" | "salle_a_manger" | "salle_de_bains" | "salon" | "autre"> | undefined;
  toyAges?: Array<"de_0_a_3_ans" | "de_4_a_6_ans" | "de_7_a_12_ans" | "12_ans_et_plus"> | undefined;
  genres?: Array<"art_et_culture" | "bande_dessinee_et_manga" | "cuisine" | "developpement_personnel" | "essai_et_societe" | "guide_de_voyage" | "livre_ancien" | "livre_pour_enfant_et_adolescent" | "manuel_scolaire" | "policier" | "revue_et_magazine" | "roman_litterature" | "science_fiction" | "vie_pratique_et_loisirs" | "albums_country" | "bo_musiques_de_films_comedies_musicales" | "compilations_dance" | "electro" | "hard_rock_metal" | "jazz_blues" | "k_pop" | "musique_classique" | "musique_enfants" | "musiques_de_jeux_video" | "musiques_du_monde" | "pop_rock_inde" | "r_b_soul_funk" | "rap" | "reggae_ragga_roots" | "variete_francaise" | "variete_internationale" | "action_policier_aventure" | "angoisse_horreur" | "animation_japonaise" | "cinema_asiatique" | "comedie" | "documentaire_sport" | "drame_emotions" | "enfant" | "fantastique_science_fiction" | "films_musicaux" | "grands_classiques" | "humour_theatre" | "series_tv" | "autre"> | undefined;
  formats?: Array<"collection_specifique" | "grand_format" | "illustre" | "poche" | "relie" | "blu_ray_audio" | "cassette_audio" | "cd" | "coffrets_et_integrales" | "dvd_et_blu_ray_musicaux" | "vinyles" | "blu_ray" | "cassettes_video" | "dvd" | "autre"> | undefined;
  languages?: Array<"allemand" | "anglais" | "arabe" | "autre_multilingue" | "chinois" | "espagnol" | "francais" | "italien" | "japonais" | "portugais" | "russe"> | undefined;
  computerUses?: Array<"bureautique" | "gaming" | "polyvalent"> | undefined;
  contractTypes?: Array<"cdd" | "cdi" | "interim" | "independant_franchise" | "apprentissage_alternance" | "stage" | "benevolat"> | undefined;
  workingTimes?: Array<"temps_plein" | "temps_partiel" | "temps_plein_ou_temps_partiel"> | undefined;
  jobSectors?: Array<"agriculture" | "btp_et_construction" | "commerce_et_distribution" | "banque_assurance_et_finance" | "industrie_et_environnement" | "immobilier" | "services_publics_et_administrations" | "medecine_et_sante" | "services" | "telecom_internet_et_medias" | "transport_et_logistique" | "restaurant_hotellerie_et_tourisme" | "textile_mode_et_luxe" | "sport" | "service_a_la_personne" | "automobile" | "autre"> | undefined;
  lodgingTypes?: Array<"appartement" | "bateau" | "bungalow" | "cabane" | "caravane" | "chalet" | "chambre" | "chateau" | "emplacement_de_camping" | "ferme" | "gite" | "grange_amenagee" | "maison" | "maison_bulle" | "mobil_home" | "moulin" | "roulotte" | "studio" | "tente" | "van" | "villa" | "yourte" | "autre"> | undefined;
  capacityMin?: number | undefined;
  capacityMax?: number | undefined;
  petsAllowed?: boolean | undefined;
  since?: string | undefined;
  preferWords?: string[] | undefined;
  limit?: number | undefined;
  cursor?: string | undefined;
};

export type SearchListingsReply = {
  listings: Listing[];
  nextCursor: string | null;
  hasMore: boolean;
  period: {
    from: string;
    to: string;
    widened: boolean;
  };
  unmatchedWords: string[][];
  unknownModels: UnknownModels;
  preferenceLimited: boolean;
};

export type GetSellerReply = {
  seller: Seller;
};

export type ResolveSellerBody = {
  url: string;
};

export type ResolveSellerReply = {
  seller: {
    id: string;
  };
};

export type ComparePricesParams = {
  categories: string[];
  q?: string | undefined;
  words?: string[] | undefined;
  titleWords?: string[] | undefined;
  excludeTitleWords?: string[] | undefined;
  priceMinCents?: number | undefined;
  priceMaxCents?: number | undefined;
  conditions?: Condition[] | undefined;
  brands?: string[] | undefined;
  models?: string[] | undefined;
  sellerType?: "pro" | "private" | undefined;
  departments?: string[] | undefined;
  zipcodes?: string[] | undefined;
  near?: string | undefined;
  radiusKm?: number | undefined;
  sellerRatingMin?: number | undefined;
  sellerReviewsMin?: number | undefined;
  delivery?: true | undefined;
  surfaceMin?: number | undefined;
  surfaceMax?: number | undefined;
  energyRatings?: Array<"a" | "b" | "c" | "d" | "e" | "f" | "g" | "vierge" | "non_soumis"> | undefined;
  roomsMin?: number | undefined;
  roomsMax?: number | undefined;
  bedroomsMin?: number | undefined;
  bedroomsMax?: number | undefined;
  propertyTypes?: Array<"maison" | "appartement" | "terrain" | "parking" | "autre"> | undefined;
  furnished?: boolean | undefined;
  yearMin?: number | undefined;
  yearMax?: number | undefined;
  mileageMin?: number | undefined;
  mileageMax?: number | undefined;
  fuels?: Array<"essence" | "diesel" | "hybride" | "hybride_rechargeable" | "electrique" | "gpl" | "gnv" | "hydrogene" | "autre"> | undefined;
  storages?: Array<"8go" | "16go" | "32go" | "64go" | "128go" | "256go" | "512go" | "plus_de_512go"> | undefined;
  productTypes?: string[] | undefined;
  gearboxes?: Array<"manuelle" | "automatique"> | undefined;
  audiences?: Array<"femme" | "homme" | "enfant" | "maternite" | "fille" | "garcon" | "mixte" | "autre"> | undefined;
  sizes?: Array<"xxxs" | "xxs" | "xs" | "s" | "m" | "l" | "xl" | "xxl" | "xxxl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl" | "taille_unique" | "premature" | "naissance" | "1_mois" | "3_mois" | "6_mois" | "9_mois" | "12_mois" | "18_mois" | "24_mois" | "36_mois" | "3_ans" | "4_ans" | "5_ans" | "6_ans" | "7_ans" | "8_ans" | "9_ans" | "10_ans" | "11_ans" | "12_ans" | "13_ans" | "14_ans" | "15_ans" | "16_ans" | "18_ans"> | undefined;
  shoeSizes?: Array<"16" | "16.5" | "17" | "17.5" | "18" | "18.5" | "19" | "19.5" | "20" | "20.5" | "21" | "21.5" | "22" | "22.5" | "23" | "23.5" | "24" | "24.5" | "25" | "25.5" | "26" | "26.5" | "27" | "27.5" | "28" | "28.5" | "29" | "29.5" | "30" | "30.5" | "31" | "31.5" | "32" | "32.5" | "33" | "33.5" | "34" | "34.5" | "35" | "35.5" | "36" | "36.5" | "37" | "37.5" | "38" | "38.5" | "39" | "39.5" | "40" | "40.5" | "41" | "41.5" | "42" | "42.5" | "43" | "43.5" | "44" | "44.5" | "45" | "45.5" | "46" | "46.5" | "47" | "47.5" | "48" | "48.5" | "49" | "49.5" | "50"> | undefined;
  bikeSizes?: Array<"xs" | "s" | "m" | "l" | "xl"> | undefined;
  saleTypes?: Array<"ancien" | "neuf" | "viager"> | undefined;
  landSurfaceMin?: number | undefined;
  landSurfaceMax?: number | undefined;
  floorMin?: number | undefined;
  floorMax?: number | undefined;
  elevator?: boolean | undefined;
  vehicleTypes?: Array<"berline" | "break" | "citadine" | "4x4" | "monospace" | "coupe" | "cabriolet" | "voituresociete" | "moto" | "scooter" | "cyclomoteur" | "quad" | "caravane" | "camping_car_integre" | "camping_car_semi_integre" | "camping_car_alcove" | "fourgon" | "autre"> | undefined;
  horsePowerMin?: number | undefined;
  horsePowerMax?: number | undefined;
  seatsMin?: number | undefined;
  seatsMax?: number | undefined;
  doorsMin?: number | undefined;
  doorsMax?: number | undefined;
  licences?: Array<"a" | "a1" | "a2" | "am" | "al" | "sans_permis"> | undefined;
  engineSizeMin?: number | undefined;
  engineSizeMax?: number | undefined;
  colors?: Array<"noir" | "blanc" | "gris" | "argent" | "bleu" | "marine" | "rouge" | "bordeaux" | "vert" | "kaki" | "jaune" | "orange" | "marron" | "beige" | "creme" | "ivoire" | "rose" | "violet" | "lavande" | "or" | "or_rose" | "multicolore" | "imprime" | "bois" | "transparent" | "autre"> | undefined;
  materials?: Array<"acier" | "bois" | "bois_massif" | "bronze" | "ceramique" | "chene" | "cuir" | "fer" | "formica" | "laque" | "marbre" | "metal" | "pierre" | "pin" | "plastique" | "rotin_et_osier" | "tissu" | "velours" | "verre" | "acrylique" | "aluminium" | "ardoise" | "argenterie" | "bambou" | "caoutchouc" | "carton" | "coton" | "cristal" | "cuivre" | "email" | "faience" | "fer_forge" | "fonte" | "gres" | "inox" | "papier" | "polyester" | "porcelaine" | "pvc" | "resine" | "silicone" | "terre_cuite" | "tole_emaillee" | "zinc" | "chanvre" | "coton_biologique" | "eponge" | "fausse_fourrure" | "fibres_naturelles" | "flanelle" | "gaze_de_coton" | "jersey" | "laine" | "lin" | "metis" | "microfibre" | "percale_de_coton" | "polyester_polyester_coton" | "pvc_et_synthetique" | "satin_de_coton" | "toile_ciree" | "viscose" | "argent" | "diamant" | "dore" | "or_blanc" | "or_jaune" | "or_jaune_et_blanc" | "or_rose" | "perles" | "plaque_or" | "titan" | "carton_papier" | "gonflable" | "matiere_recyclee" | "tissu_textile" | "autre"> | undefined;
  roomTypes?: Array<"bureau" | "chambre" | "cuisine" | "cuisine_et_salle_a_manger" | "entree" | "salle_a_manger" | "salle_de_bains" | "salon" | "autre"> | undefined;
  toyAges?: Array<"de_0_a_3_ans" | "de_4_a_6_ans" | "de_7_a_12_ans" | "12_ans_et_plus"> | undefined;
  genres?: Array<"art_et_culture" | "bande_dessinee_et_manga" | "cuisine" | "developpement_personnel" | "essai_et_societe" | "guide_de_voyage" | "livre_ancien" | "livre_pour_enfant_et_adolescent" | "manuel_scolaire" | "policier" | "revue_et_magazine" | "roman_litterature" | "science_fiction" | "vie_pratique_et_loisirs" | "albums_country" | "bo_musiques_de_films_comedies_musicales" | "compilations_dance" | "electro" | "hard_rock_metal" | "jazz_blues" | "k_pop" | "musique_classique" | "musique_enfants" | "musiques_de_jeux_video" | "musiques_du_monde" | "pop_rock_inde" | "r_b_soul_funk" | "rap" | "reggae_ragga_roots" | "variete_francaise" | "variete_internationale" | "action_policier_aventure" | "angoisse_horreur" | "animation_japonaise" | "cinema_asiatique" | "comedie" | "documentaire_sport" | "drame_emotions" | "enfant" | "fantastique_science_fiction" | "films_musicaux" | "grands_classiques" | "humour_theatre" | "series_tv" | "autre"> | undefined;
  formats?: Array<"collection_specifique" | "grand_format" | "illustre" | "poche" | "relie" | "blu_ray_audio" | "cassette_audio" | "cd" | "coffrets_et_integrales" | "dvd_et_blu_ray_musicaux" | "vinyles" | "blu_ray" | "cassettes_video" | "dvd" | "autre"> | undefined;
  languages?: Array<"allemand" | "anglais" | "arabe" | "autre_multilingue" | "chinois" | "espagnol" | "francais" | "italien" | "japonais" | "portugais" | "russe"> | undefined;
  computerUses?: Array<"bureautique" | "gaming" | "polyvalent"> | undefined;
  contractTypes?: Array<"cdd" | "cdi" | "interim" | "independant_franchise" | "apprentissage_alternance" | "stage" | "benevolat"> | undefined;
  workingTimes?: Array<"temps_plein" | "temps_partiel" | "temps_plein_ou_temps_partiel"> | undefined;
  jobSectors?: Array<"agriculture" | "btp_et_construction" | "commerce_et_distribution" | "banque_assurance_et_finance" | "industrie_et_environnement" | "immobilier" | "services_publics_et_administrations" | "medecine_et_sante" | "services" | "telecom_internet_et_medias" | "transport_et_logistique" | "restaurant_hotellerie_et_tourisme" | "textile_mode_et_luxe" | "sport" | "service_a_la_personne" | "automobile" | "autre"> | undefined;
  lodgingTypes?: Array<"appartement" | "bateau" | "bungalow" | "cabane" | "caravane" | "chalet" | "chambre" | "chateau" | "emplacement_de_camping" | "ferme" | "gite" | "grange_amenagee" | "maison" | "maison_bulle" | "mobil_home" | "moulin" | "roulotte" | "studio" | "tente" | "van" | "villa" | "yourte" | "autre"> | undefined;
  capacityMin?: number | undefined;
  capacityMax?: number | undefined;
  petsAllowed?: boolean | undefined;
  since?: string | undefined;
  groupBy?: "department" | "zipcode" | "week" | "word" | undefined;
  groupWord?: string | undefined;
};

export type ComparePricesReply = {
  comparison: PriceComparison;
};

export type GetListingReply = {
  listing: Listing;
};

export type GetListingBySourceReply = {
  listing: Listing;
};

export type ListMonitorsReply = {
  monitors: Monitor[];
};

export type CreateMonitorBody = {
  name?: string | null | undefined;
  criteria: MonitorCriteria;
};

export type CreateMonitorReply = {
  monitor: Monitor;
  unknownModels: UnknownModels;
  sameSellerMonitorIds: string[];
};

export type PreviewMonitorBody = {
  criteria: MonitorCriteria;
};

export type PreviewMonitorReply = {
  listings: Listing[];
  period: {
    from: string;
    to: string;
  };
  unknownModels: UnknownModels;
};

export type ReadSearchLinkBody = {
  url: string;
};

export type ReadSearchLinkReply = {
  criteria: LinkCriteria;
  notices: Array<{
    code: "CATEGORY_TO_CHOOSE" | "WORDS_TO_CHOOSE" | "WORD_OR_PRICE_NEEDED" | "PLACE_TO_CHOOSE" | "EXACT_PHRASE" | "EXCLUDED_IN_TITLE_ONLY" | "TEXT_SEARCHED_TOO" | "RADIUS_WIDENED" | "RADIUS_REDUCED" | "PLACES_MERGED" | "NEAREST_PLACE" | "NEIGHBOURS_NOT_KEPT" | "DELIVERY_NOT_KEPT" | "FILTERS_NOT_KEPT" | "VALUES_NOT_KEPT" | "UNKNOWN_FILTERS";
    message: string;
  }>;
  mustChoose: Array<"categories" | "words" | "place">;
};

export type GetMonitorReply = {
  monitor: Monitor;
};

export type UpdateMonitorBody = {
  name?: string | null | undefined;
  criteria?: MonitorChanges | undefined;
  paused?: boolean | undefined;
};

export type UpdateMonitorReply = {
  monitor: Monitor;
  unknownModels: UnknownModels;
};

export type ListMonitorEventsParams = {
  since?: string | undefined;
  cursor?: string | undefined;
  limit?: number | undefined;
};

export type ListMonitorEventsReply = {
  events: Event[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ListEventsParams = {
  monitorId?: string | undefined;
  since?: string | undefined;
  cursor?: string | undefined;
  limit?: number | undefined;
};

export type ListEventsReply = {
  events: Event[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type GetEventReply = {
  event: Event;
};

export type ListIgnoredSellersReply = {
  ignoredSellers: IgnoredSeller[];
};

export type IgnoreSellerBody = {
  eventId: string;
};

export type IgnoreSellerReply = {
  ignoredSeller: IgnoredSeller;
};

export type ListWebhooksReply = {
  webhooks: ListedWebhook[];
};

export type RegisterWebhookBody = {
  url: string;
  monitorIds?: string[] | null | undefined;
};

export type RegisterWebhookReply = {
  webhook: Webhook;
  secret?: string | null | undefined;
};

export type UpdateWebhookBody = {
  monitorIds: string[] | null;
};

export type UpdateWebhookReply = {
  webhook: Webhook;
};

export type TestWebhookReply = {
  delivery: {
    id: string;
  };
};

export type ListWebhookDeliveriesParams = {
  cursor?: string | undefined;
  limit?: number | undefined;
};

export type ListWebhookDeliveriesReply = {
  deliveries: WebhookDelivery[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ReplayWebhookDeliveryReply = {
  delivery: {
    id: string;
  };
};

export type RotateWebhookSecretReply = {
  webhook: Webhook;
  secret: string;
};
