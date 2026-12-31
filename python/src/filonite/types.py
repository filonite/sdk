from typing import Any, Literal, NotRequired, TypeAlias, TypedDict

UnknownModelsItem = TypedDict(
    "UnknownModelsItem",
    {
        "model": str,
        "closest": list[str],
    },
)

UnknownModels: TypeAlias = list[UnknownModelsItem]

PriceRange = TypedDict(
    "PriceRange",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
    },
)

PriceSummaryPricePerSquareMeter = TypedDict(
    "PriceSummaryPricePerSquareMeter",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
        "sampleSize": int,
    },
)

PriceSummary = TypedDict(
    "PriceSummary",
    {
        "status": Literal["ok", "insufficient_data"],
        "sampleSize": int,
        "price": PriceRange | None,
        "pricePerSquareMeter": PriceSummaryPricePerSquareMeter | None,
    },
)

PriceComparisonPricePerSquareMeter = TypedDict(
    "PriceComparisonPricePerSquareMeter",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
        "sampleSize": int,
    },
)

PriceComparisonPeriod = TypedDict(
    "PriceComparisonPeriod",
    {
        "requestedFrom": str,
        "from": str,
        "to": str,
        "coveredDays": int,
    },
)

PriceComparisonGroupsItemPricePerSquareMeter = TypedDict(
    "PriceComparisonGroupsItemPricePerSquareMeter",
    {
        "medianCents": int,
        "p25Cents": int | None,
        "p75Cents": int | None,
        "sampleSize": int,
    },
)

PriceComparisonGroupsItem = TypedDict(
    "PriceComparisonGroupsItem",
    {
        "status": Literal["ok", "insufficient_data"],
        "sampleSize": int,
        "price": PriceRange | None,
        "pricePerSquareMeter": PriceComparisonGroupsItemPricePerSquareMeter | None,
        "key": str,
    },
)

PriceComparison = TypedDict(
    "PriceComparison",
    {
        "status": Literal["ok", "insufficient_data"],
        "sampleSize": int,
        "price": PriceRange | None,
        "pricePerSquareMeter": PriceComparisonPricePerSquareMeter | None,
        "spread": Literal["narrow", "medium", "wide"] | None,
        "refineWith": list[str],
        "unknownModels": UnknownModels,
        "basis": Literal["asking_price"],
        "period": PriceComparisonPeriod,
        "limitReached": bool,
        "groups": list[PriceComparisonGroupsItem],
    },
)

Condition: TypeAlias = Literal["neuf", "comme_neuf", "reconditionne", "tres_bon_etat", "bon_etat", "satisfaisant", "pour_pieces"]

Category = TypedDict(
    "Category",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "label": str,
        "externalId": str,
        "dailyVolume": int | None,
        "criteria": list[str],
    },
)

ListingAttributes = TypedDict(
    "ListingAttributes",
    {
        "brand": NotRequired[str],
        "model": NotRequired[str],
        "color": NotRequired[str],
        "storage": NotRequired[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go", "plus_de_512go"]],
        "productType": NotRequired[str],
        "year": NotRequired[float],
        "mileage": NotRequired[float],
        "fuel": NotRequired[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "hydrogene", "autre"]],
        "gearbox": NotRequired[Literal["manuelle", "automatique"]],
        "vehicleType": NotRequired[str],
        "licence": NotRequired[Literal["a", "a1", "a2", "al", "am", "sans_permis"]],
        "doors": NotRequired[float],
        "seats": NotRequired[float],
        "horsePower": NotRequired[float],
        "engineSize": NotRequired[float],
        "critAir": NotRequired[str],
        "propertyType": NotRequired[Literal["maison", "appartement", "terrain", "parking", "autre"]],
        "surface": NotRequired[float],
        "landSurface": NotRequired[float],
        "rooms": NotRequired[float],
        "bedrooms": NotRequired[float],
        "bathrooms": NotRequired[float],
        "parkingSpaces": NotRequired[float],
        "floor": NotRequired[float],
        "buildingYear": NotRequired[float],
        "energyRating": NotRequired[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]],
        "heating": NotRequired[Literal["electrique", "gaz", "fioul", "solaire", "autre"]],
        "furnished": NotRequired[bool],
        "elevator": NotRequired[bool],
        "saleType": NotRequired[Literal["ancien", "neuf", "viager"]],
        "audience": NotRequired[str],
        "size": NotRequired[str],
        "shoeSize": NotRequired[str],
        "bikeSize": NotRequired[Literal["xs", "s", "m", "l", "xl"]],
        "material": NotRequired[str],
        "roomType": NotRequired[str],
        "toyAge": NotRequired[Literal["de_0_a_3_ans", "de_4_a_6_ans", "de_7_a_12_ans", "12_ans_et_plus"]],
        "genre": NotRequired[str],
        "format": NotRequired[str],
        "language": NotRequired[str],
        "computerUse": NotRequired[Literal["bureautique", "gaming", "polyvalent"]],
        "contractType": NotRequired[str],
        "workingTime": NotRequired[str],
        "jobSector": NotRequired[str],
        "lodgingType": NotRequired[str],
        "capacity": NotRequired[float],
        "petsAllowed": NotRequired[bool],
        "chargesIncluded": NotRequired[bool],
    },
)

ListingSellerRating = TypedDict(
    "ListingSellerRating",
    {
        "score": float | None,
        "count": int | None,
    },
)

ListingApproximatePosition = TypedDict(
    "ListingApproximatePosition",
    {
        "lat": float,
        "lng": float,
    },
)

ListingDelivery = TypedDict(
    "ListingDelivery",
    {
        "carriers": list[str],
        "modalities": list[str],
    },
)

Listing = TypedDict(
    "Listing",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "externalId": str,
        "url": str,
        "category": str,
        "title": str | None,
        "description": str | None,
        "priceCents": int,
        "condition": str | None,
        "attributes": ListingAttributes,
        "imageUrls": list[str],
        "sellerType": Literal["pro", "private"] | None,
        "sellerId": str | None,
        "sellerRating": ListingSellerRating | None,
        "department": str | None,
        "city": str | None,
        "zipcode": str | None,
        "approximatePosition": ListingApproximatePosition | None,
        "distanceKm": int | None,
        "delivery": ListingDelivery,
        "publishedAt": str | None,
        "firstSeenAt": str,
        "lastSeenAt": str,
    },
)

SellerRating = TypedDict(
    "SellerRating",
    {
        "score": float,
        "count": int | None,
        "observedAt": str,
    },
)

SellerObservedListings = TypedDict(
    "SellerObservedListings",
    {
        "last30Days": int,
        "last60Days": int,
        "limitReached": bool,
        "since": str,
    },
)

Seller = TypedDict(
    "Seller",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "type": Literal["pro", "private"],
        "name": str | None,
        "profileUrl": str,
        "siren": str | None,
        "rating": SellerRating | None,
        "observedListings": SellerObservedListings,
        "observedAt": str,
    },
)

MonitorCriteria = TypedDict(
    "MonitorCriteria",
    {
        "categories": NotRequired[list[str] | None],
        "words": NotRequired[list[list[str]]],
        "excludeTitleWords": NotRequired[list[list[str]]],
        "priceMinCents": NotRequired[int | None],
        "priceMaxCents": NotRequired[int | None],
        "surfaceMin": NotRequired[float | None],
        "surfaceMax": NotRequired[float | None],
        "energyRatings": NotRequired[list[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]] | None],
        "roomsMin": NotRequired[int | None],
        "roomsMax": NotRequired[int | None],
        "bedroomsMin": NotRequired[int | None],
        "bedroomsMax": NotRequired[int | None],
        "propertyTypes": NotRequired[list[Literal["maison", "appartement", "terrain", "parking", "autre"]] | None],
        "furnished": NotRequired[bool | None],
        "yearMin": NotRequired[int | None],
        "yearMax": NotRequired[int | None],
        "mileageMin": NotRequired[int | None],
        "mileageMax": NotRequired[int | None],
        "fuels": NotRequired[list[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "hydrogene", "autre"]] | None],
        "storages": NotRequired[list[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go", "plus_de_512go"]] | None],
        "productTypes": NotRequired[list[str] | None],
        "gearboxes": NotRequired[list[Literal["manuelle", "automatique"]] | None],
        "audiences": NotRequired[list[Literal["femme", "homme", "enfant", "maternite", "fille", "garcon", "mixte", "autre"]] | None],
        "sizes": NotRequired[list[Literal["xxxs", "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl", "4xl", "5xl", "6xl", "7xl", "8xl", "taille_unique", "premature", "naissance", "1_mois", "3_mois", "6_mois", "9_mois", "12_mois", "18_mois", "24_mois", "36_mois", "3_ans", "4_ans", "5_ans", "6_ans", "7_ans", "8_ans", "9_ans", "10_ans", "11_ans", "12_ans", "13_ans", "14_ans", "15_ans", "16_ans", "18_ans"]] | None],
        "shoeSizes": NotRequired[list[Literal["16", "16.5", "17", "17.5", "18", "18.5", "19", "19.5", "20", "20.5", "21", "21.5", "22", "22.5", "23", "23.5", "24", "24.5", "25", "25.5", "26", "26.5", "27", "27.5", "28", "28.5", "29", "29.5", "30", "30.5", "31", "31.5", "32", "32.5", "33", "33.5", "34", "34.5", "35", "35.5", "36", "36.5", "37", "37.5", "38", "38.5", "39", "39.5", "40", "40.5", "41", "41.5", "42", "42.5", "43", "43.5", "44", "44.5", "45", "45.5", "46", "46.5", "47", "47.5", "48", "48.5", "49", "49.5", "50"]] | None],
        "bikeSizes": NotRequired[list[Literal["xs", "s", "m", "l", "xl"]] | None],
        "saleTypes": NotRequired[list[Literal["ancien", "neuf", "viager"]] | None],
        "landSurfaceMin": NotRequired[float | None],
        "landSurfaceMax": NotRequired[float | None],
        "floorMin": NotRequired[int | None],
        "floorMax": NotRequired[int | None],
        "elevator": NotRequired[bool | None],
        "vehicleTypes": NotRequired[list[Literal["berline", "break", "citadine", "4x4", "monospace", "coupe", "cabriolet", "voituresociete", "moto", "scooter", "cyclomoteur", "quad", "caravane", "camping_car_integre", "camping_car_semi_integre", "camping_car_alcove", "fourgon", "autre"]] | None],
        "horsePowerMin": NotRequired[int | None],
        "horsePowerMax": NotRequired[int | None],
        "seatsMin": NotRequired[int | None],
        "seatsMax": NotRequired[int | None],
        "doorsMin": NotRequired[int | None],
        "doorsMax": NotRequired[int | None],
        "licences": NotRequired[list[Literal["a", "a1", "a2", "am", "al", "sans_permis"]] | None],
        "engineSizeMin": NotRequired[int | None],
        "engineSizeMax": NotRequired[int | None],
        "colors": NotRequired[list[Literal["noir", "blanc", "gris", "argent", "bleu", "marine", "rouge", "bordeaux", "vert", "kaki", "jaune", "orange", "marron", "beige", "creme", "ivoire", "rose", "violet", "lavande", "or", "or_rose", "multicolore", "imprime", "bois", "transparent", "autre"]] | None],
        "materials": NotRequired[list[Literal["acier", "bois", "bois_massif", "bronze", "ceramique", "chene", "cuir", "fer", "formica", "laque", "marbre", "metal", "pierre", "pin", "plastique", "rotin_et_osier", "tissu", "velours", "verre", "acrylique", "aluminium", "ardoise", "argenterie", "bambou", "caoutchouc", "carton", "coton", "cristal", "cuivre", "email", "faience", "fer_forge", "fonte", "gres", "inox", "papier", "polyester", "porcelaine", "pvc", "resine", "silicone", "terre_cuite", "tole_emaillee", "zinc", "chanvre", "coton_biologique", "eponge", "fausse_fourrure", "fibres_naturelles", "flanelle", "gaze_de_coton", "jersey", "laine", "lin", "metis", "microfibre", "percale_de_coton", "polyester_polyester_coton", "pvc_et_synthetique", "satin_de_coton", "toile_ciree", "viscose", "argent", "diamant", "dore", "or_blanc", "or_jaune", "or_jaune_et_blanc", "or_rose", "perles", "plaque_or", "titan", "carton_papier", "gonflable", "matiere_recyclee", "tissu_textile", "autre"]] | None],
        "roomTypes": NotRequired[list[Literal["bureau", "chambre", "cuisine", "cuisine_et_salle_a_manger", "entree", "salle_a_manger", "salle_de_bains", "salon", "autre"]] | None],
        "toyAges": NotRequired[list[Literal["de_0_a_3_ans", "de_4_a_6_ans", "de_7_a_12_ans", "12_ans_et_plus"]] | None],
        "genres": NotRequired[list[Literal["art_et_culture", "bande_dessinee_et_manga", "cuisine", "developpement_personnel", "essai_et_societe", "guide_de_voyage", "livre_ancien", "livre_pour_enfant_et_adolescent", "manuel_scolaire", "policier", "revue_et_magazine", "roman_litterature", "science_fiction", "vie_pratique_et_loisirs", "albums_country", "bo_musiques_de_films_comedies_musicales", "compilations_dance", "electro", "hard_rock_metal", "jazz_blues", "k_pop", "musique_classique", "musique_enfants", "musiques_de_jeux_video", "musiques_du_monde", "pop_rock_inde", "r_b_soul_funk", "rap", "reggae_ragga_roots", "variete_francaise", "variete_internationale", "action_policier_aventure", "angoisse_horreur", "animation_japonaise", "cinema_asiatique", "comedie", "documentaire_sport", "drame_emotions", "enfant", "fantastique_science_fiction", "films_musicaux", "grands_classiques", "humour_theatre", "series_tv", "autre"]] | None],
        "formats": NotRequired[list[Literal["collection_specifique", "grand_format", "illustre", "poche", "relie", "blu_ray_audio", "cassette_audio", "cd", "coffrets_et_integrales", "dvd_et_blu_ray_musicaux", "vinyles", "blu_ray", "cassettes_video", "dvd", "autre"]] | None],
        "languages": NotRequired[list[Literal["allemand", "anglais", "arabe", "autre_multilingue", "chinois", "espagnol", "francais", "italien", "japonais", "portugais", "russe"]] | None],
        "computerUses": NotRequired[list[Literal["bureautique", "gaming", "polyvalent"]] | None],
        "contractTypes": NotRequired[list[Literal["cdd", "cdi", "interim", "independant_franchise", "apprentissage_alternance", "stage", "benevolat"]] | None],
        "workingTimes": NotRequired[list[Literal["temps_plein", "temps_partiel", "temps_plein_ou_temps_partiel"]] | None],
        "jobSectors": NotRequired[list[Literal["agriculture", "btp_et_construction", "commerce_et_distribution", "banque_assurance_et_finance", "industrie_et_environnement", "immobilier", "services_publics_et_administrations", "medecine_et_sante", "services", "telecom_internet_et_medias", "transport_et_logistique", "restaurant_hotellerie_et_tourisme", "textile_mode_et_luxe", "sport", "service_a_la_personne", "automobile", "autre"]] | None],
        "lodgingTypes": NotRequired[list[Literal["appartement", "bateau", "bungalow", "cabane", "caravane", "chalet", "chambre", "chateau", "emplacement_de_camping", "ferme", "gite", "grange_amenagee", "maison", "maison_bulle", "mobil_home", "moulin", "roulotte", "studio", "tente", "van", "villa", "yourte", "autre"]] | None],
        "capacityMin": NotRequired[int | None],
        "capacityMax": NotRequired[int | None],
        "petsAllowed": NotRequired[bool | None],
        "conditions": NotRequired[list[Condition] | None],
        "brands": NotRequired[list[str] | None],
        "models": NotRequired[list[str] | None],
        "sellerType": NotRequired[Literal["pro", "private"] | None],
        "sellerId": NotRequired[str | None],
        "departments": NotRequired[list[str] | None],
        "zipcodes": NotRequired[list[str] | None],
        "sellerRatingMin": NotRequired[float | None],
        "sellerReviewsMin": NotRequired[int | None],
        "delivery": NotRequired[Literal[True] | None],
        "near": NotRequired[str | None],
        "radiusKm": NotRequired[int | None],
    },
)

LinkCriteria = TypedDict(
    "LinkCriteria",
    {
        "categories": NotRequired[list[str]],
        "words": NotRequired[list[list[str]]],
        "excludeTitleWords": NotRequired[list[list[str]]],
        "priceMinCents": NotRequired[int],
        "priceMaxCents": NotRequired[int],
        "delivery": NotRequired[Literal[True]],
        "surfaceMin": NotRequired[float],
        "surfaceMax": NotRequired[float],
        "energyRatings": NotRequired[list[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]]],
        "roomsMin": NotRequired[int],
        "roomsMax": NotRequired[int],
        "bedroomsMin": NotRequired[int],
        "bedroomsMax": NotRequired[int],
        "propertyTypes": NotRequired[list[Literal["maison", "appartement", "terrain", "parking", "autre"]]],
        "furnished": NotRequired[bool],
        "yearMin": NotRequired[int],
        "yearMax": NotRequired[int],
        "mileageMin": NotRequired[int],
        "mileageMax": NotRequired[int],
        "fuels": NotRequired[list[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "hydrogene", "autre"]]],
        "storages": NotRequired[list[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go", "plus_de_512go"]]],
        "productTypes": NotRequired[list[str]],
        "gearboxes": NotRequired[list[Literal["manuelle", "automatique"]]],
        "audiences": NotRequired[list[Literal["femme", "homme", "enfant", "maternite", "fille", "garcon", "mixte", "autre"]]],
        "sizes": NotRequired[list[Literal["xxxs", "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl", "4xl", "5xl", "6xl", "7xl", "8xl", "taille_unique", "premature", "naissance", "1_mois", "3_mois", "6_mois", "9_mois", "12_mois", "18_mois", "24_mois", "36_mois", "3_ans", "4_ans", "5_ans", "6_ans", "7_ans", "8_ans", "9_ans", "10_ans", "11_ans", "12_ans", "13_ans", "14_ans", "15_ans", "16_ans", "18_ans"]]],
        "shoeSizes": NotRequired[list[Literal["16", "16.5", "17", "17.5", "18", "18.5", "19", "19.5", "20", "20.5", "21", "21.5", "22", "22.5", "23", "23.5", "24", "24.5", "25", "25.5", "26", "26.5", "27", "27.5", "28", "28.5", "29", "29.5", "30", "30.5", "31", "31.5", "32", "32.5", "33", "33.5", "34", "34.5", "35", "35.5", "36", "36.5", "37", "37.5", "38", "38.5", "39", "39.5", "40", "40.5", "41", "41.5", "42", "42.5", "43", "43.5", "44", "44.5", "45", "45.5", "46", "46.5", "47", "47.5", "48", "48.5", "49", "49.5", "50"]]],
        "bikeSizes": NotRequired[list[Literal["xs", "s", "m", "l", "xl"]]],
        "saleTypes": NotRequired[list[Literal["ancien", "neuf", "viager"]]],
        "landSurfaceMin": NotRequired[float],
        "landSurfaceMax": NotRequired[float],
        "floorMin": NotRequired[int],
        "floorMax": NotRequired[int],
        "elevator": NotRequired[bool],
        "vehicleTypes": NotRequired[list[Literal["berline", "break", "citadine", "4x4", "monospace", "coupe", "cabriolet", "voituresociete", "moto", "scooter", "cyclomoteur", "quad", "caravane", "camping_car_integre", "camping_car_semi_integre", "camping_car_alcove", "fourgon", "autre"]]],
        "horsePowerMin": NotRequired[int],
        "horsePowerMax": NotRequired[int],
        "seatsMin": NotRequired[int],
        "seatsMax": NotRequired[int],
        "doorsMin": NotRequired[int],
        "doorsMax": NotRequired[int],
        "licences": NotRequired[list[Literal["a", "a1", "a2", "am", "al", "sans_permis"]]],
        "engineSizeMin": NotRequired[int],
        "engineSizeMax": NotRequired[int],
        "colors": NotRequired[list[Literal["noir", "blanc", "gris", "argent", "bleu", "marine", "rouge", "bordeaux", "vert", "kaki", "jaune", "orange", "marron", "beige", "creme", "ivoire", "rose", "violet", "lavande", "or", "or_rose", "multicolore", "imprime", "bois", "transparent", "autre"]]],
        "materials": NotRequired[list[Literal["acier", "bois", "bois_massif", "bronze", "ceramique", "chene", "cuir", "fer", "formica", "laque", "marbre", "metal", "pierre", "pin", "plastique", "rotin_et_osier", "tissu", "velours", "verre", "acrylique", "aluminium", "ardoise", "argenterie", "bambou", "caoutchouc", "carton", "coton", "cristal", "cuivre", "email", "faience", "fer_forge", "fonte", "gres", "inox", "papier", "polyester", "porcelaine", "pvc", "resine", "silicone", "terre_cuite", "tole_emaillee", "zinc", "chanvre", "coton_biologique", "eponge", "fausse_fourrure", "fibres_naturelles", "flanelle", "gaze_de_coton", "jersey", "laine", "lin", "metis", "microfibre", "percale_de_coton", "polyester_polyester_coton", "pvc_et_synthetique", "satin_de_coton", "toile_ciree", "viscose", "argent", "diamant", "dore", "or_blanc", "or_jaune", "or_jaune_et_blanc", "or_rose", "perles", "plaque_or", "titan", "carton_papier", "gonflable", "matiere_recyclee", "tissu_textile", "autre"]]],
        "roomTypes": NotRequired[list[Literal["bureau", "chambre", "cuisine", "cuisine_et_salle_a_manger", "entree", "salle_a_manger", "salle_de_bains", "salon", "autre"]]],
        "toyAges": NotRequired[list[Literal["de_0_a_3_ans", "de_4_a_6_ans", "de_7_a_12_ans", "12_ans_et_plus"]]],
        "genres": NotRequired[list[Literal["art_et_culture", "bande_dessinee_et_manga", "cuisine", "developpement_personnel", "essai_et_societe", "guide_de_voyage", "livre_ancien", "livre_pour_enfant_et_adolescent", "manuel_scolaire", "policier", "revue_et_magazine", "roman_litterature", "science_fiction", "vie_pratique_et_loisirs", "albums_country", "bo_musiques_de_films_comedies_musicales", "compilations_dance", "electro", "hard_rock_metal", "jazz_blues", "k_pop", "musique_classique", "musique_enfants", "musiques_de_jeux_video", "musiques_du_monde", "pop_rock_inde", "r_b_soul_funk", "rap", "reggae_ragga_roots", "variete_francaise", "variete_internationale", "action_policier_aventure", "angoisse_horreur", "animation_japonaise", "cinema_asiatique", "comedie", "documentaire_sport", "drame_emotions", "enfant", "fantastique_science_fiction", "films_musicaux", "grands_classiques", "humour_theatre", "series_tv", "autre"]]],
        "formats": NotRequired[list[Literal["collection_specifique", "grand_format", "illustre", "poche", "relie", "blu_ray_audio", "cassette_audio", "cd", "coffrets_et_integrales", "dvd_et_blu_ray_musicaux", "vinyles", "blu_ray", "cassettes_video", "dvd", "autre"]]],
        "languages": NotRequired[list[Literal["allemand", "anglais", "arabe", "autre_multilingue", "chinois", "espagnol", "francais", "italien", "japonais", "portugais", "russe"]]],
        "computerUses": NotRequired[list[Literal["bureautique", "gaming", "polyvalent"]]],
        "contractTypes": NotRequired[list[Literal["cdd", "cdi", "interim", "independant_franchise", "apprentissage_alternance", "stage", "benevolat"]]],
        "workingTimes": NotRequired[list[Literal["temps_plein", "temps_partiel", "temps_plein_ou_temps_partiel"]]],
        "jobSectors": NotRequired[list[Literal["agriculture", "btp_et_construction", "commerce_et_distribution", "banque_assurance_et_finance", "industrie_et_environnement", "immobilier", "services_publics_et_administrations", "medecine_et_sante", "services", "telecom_internet_et_medias", "transport_et_logistique", "restaurant_hotellerie_et_tourisme", "textile_mode_et_luxe", "sport", "service_a_la_personne", "automobile", "autre"]]],
        "lodgingTypes": NotRequired[list[Literal["appartement", "bateau", "bungalow", "cabane", "caravane", "chalet", "chambre", "chateau", "emplacement_de_camping", "ferme", "gite", "grange_amenagee", "maison", "maison_bulle", "mobil_home", "moulin", "roulotte", "studio", "tente", "van", "villa", "yourte", "autre"]]],
        "capacityMin": NotRequired[int],
        "capacityMax": NotRequired[int],
        "petsAllowed": NotRequired[bool],
        "conditions": NotRequired[list[Condition]],
        "brands": NotRequired[list[str]],
        "models": NotRequired[list[str]],
        "sellerType": NotRequired[Literal["pro", "private"]],
        "departments": NotRequired[list[str]],
        "near": NotRequired[str],
        "radiusKm": NotRequired[int],
    },
)

MonitorChanges = TypedDict(
    "MonitorChanges",
    {
        "categories": NotRequired[list[str] | None],
        "words": NotRequired[list[list[str]] | None],
        "excludeTitleWords": NotRequired[list[list[str]] | None],
        "priceMinCents": NotRequired[int | None],
        "priceMaxCents": NotRequired[int | None],
        "surfaceMin": NotRequired[float | None],
        "surfaceMax": NotRequired[float | None],
        "energyRatings": NotRequired[list[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]] | None],
        "roomsMin": NotRequired[int | None],
        "roomsMax": NotRequired[int | None],
        "bedroomsMin": NotRequired[int | None],
        "bedroomsMax": NotRequired[int | None],
        "propertyTypes": NotRequired[list[Literal["maison", "appartement", "terrain", "parking", "autre"]] | None],
        "furnished": NotRequired[bool | None],
        "yearMin": NotRequired[int | None],
        "yearMax": NotRequired[int | None],
        "mileageMin": NotRequired[int | None],
        "mileageMax": NotRequired[int | None],
        "fuels": NotRequired[list[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "hydrogene", "autre"]] | None],
        "storages": NotRequired[list[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go", "plus_de_512go"]] | None],
        "productTypes": NotRequired[list[str] | None],
        "gearboxes": NotRequired[list[Literal["manuelle", "automatique"]] | None],
        "audiences": NotRequired[list[Literal["femme", "homme", "enfant", "maternite", "fille", "garcon", "mixte", "autre"]] | None],
        "sizes": NotRequired[list[Literal["xxxs", "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl", "4xl", "5xl", "6xl", "7xl", "8xl", "taille_unique", "premature", "naissance", "1_mois", "3_mois", "6_mois", "9_mois", "12_mois", "18_mois", "24_mois", "36_mois", "3_ans", "4_ans", "5_ans", "6_ans", "7_ans", "8_ans", "9_ans", "10_ans", "11_ans", "12_ans", "13_ans", "14_ans", "15_ans", "16_ans", "18_ans"]] | None],
        "shoeSizes": NotRequired[list[Literal["16", "16.5", "17", "17.5", "18", "18.5", "19", "19.5", "20", "20.5", "21", "21.5", "22", "22.5", "23", "23.5", "24", "24.5", "25", "25.5", "26", "26.5", "27", "27.5", "28", "28.5", "29", "29.5", "30", "30.5", "31", "31.5", "32", "32.5", "33", "33.5", "34", "34.5", "35", "35.5", "36", "36.5", "37", "37.5", "38", "38.5", "39", "39.5", "40", "40.5", "41", "41.5", "42", "42.5", "43", "43.5", "44", "44.5", "45", "45.5", "46", "46.5", "47", "47.5", "48", "48.5", "49", "49.5", "50"]] | None],
        "bikeSizes": NotRequired[list[Literal["xs", "s", "m", "l", "xl"]] | None],
        "saleTypes": NotRequired[list[Literal["ancien", "neuf", "viager"]] | None],
        "landSurfaceMin": NotRequired[float | None],
        "landSurfaceMax": NotRequired[float | None],
        "floorMin": NotRequired[int | None],
        "floorMax": NotRequired[int | None],
        "elevator": NotRequired[bool | None],
        "vehicleTypes": NotRequired[list[Literal["berline", "break", "citadine", "4x4", "monospace", "coupe", "cabriolet", "voituresociete", "moto", "scooter", "cyclomoteur", "quad", "caravane", "camping_car_integre", "camping_car_semi_integre", "camping_car_alcove", "fourgon", "autre"]] | None],
        "horsePowerMin": NotRequired[int | None],
        "horsePowerMax": NotRequired[int | None],
        "seatsMin": NotRequired[int | None],
        "seatsMax": NotRequired[int | None],
        "doorsMin": NotRequired[int | None],
        "doorsMax": NotRequired[int | None],
        "licences": NotRequired[list[Literal["a", "a1", "a2", "am", "al", "sans_permis"]] | None],
        "engineSizeMin": NotRequired[int | None],
        "engineSizeMax": NotRequired[int | None],
        "colors": NotRequired[list[Literal["noir", "blanc", "gris", "argent", "bleu", "marine", "rouge", "bordeaux", "vert", "kaki", "jaune", "orange", "marron", "beige", "creme", "ivoire", "rose", "violet", "lavande", "or", "or_rose", "multicolore", "imprime", "bois", "transparent", "autre"]] | None],
        "materials": NotRequired[list[Literal["acier", "bois", "bois_massif", "bronze", "ceramique", "chene", "cuir", "fer", "formica", "laque", "marbre", "metal", "pierre", "pin", "plastique", "rotin_et_osier", "tissu", "velours", "verre", "acrylique", "aluminium", "ardoise", "argenterie", "bambou", "caoutchouc", "carton", "coton", "cristal", "cuivre", "email", "faience", "fer_forge", "fonte", "gres", "inox", "papier", "polyester", "porcelaine", "pvc", "resine", "silicone", "terre_cuite", "tole_emaillee", "zinc", "chanvre", "coton_biologique", "eponge", "fausse_fourrure", "fibres_naturelles", "flanelle", "gaze_de_coton", "jersey", "laine", "lin", "metis", "microfibre", "percale_de_coton", "polyester_polyester_coton", "pvc_et_synthetique", "satin_de_coton", "toile_ciree", "viscose", "argent", "diamant", "dore", "or_blanc", "or_jaune", "or_jaune_et_blanc", "or_rose", "perles", "plaque_or", "titan", "carton_papier", "gonflable", "matiere_recyclee", "tissu_textile", "autre"]] | None],
        "roomTypes": NotRequired[list[Literal["bureau", "chambre", "cuisine", "cuisine_et_salle_a_manger", "entree", "salle_a_manger", "salle_de_bains", "salon", "autre"]] | None],
        "toyAges": NotRequired[list[Literal["de_0_a_3_ans", "de_4_a_6_ans", "de_7_a_12_ans", "12_ans_et_plus"]] | None],
        "genres": NotRequired[list[Literal["art_et_culture", "bande_dessinee_et_manga", "cuisine", "developpement_personnel", "essai_et_societe", "guide_de_voyage", "livre_ancien", "livre_pour_enfant_et_adolescent", "manuel_scolaire", "policier", "revue_et_magazine", "roman_litterature", "science_fiction", "vie_pratique_et_loisirs", "albums_country", "bo_musiques_de_films_comedies_musicales", "compilations_dance", "electro", "hard_rock_metal", "jazz_blues", "k_pop", "musique_classique", "musique_enfants", "musiques_de_jeux_video", "musiques_du_monde", "pop_rock_inde", "r_b_soul_funk", "rap", "reggae_ragga_roots", "variete_francaise", "variete_internationale", "action_policier_aventure", "angoisse_horreur", "animation_japonaise", "cinema_asiatique", "comedie", "documentaire_sport", "drame_emotions", "enfant", "fantastique_science_fiction", "films_musicaux", "grands_classiques", "humour_theatre", "series_tv", "autre"]] | None],
        "formats": NotRequired[list[Literal["collection_specifique", "grand_format", "illustre", "poche", "relie", "blu_ray_audio", "cassette_audio", "cd", "coffrets_et_integrales", "dvd_et_blu_ray_musicaux", "vinyles", "blu_ray", "cassettes_video", "dvd", "autre"]] | None],
        "languages": NotRequired[list[Literal["allemand", "anglais", "arabe", "autre_multilingue", "chinois", "espagnol", "francais", "italien", "japonais", "portugais", "russe"]] | None],
        "computerUses": NotRequired[list[Literal["bureautique", "gaming", "polyvalent"]] | None],
        "contractTypes": NotRequired[list[Literal["cdd", "cdi", "interim", "independant_franchise", "apprentissage_alternance", "stage", "benevolat"]] | None],
        "workingTimes": NotRequired[list[Literal["temps_plein", "temps_partiel", "temps_plein_ou_temps_partiel"]] | None],
        "jobSectors": NotRequired[list[Literal["agriculture", "btp_et_construction", "commerce_et_distribution", "banque_assurance_et_finance", "industrie_et_environnement", "immobilier", "services_publics_et_administrations", "medecine_et_sante", "services", "telecom_internet_et_medias", "transport_et_logistique", "restaurant_hotellerie_et_tourisme", "textile_mode_et_luxe", "sport", "service_a_la_personne", "automobile", "autre"]] | None],
        "lodgingTypes": NotRequired[list[Literal["appartement", "bateau", "bungalow", "cabane", "caravane", "chalet", "chambre", "chateau", "emplacement_de_camping", "ferme", "gite", "grange_amenagee", "maison", "maison_bulle", "mobil_home", "moulin", "roulotte", "studio", "tente", "van", "villa", "yourte", "autre"]] | None],
        "capacityMin": NotRequired[int | None],
        "capacityMax": NotRequired[int | None],
        "petsAllowed": NotRequired[bool | None],
        "conditions": NotRequired[list[Condition] | None],
        "brands": NotRequired[list[str] | None],
        "models": NotRequired[list[str] | None],
        "sellerType": NotRequired[Literal["pro", "private"] | None],
        "departments": NotRequired[list[str] | None],
        "zipcodes": NotRequired[list[str] | None],
        "sellerRatingMin": NotRequired[float | None],
        "sellerReviewsMin": NotRequired[int | None],
        "delivery": NotRequired[Literal[True] | None],
        "near": NotRequired[str | None],
        "radiusKm": NotRequired[int | None],
    },
)

Monitor = TypedDict(
    "Monitor",
    {
        "id": str,
        "source": Literal["leboncoin"],
        "name": str | None,
        "status": Literal["active", "paused", "frozen", "capped"],
        "criteria": MonitorCriteria,
        "createdAt": str,
    },
)

CreditMovement = TypedDict(
    "CreditMovement",
    {
        "id": str,
        "kind": Literal["grant", "debit", "expire", "adjust"],
        "operation": str,
        "credits": int,
        "balanceAfter": int,
        "occurredAt": str,
    },
)

Webhook = TypedDict(
    "Webhook",
    {
        "id": str,
        "format": Literal["json", "discord", "slack", "telegram"],
        "url": str,
        "name": str | None,
        "status": Literal["active", "needs_attention", "stopped"],
        "monitorIds": list[str] | None,
        "createdAt": str,
    },
)

LastDeliveryFields = TypedDict(
    "LastDeliveryFields",
    {
        "id": str,
        "state": Literal["waiting", "retrying", "delivered", "failed"],
        "statusCode": int | None,
        "at": str | None,
    },
)

LastDelivery: TypeAlias = LastDeliveryFields | None

ListedWebhook = TypedDict(
    "ListedWebhook",
    {
        "id": str,
        "format": Literal["json", "discord", "slack", "telegram"],
        "url": str,
        "name": str | None,
        "status": Literal["active", "needs_attention", "stopped"],
        "monitorIds": list[str] | None,
        "createdAt": str,
        "lastEvent": LastDelivery,
        "lastTest": LastDelivery,
    },
)

WebhookDelivery = TypedDict(
    "WebhookDelivery",
    {
        "id": str,
        "eventId": str | None,
        "state": Literal["waiting", "retrying", "delivered", "failed"],
        "statusCode": int | None,
        "attempts": int,
        "createdAt": str,
        "at": str | None,
    },
)

IgnoredSellerListing = TypedDict(
    "IgnoredSellerListing",
    {
        "title": str | None,
        "url": str,
    },
)

IgnoredSeller = TypedDict(
    "IgnoredSeller",
    {
        "id": str,
        "ignoredAt": str,
        "listing": IgnoredSellerListing | None,
    },
)

Event = TypedDict(
    "Event",
    {
        "id": str,
        "type": Literal["listing.matched"],
        "monitorId": str,
        "monitorName": str | None,
        "matchedAt": str,
        "matchedWords": list[str],
        "priceCentsAtMatch": int,
        "listing": Listing | None,
    },
)

GetMeReplyAccount = TypedDict(
    "GetMeReplyAccount",
    {
        "id": str,
        "status": Literal["active", "suspended"],
        "createdAt": str,
    },
)

GetMeReplyKey = TypedDict(
    "GetMeReplyKey",
    {
        "prefix": str,
        "scopes": list[Literal["read", "write"]],
    },
)

GetMeReplyCredits = TypedDict(
    "GetMeReplyCredits",
    {
        "remaining": int,
        "hourlyCost": int,
    },
)

GetMeReplyOffer = TypedDict(
    "GetMeReplyOffer",
    {
        "code": str,
        "label": str | None,
    },
)

GetMeReplyMonitors = TypedDict(
    "GetMeReplyMonitors",
    {
        "used": int,
        "max": int,
        "active": int,
        "paused": int,
        "frozen": int,
    },
)

GetMeReply = TypedDict(
    "GetMeReply",
    {
        "account": GetMeReplyAccount,
        "key": GetMeReplyKey,
        "credits": GetMeReplyCredits,
        "offer": GetMeReplyOffer,
        "monitors": GetMeReplyMonitors,
    },
)

ListCreditMovementsParams = TypedDict(
    "ListCreditMovementsParams",
    {
        "cursor": NotRequired[str],
        "limit": NotRequired[int],
    },
)

ListCreditMovementsReply = TypedDict(
    "ListCreditMovementsReply",
    {
        "movements": list[CreditMovement],
        "nextCursor": str | None,
        "hasMore": bool,
    },
)

ListCategoriesReply = TypedDict(
    "ListCategoriesReply",
    {
        "categories": list[Category],
    },
)

SearchListingsParams = TypedDict(
    "SearchListingsParams",
    {
        "categories": NotRequired[list[str]],
        "sellerId": NotRequired[str],
        "q": NotRequired[str],
        "words": NotRequired[list[str]],
        "titleWords": NotRequired[list[str]],
        "excludeTitleWords": NotRequired[list[str]],
        "priceMinCents": NotRequired[int],
        "priceMaxCents": NotRequired[int],
        "conditions": NotRequired[list[Condition]],
        "brands": NotRequired[list[str]],
        "models": NotRequired[list[str]],
        "sellerType": NotRequired[Literal["pro", "private"]],
        "departments": NotRequired[list[str]],
        "zipcodes": NotRequired[list[str]],
        "near": NotRequired[str],
        "radiusKm": NotRequired[int],
        "sellerRatingMin": NotRequired[float],
        "sellerReviewsMin": NotRequired[int],
        "delivery": NotRequired[Literal[True]],
        "surfaceMin": NotRequired[float],
        "surfaceMax": NotRequired[float],
        "energyRatings": NotRequired[list[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]]],
        "roomsMin": NotRequired[int],
        "roomsMax": NotRequired[int],
        "bedroomsMin": NotRequired[int],
        "bedroomsMax": NotRequired[int],
        "propertyTypes": NotRequired[list[Literal["maison", "appartement", "terrain", "parking", "autre"]]],
        "furnished": NotRequired[bool],
        "yearMin": NotRequired[int],
        "yearMax": NotRequired[int],
        "mileageMin": NotRequired[int],
        "mileageMax": NotRequired[int],
        "fuels": NotRequired[list[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "hydrogene", "autre"]]],
        "storages": NotRequired[list[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go", "plus_de_512go"]]],
        "productTypes": NotRequired[list[str]],
        "gearboxes": NotRequired[list[Literal["manuelle", "automatique"]]],
        "audiences": NotRequired[list[Literal["femme", "homme", "enfant", "maternite", "fille", "garcon", "mixte", "autre"]]],
        "sizes": NotRequired[list[Literal["xxxs", "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl", "4xl", "5xl", "6xl", "7xl", "8xl", "taille_unique", "premature", "naissance", "1_mois", "3_mois", "6_mois", "9_mois", "12_mois", "18_mois", "24_mois", "36_mois", "3_ans", "4_ans", "5_ans", "6_ans", "7_ans", "8_ans", "9_ans", "10_ans", "11_ans", "12_ans", "13_ans", "14_ans", "15_ans", "16_ans", "18_ans"]]],
        "shoeSizes": NotRequired[list[Literal["16", "16.5", "17", "17.5", "18", "18.5", "19", "19.5", "20", "20.5", "21", "21.5", "22", "22.5", "23", "23.5", "24", "24.5", "25", "25.5", "26", "26.5", "27", "27.5", "28", "28.5", "29", "29.5", "30", "30.5", "31", "31.5", "32", "32.5", "33", "33.5", "34", "34.5", "35", "35.5", "36", "36.5", "37", "37.5", "38", "38.5", "39", "39.5", "40", "40.5", "41", "41.5", "42", "42.5", "43", "43.5", "44", "44.5", "45", "45.5", "46", "46.5", "47", "47.5", "48", "48.5", "49", "49.5", "50"]]],
        "bikeSizes": NotRequired[list[Literal["xs", "s", "m", "l", "xl"]]],
        "saleTypes": NotRequired[list[Literal["ancien", "neuf", "viager"]]],
        "landSurfaceMin": NotRequired[float],
        "landSurfaceMax": NotRequired[float],
        "floorMin": NotRequired[int],
        "floorMax": NotRequired[int],
        "elevator": NotRequired[bool],
        "vehicleTypes": NotRequired[list[Literal["berline", "break", "citadine", "4x4", "monospace", "coupe", "cabriolet", "voituresociete", "moto", "scooter", "cyclomoteur", "quad", "caravane", "camping_car_integre", "camping_car_semi_integre", "camping_car_alcove", "fourgon", "autre"]]],
        "horsePowerMin": NotRequired[int],
        "horsePowerMax": NotRequired[int],
        "seatsMin": NotRequired[int],
        "seatsMax": NotRequired[int],
        "doorsMin": NotRequired[int],
        "doorsMax": NotRequired[int],
        "licences": NotRequired[list[Literal["a", "a1", "a2", "am", "al", "sans_permis"]]],
        "engineSizeMin": NotRequired[int],
        "engineSizeMax": NotRequired[int],
        "colors": NotRequired[list[Literal["noir", "blanc", "gris", "argent", "bleu", "marine", "rouge", "bordeaux", "vert", "kaki", "jaune", "orange", "marron", "beige", "creme", "ivoire", "rose", "violet", "lavande", "or", "or_rose", "multicolore", "imprime", "bois", "transparent", "autre"]]],
        "materials": NotRequired[list[Literal["acier", "bois", "bois_massif", "bronze", "ceramique", "chene", "cuir", "fer", "formica", "laque", "marbre", "metal", "pierre", "pin", "plastique", "rotin_et_osier", "tissu", "velours", "verre", "acrylique", "aluminium", "ardoise", "argenterie", "bambou", "caoutchouc", "carton", "coton", "cristal", "cuivre", "email", "faience", "fer_forge", "fonte", "gres", "inox", "papier", "polyester", "porcelaine", "pvc", "resine", "silicone", "terre_cuite", "tole_emaillee", "zinc", "chanvre", "coton_biologique", "eponge", "fausse_fourrure", "fibres_naturelles", "flanelle", "gaze_de_coton", "jersey", "laine", "lin", "metis", "microfibre", "percale_de_coton", "polyester_polyester_coton", "pvc_et_synthetique", "satin_de_coton", "toile_ciree", "viscose", "argent", "diamant", "dore", "or_blanc", "or_jaune", "or_jaune_et_blanc", "or_rose", "perles", "plaque_or", "titan", "carton_papier", "gonflable", "matiere_recyclee", "tissu_textile", "autre"]]],
        "roomTypes": NotRequired[list[Literal["bureau", "chambre", "cuisine", "cuisine_et_salle_a_manger", "entree", "salle_a_manger", "salle_de_bains", "salon", "autre"]]],
        "toyAges": NotRequired[list[Literal["de_0_a_3_ans", "de_4_a_6_ans", "de_7_a_12_ans", "12_ans_et_plus"]]],
        "genres": NotRequired[list[Literal["art_et_culture", "bande_dessinee_et_manga", "cuisine", "developpement_personnel", "essai_et_societe", "guide_de_voyage", "livre_ancien", "livre_pour_enfant_et_adolescent", "manuel_scolaire", "policier", "revue_et_magazine", "roman_litterature", "science_fiction", "vie_pratique_et_loisirs", "albums_country", "bo_musiques_de_films_comedies_musicales", "compilations_dance", "electro", "hard_rock_metal", "jazz_blues", "k_pop", "musique_classique", "musique_enfants", "musiques_de_jeux_video", "musiques_du_monde", "pop_rock_inde", "r_b_soul_funk", "rap", "reggae_ragga_roots", "variete_francaise", "variete_internationale", "action_policier_aventure", "angoisse_horreur", "animation_japonaise", "cinema_asiatique", "comedie", "documentaire_sport", "drame_emotions", "enfant", "fantastique_science_fiction", "films_musicaux", "grands_classiques", "humour_theatre", "series_tv", "autre"]]],
        "formats": NotRequired[list[Literal["collection_specifique", "grand_format", "illustre", "poche", "relie", "blu_ray_audio", "cassette_audio", "cd", "coffrets_et_integrales", "dvd_et_blu_ray_musicaux", "vinyles", "blu_ray", "cassettes_video", "dvd", "autre"]]],
        "languages": NotRequired[list[Literal["allemand", "anglais", "arabe", "autre_multilingue", "chinois", "espagnol", "francais", "italien", "japonais", "portugais", "russe"]]],
        "computerUses": NotRequired[list[Literal["bureautique", "gaming", "polyvalent"]]],
        "contractTypes": NotRequired[list[Literal["cdd", "cdi", "interim", "independant_franchise", "apprentissage_alternance", "stage", "benevolat"]]],
        "workingTimes": NotRequired[list[Literal["temps_plein", "temps_partiel", "temps_plein_ou_temps_partiel"]]],
        "jobSectors": NotRequired[list[Literal["agriculture", "btp_et_construction", "commerce_et_distribution", "banque_assurance_et_finance", "industrie_et_environnement", "immobilier", "services_publics_et_administrations", "medecine_et_sante", "services", "telecom_internet_et_medias", "transport_et_logistique", "restaurant_hotellerie_et_tourisme", "textile_mode_et_luxe", "sport", "service_a_la_personne", "automobile", "autre"]]],
        "lodgingTypes": NotRequired[list[Literal["appartement", "bateau", "bungalow", "cabane", "caravane", "chalet", "chambre", "chateau", "emplacement_de_camping", "ferme", "gite", "grange_amenagee", "maison", "maison_bulle", "mobil_home", "moulin", "roulotte", "studio", "tente", "van", "villa", "yourte", "autre"]]],
        "capacityMin": NotRequired[int],
        "capacityMax": NotRequired[int],
        "petsAllowed": NotRequired[bool],
        "since": NotRequired[str],
        "preferWords": NotRequired[list[str]],
        "limit": NotRequired[int],
        "cursor": NotRequired[str],
    },
)

SearchListingsReplyPeriod = TypedDict(
    "SearchListingsReplyPeriod",
    {
        "from": str,
        "to": str,
        "widened": bool,
    },
)

SearchListingsReply = TypedDict(
    "SearchListingsReply",
    {
        "listings": list[Listing],
        "nextCursor": str | None,
        "hasMore": bool,
        "period": SearchListingsReplyPeriod,
        "unmatchedWords": list[list[str]],
        "unknownModels": UnknownModels,
        "preferenceLimited": bool,
    },
)

GetSellerReply = TypedDict(
    "GetSellerReply",
    {
        "seller": Seller,
    },
)

ResolveSellerBody = TypedDict(
    "ResolveSellerBody",
    {
        "url": str,
    },
)

ResolveSellerReplySeller = TypedDict(
    "ResolveSellerReplySeller",
    {
        "id": str,
    },
)

ResolveSellerReply = TypedDict(
    "ResolveSellerReply",
    {
        "seller": ResolveSellerReplySeller,
    },
)

ComparePricesParams = TypedDict(
    "ComparePricesParams",
    {
        "categories": list[str],
        "q": NotRequired[str],
        "words": NotRequired[list[str]],
        "titleWords": NotRequired[list[str]],
        "excludeTitleWords": NotRequired[list[str]],
        "priceMinCents": NotRequired[int],
        "priceMaxCents": NotRequired[int],
        "conditions": NotRequired[list[Condition]],
        "brands": NotRequired[list[str]],
        "models": NotRequired[list[str]],
        "sellerType": NotRequired[Literal["pro", "private"]],
        "departments": NotRequired[list[str]],
        "zipcodes": NotRequired[list[str]],
        "near": NotRequired[str],
        "radiusKm": NotRequired[int],
        "sellerRatingMin": NotRequired[float],
        "sellerReviewsMin": NotRequired[int],
        "delivery": NotRequired[Literal[True]],
        "surfaceMin": NotRequired[float],
        "surfaceMax": NotRequired[float],
        "energyRatings": NotRequired[list[Literal["a", "b", "c", "d", "e", "f", "g", "vierge", "non_soumis"]]],
        "roomsMin": NotRequired[int],
        "roomsMax": NotRequired[int],
        "bedroomsMin": NotRequired[int],
        "bedroomsMax": NotRequired[int],
        "propertyTypes": NotRequired[list[Literal["maison", "appartement", "terrain", "parking", "autre"]]],
        "furnished": NotRequired[bool],
        "yearMin": NotRequired[int],
        "yearMax": NotRequired[int],
        "mileageMin": NotRequired[int],
        "mileageMax": NotRequired[int],
        "fuels": NotRequired[list[Literal["essence", "diesel", "hybride", "hybride_rechargeable", "electrique", "gpl", "gnv", "hydrogene", "autre"]]],
        "storages": NotRequired[list[Literal["8go", "16go", "32go", "64go", "128go", "256go", "512go", "plus_de_512go"]]],
        "productTypes": NotRequired[list[str]],
        "gearboxes": NotRequired[list[Literal["manuelle", "automatique"]]],
        "audiences": NotRequired[list[Literal["femme", "homme", "enfant", "maternite", "fille", "garcon", "mixte", "autre"]]],
        "sizes": NotRequired[list[Literal["xxxs", "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl", "4xl", "5xl", "6xl", "7xl", "8xl", "taille_unique", "premature", "naissance", "1_mois", "3_mois", "6_mois", "9_mois", "12_mois", "18_mois", "24_mois", "36_mois", "3_ans", "4_ans", "5_ans", "6_ans", "7_ans", "8_ans", "9_ans", "10_ans", "11_ans", "12_ans", "13_ans", "14_ans", "15_ans", "16_ans", "18_ans"]]],
        "shoeSizes": NotRequired[list[Literal["16", "16.5", "17", "17.5", "18", "18.5", "19", "19.5", "20", "20.5", "21", "21.5", "22", "22.5", "23", "23.5", "24", "24.5", "25", "25.5", "26", "26.5", "27", "27.5", "28", "28.5", "29", "29.5", "30", "30.5", "31", "31.5", "32", "32.5", "33", "33.5", "34", "34.5", "35", "35.5", "36", "36.5", "37", "37.5", "38", "38.5", "39", "39.5", "40", "40.5", "41", "41.5", "42", "42.5", "43", "43.5", "44", "44.5", "45", "45.5", "46", "46.5", "47", "47.5", "48", "48.5", "49", "49.5", "50"]]],
        "bikeSizes": NotRequired[list[Literal["xs", "s", "m", "l", "xl"]]],
        "saleTypes": NotRequired[list[Literal["ancien", "neuf", "viager"]]],
        "landSurfaceMin": NotRequired[float],
        "landSurfaceMax": NotRequired[float],
        "floorMin": NotRequired[int],
        "floorMax": NotRequired[int],
        "elevator": NotRequired[bool],
        "vehicleTypes": NotRequired[list[Literal["berline", "break", "citadine", "4x4", "monospace", "coupe", "cabriolet", "voituresociete", "moto", "scooter", "cyclomoteur", "quad", "caravane", "camping_car_integre", "camping_car_semi_integre", "camping_car_alcove", "fourgon", "autre"]]],
        "horsePowerMin": NotRequired[int],
        "horsePowerMax": NotRequired[int],
        "seatsMin": NotRequired[int],
        "seatsMax": NotRequired[int],
        "doorsMin": NotRequired[int],
        "doorsMax": NotRequired[int],
        "licences": NotRequired[list[Literal["a", "a1", "a2", "am", "al", "sans_permis"]]],
        "engineSizeMin": NotRequired[int],
        "engineSizeMax": NotRequired[int],
        "colors": NotRequired[list[Literal["noir", "blanc", "gris", "argent", "bleu", "marine", "rouge", "bordeaux", "vert", "kaki", "jaune", "orange", "marron", "beige", "creme", "ivoire", "rose", "violet", "lavande", "or", "or_rose", "multicolore", "imprime", "bois", "transparent", "autre"]]],
        "materials": NotRequired[list[Literal["acier", "bois", "bois_massif", "bronze", "ceramique", "chene", "cuir", "fer", "formica", "laque", "marbre", "metal", "pierre", "pin", "plastique", "rotin_et_osier", "tissu", "velours", "verre", "acrylique", "aluminium", "ardoise", "argenterie", "bambou", "caoutchouc", "carton", "coton", "cristal", "cuivre", "email", "faience", "fer_forge", "fonte", "gres", "inox", "papier", "polyester", "porcelaine", "pvc", "resine", "silicone", "terre_cuite", "tole_emaillee", "zinc", "chanvre", "coton_biologique", "eponge", "fausse_fourrure", "fibres_naturelles", "flanelle", "gaze_de_coton", "jersey", "laine", "lin", "metis", "microfibre", "percale_de_coton", "polyester_polyester_coton", "pvc_et_synthetique", "satin_de_coton", "toile_ciree", "viscose", "argent", "diamant", "dore", "or_blanc", "or_jaune", "or_jaune_et_blanc", "or_rose", "perles", "plaque_or", "titan", "carton_papier", "gonflable", "matiere_recyclee", "tissu_textile", "autre"]]],
        "roomTypes": NotRequired[list[Literal["bureau", "chambre", "cuisine", "cuisine_et_salle_a_manger", "entree", "salle_a_manger", "salle_de_bains", "salon", "autre"]]],
        "toyAges": NotRequired[list[Literal["de_0_a_3_ans", "de_4_a_6_ans", "de_7_a_12_ans", "12_ans_et_plus"]]],
        "genres": NotRequired[list[Literal["art_et_culture", "bande_dessinee_et_manga", "cuisine", "developpement_personnel", "essai_et_societe", "guide_de_voyage", "livre_ancien", "livre_pour_enfant_et_adolescent", "manuel_scolaire", "policier", "revue_et_magazine", "roman_litterature", "science_fiction", "vie_pratique_et_loisirs", "albums_country", "bo_musiques_de_films_comedies_musicales", "compilations_dance", "electro", "hard_rock_metal", "jazz_blues", "k_pop", "musique_classique", "musique_enfants", "musiques_de_jeux_video", "musiques_du_monde", "pop_rock_inde", "r_b_soul_funk", "rap", "reggae_ragga_roots", "variete_francaise", "variete_internationale", "action_policier_aventure", "angoisse_horreur", "animation_japonaise", "cinema_asiatique", "comedie", "documentaire_sport", "drame_emotions", "enfant", "fantastique_science_fiction", "films_musicaux", "grands_classiques", "humour_theatre", "series_tv", "autre"]]],
        "formats": NotRequired[list[Literal["collection_specifique", "grand_format", "illustre", "poche", "relie", "blu_ray_audio", "cassette_audio", "cd", "coffrets_et_integrales", "dvd_et_blu_ray_musicaux", "vinyles", "blu_ray", "cassettes_video", "dvd", "autre"]]],
        "languages": NotRequired[list[Literal["allemand", "anglais", "arabe", "autre_multilingue", "chinois", "espagnol", "francais", "italien", "japonais", "portugais", "russe"]]],
        "computerUses": NotRequired[list[Literal["bureautique", "gaming", "polyvalent"]]],
        "contractTypes": NotRequired[list[Literal["cdd", "cdi", "interim", "independant_franchise", "apprentissage_alternance", "stage", "benevolat"]]],
        "workingTimes": NotRequired[list[Literal["temps_plein", "temps_partiel", "temps_plein_ou_temps_partiel"]]],
        "jobSectors": NotRequired[list[Literal["agriculture", "btp_et_construction", "commerce_et_distribution", "banque_assurance_et_finance", "industrie_et_environnement", "immobilier", "services_publics_et_administrations", "medecine_et_sante", "services", "telecom_internet_et_medias", "transport_et_logistique", "restaurant_hotellerie_et_tourisme", "textile_mode_et_luxe", "sport", "service_a_la_personne", "automobile", "autre"]]],
        "lodgingTypes": NotRequired[list[Literal["appartement", "bateau", "bungalow", "cabane", "caravane", "chalet", "chambre", "chateau", "emplacement_de_camping", "ferme", "gite", "grange_amenagee", "maison", "maison_bulle", "mobil_home", "moulin", "roulotte", "studio", "tente", "van", "villa", "yourte", "autre"]]],
        "capacityMin": NotRequired[int],
        "capacityMax": NotRequired[int],
        "petsAllowed": NotRequired[bool],
        "since": NotRequired[str],
        "groupBy": NotRequired[Literal["department", "zipcode", "week", "word"]],
        "groupWord": NotRequired[str],
    },
)

ComparePricesReply = TypedDict(
    "ComparePricesReply",
    {
        "comparison": PriceComparison,
    },
)

GetListingReply = TypedDict(
    "GetListingReply",
    {
        "listing": Listing,
    },
)

GetListingBySourceReply = TypedDict(
    "GetListingBySourceReply",
    {
        "listing": Listing,
    },
)

ListMonitorsReply = TypedDict(
    "ListMonitorsReply",
    {
        "monitors": list[Monitor],
    },
)

CreateMonitorBody = TypedDict(
    "CreateMonitorBody",
    {
        "name": NotRequired[str | None],
        "criteria": MonitorCriteria,
    },
)

CreateMonitorReply = TypedDict(
    "CreateMonitorReply",
    {
        "monitor": Monitor,
        "unknownModels": UnknownModels,
        "sameSellerMonitorIds": list[str],
    },
)

PreviewMonitorBody = TypedDict(
    "PreviewMonitorBody",
    {
        "criteria": MonitorCriteria,
    },
)

PreviewMonitorReplyPeriod = TypedDict(
    "PreviewMonitorReplyPeriod",
    {
        "from": str,
        "to": str,
    },
)

PreviewMonitorReply = TypedDict(
    "PreviewMonitorReply",
    {
        "listings": list[Listing],
        "period": PreviewMonitorReplyPeriod,
        "unknownModels": UnknownModels,
    },
)

ReadSearchLinkBody = TypedDict(
    "ReadSearchLinkBody",
    {
        "url": str,
    },
)

ReadSearchLinkReplyNoticesItem = TypedDict(
    "ReadSearchLinkReplyNoticesItem",
    {
        "code": Literal["CATEGORY_TO_CHOOSE", "WORDS_TO_CHOOSE", "WORD_OR_PRICE_NEEDED", "PLACE_TO_CHOOSE", "EXACT_PHRASE", "EXCLUDED_IN_TITLE_ONLY", "TEXT_SEARCHED_TOO", "RADIUS_WIDENED", "RADIUS_REDUCED", "PLACES_MERGED", "NEAREST_PLACE", "NEIGHBOURS_NOT_KEPT", "DELIVERY_NOT_KEPT", "FILTERS_NOT_KEPT", "VALUES_NOT_KEPT", "UNKNOWN_FILTERS"],
        "message": str,
    },
)

ReadSearchLinkReply = TypedDict(
    "ReadSearchLinkReply",
    {
        "criteria": LinkCriteria,
        "notices": list[ReadSearchLinkReplyNoticesItem],
        "mustChoose": list[Literal["categories", "words", "place"]],
    },
)

GetMonitorReply = TypedDict(
    "GetMonitorReply",
    {
        "monitor": Monitor,
    },
)

UpdateMonitorBody = TypedDict(
    "UpdateMonitorBody",
    {
        "name": NotRequired[str | None],
        "criteria": NotRequired[MonitorChanges],
        "paused": NotRequired[bool],
    },
)

UpdateMonitorReply = TypedDict(
    "UpdateMonitorReply",
    {
        "monitor": Monitor,
        "unknownModels": UnknownModels,
    },
)

ListMonitorEventsParams = TypedDict(
    "ListMonitorEventsParams",
    {
        "since": NotRequired[str],
        "cursor": NotRequired[str],
        "limit": NotRequired[int],
    },
)

ListMonitorEventsReply = TypedDict(
    "ListMonitorEventsReply",
    {
        "events": list[Event],
        "nextCursor": str | None,
        "hasMore": bool,
    },
)

ListEventsParams = TypedDict(
    "ListEventsParams",
    {
        "monitorId": NotRequired[str],
        "since": NotRequired[str],
        "cursor": NotRequired[str],
        "limit": NotRequired[int],
    },
)

ListEventsReply = TypedDict(
    "ListEventsReply",
    {
        "events": list[Event],
        "nextCursor": str | None,
        "hasMore": bool,
    },
)

GetEventReply = TypedDict(
    "GetEventReply",
    {
        "event": Event,
    },
)

ListIgnoredSellersReply = TypedDict(
    "ListIgnoredSellersReply",
    {
        "ignoredSellers": list[IgnoredSeller],
    },
)

IgnoreSellerBody = TypedDict(
    "IgnoreSellerBody",
    {
        "eventId": str,
    },
)

IgnoreSellerReply = TypedDict(
    "IgnoreSellerReply",
    {
        "ignoredSeller": IgnoredSeller,
    },
)

ListWebhooksReply = TypedDict(
    "ListWebhooksReply",
    {
        "webhooks": list[ListedWebhook],
    },
)

RegisterWebhookBody = TypedDict(
    "RegisterWebhookBody",
    {
        "url": str,
        "monitorIds": NotRequired[list[str] | None],
    },
)

RegisterWebhookReply = TypedDict(
    "RegisterWebhookReply",
    {
        "webhook": Webhook,
        "secret": NotRequired[str | None],
    },
)

UpdateWebhookBody = TypedDict(
    "UpdateWebhookBody",
    {
        "monitorIds": list[str] | None,
    },
)

UpdateWebhookReply = TypedDict(
    "UpdateWebhookReply",
    {
        "webhook": Webhook,
    },
)

TestWebhookReplyDelivery = TypedDict(
    "TestWebhookReplyDelivery",
    {
        "id": str,
    },
)

TestWebhookReply = TypedDict(
    "TestWebhookReply",
    {
        "delivery": TestWebhookReplyDelivery,
    },
)

ListWebhookDeliveriesParams = TypedDict(
    "ListWebhookDeliveriesParams",
    {
        "cursor": NotRequired[str],
        "limit": NotRequired[int],
    },
)

ListWebhookDeliveriesReply = TypedDict(
    "ListWebhookDeliveriesReply",
    {
        "deliveries": list[WebhookDelivery],
        "nextCursor": str | None,
        "hasMore": bool,
    },
)

ReplayWebhookDeliveryReplyDelivery = TypedDict(
    "ReplayWebhookDeliveryReplyDelivery",
    {
        "id": str,
    },
)

ReplayWebhookDeliveryReply = TypedDict(
    "ReplayWebhookDeliveryReply",
    {
        "delivery": ReplayWebhookDeliveryReplyDelivery,
    },
)

RotateWebhookSecretReply = TypedDict(
    "RotateWebhookSecretReply",
    {
        "webhook": Webhook,
        "secret": str,
    },
)
