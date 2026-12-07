import type { CategoryItem } from "@/types/aquarium";

export const CATEGORIES: CategoryItem[] = [
  {
    slug: "freshwater-fish",
    group: "livestock",
    name: { en: "Freshwater Fish", te: "మంచినీటి చేపలు" },
    description: {
      en: "Bettas, Tetras, Discus, Guppies & peaceful community species",
      te: "బెట్టా, టెట్రా, డిస్కస్, గప్పీలు మరియు కమ్యూనిటీ చేపలు",
    },
    image: "/images/betta-fish.jpg",
    accentColor: "#0e86a4",
  },
  {
    slug: "marine-fish",
    group: "livestock",
    name: { en: "Marine Fish", te: "సముద్రపు చేపలు" },
    description: {
      en: "Captive-bred Clownfish, Tangs, Gobies & Reef-safe beauties",
      te: "క్లౌన్‌ఫిష్, టాంగ్స్, గోబీలు మరియు రీఫ్-సేఫ్ చేపలు",
    },
    image: "/images/cat-marine.svg",
    accentColor: "#f05d43",
  },
  {
    slug: "corals-invertebrates",
    group: "livestock",
    name: { en: "Corals and Invertebrates", te: "పగడాలు & అకశేరుకాలు" },
    description: {
      en: "Aquacultured Zoanthids, Hammer Corals, Anemones & Starfish",
      te: "జోయాంథిడ్స్, హ్యామర్ పగడాలు, సీ అనిమోన్లు",
    },
    image: "/images/cat-corals.svg",
    accentColor: "#ec4899",
  },
  {
    slug: "shrimp-snails",
    group: "livestock",
    name: { en: "Shrimp and Snails", te: "రొయ్యలు & నత్తలు" },
    description: {
      en: "Red Cherry Shrimp, Amano algae eaters & Nerite clean-up crew",
      te: "రెడ్ చెర్రీ రొయ్యలు, అమానో & నెరైట్ నత్తలు",
    },
    image: "/images/cat-shrimp.svg",
    accentColor: "#e11d48",
  },
  {
    slug: "aquatic-plants",
    group: "plant",
    name: { en: "Aquatic Plants", te: "నీటి మొక్కలు" },
    description: {
      en: "Tissue-culture Anubias, Java Fern, Monte Carlo & Amazon Swords",
      te: "అనుబియాస్, జావా ఫెర్న్, మాంటె కార్లో మొక్కలు",
    },
    image: "/images/cat-plants.svg",
    accentColor: "#059669",
  },
  {
    slug: "aquariums-tanks",
    group: "equipment",
    name: { en: "Aquariums and Tanks", te: "అక్వేరియం ట్యాంకులు" },
    description: {
      en: "Ultra-clear low-iron rimless tanks & complete starter kits",
      te: "అల్ట్రా-క్లియర్ రిమ్‌లెస్ గ్లాస్ ట్యాంకులు & స్టార్టర్ కిట్లు",
    },
    image: "/images/cat-tanks.svg",
    accentColor: "#0284c7",
  },
  {
    slug: "filters-pumps",
    group: "equipment",
    name: { en: "Filters and Pumps", te: "ఫిల్టర్లు & పంపులు" },
    description: {
      en: "Silent canister filters, HOB filters, sponge filters & wave makers",
      te: "కానిస్టర్ ఫిల్టర్లు, HOB ఫిల్టర్లు & సబ్‌మెర్సిబుల్ పంపులు",
    },
    image: "/images/cat-filters.svg",
    accentColor: "#0f766e",
  },
  {
    slug: "lighting",
    group: "equipment",
    name: { en: "Lighting", te: "లైటింగ్" },
    description: {
      en: "Full-spectrum planted WRGB LEDs & programmable reef lights",
      te: "ప్లాంటెడ్ WRGB LED & రీఫ్ ప్రోగ్రామబుల్ లైట్లు",
    },
    image: "/images/cat-lighting.svg",
    accentColor: "#7c3aed",
  },
  {
    slug: "heaters-chillers",
    group: "equipment",
    name: { en: "Heaters and Chillers", te: "హీటర్లు & చిల్లర్లు" },
    description: {
      en: "Precision thermostat quartz heaters & cooling fan chillers",
      te: "థర్మోస్టాట్ హీటర్లు & ట్యాంక్ కూలింగ్ ఫ్యాన్లు",
    },
    image: "/images/cat-heaters.svg",
    accentColor: "#ea580c",
  },
  {
    slug: "air-pumps-co2",
    group: "equipment",
    name: { en: "Air Pumps and CO2", te: "ఎయిర్ పంపులు & CO2" },
    description: {
      en: "Whisper-quiet aerators, pressurized CO2 cylinders & diffusers",
      te: "నిశ్శబ్ద ఎయిర్ పంపులు, CO2 సిలిండర్లు & డిఫ్యూజర్లు",
    },
    image: "/images/cat-co2.svg",
    accentColor: "#0891b2",
  },
  {
    slug: "substrate-decor",
    group: "equipment",
    name: { en: "Substrate and Decor", te: "సబ్‌స్ట్రేట్ & అలంకరణ" },
    description: {
      en: "Active planted aquasoils, Dragon Stone, Seiryu & Spider Wood",
      te: "యాక్టివ్ అక్వాసాయిల్, డ్రాగన్ స్టోన్ & డ్రిఫ్ట్‌వుడ్",
    },
    image: "/images/cat-substrate.svg",
    accentColor: "#854d0e",
  },
  {
    slug: "fish-food",
    group: "food",
    name: { en: "Fish Food", te: "చేపల ఆహారం" },
    description: {
      en: "High-protein pellets, colour-enhancing flakes & frozen brine",
      te: "హై-ప్రోటీన్ పెల్లెట్లు, ఫ్లేక్స్ & ఆర్టీమియా ఆహారం",
    },
    image: "/images/cat-food.svg",
    accentColor: "#d97706",
  },
  {
    slug: "water-care-medicines",
    group: "medicine",
    name: { en: "Water Care and Medicines", te: "నీటి సంరక్షణ & మందులు" },
    description: {
      en: "Dechlorinators, beneficial bacteria, Ich & fin-rot treatments",
      te: "డీక్లోరినేటర్లు, ప్రయోజనకర బ్యాక్టీరియా & చేపల మందులు",
    },
    image: "/images/cat-medicine.svg",
    accentColor: "#2563eb",
  },
  {
    slug: "test-kits",
    group: "equipment",
    name: { en: "Test Kits", te: "టెస్ట్ కిట్లు" },
    description: {
      en: "Ammonia, Nitrite, Nitrate, pH & Marine Reef master test kits",
      te: "అమ్మోనియా, నైట్రైట్, నైట్రేట్, pH మాస్టర్ టెస్ట్ కిట్లు",
    },
    image: "/images/cat-testkit.svg",
    accentColor: "#4f46e5",
  },
  {
    slug: "pond-supplies",
    group: "equipment",
    name: { en: "Pond Supplies", te: "పాండ్ సామాగ్రి" },
    description: {
      en: "Koi pond UV clarifiers, heavy-duty fountain pumps & Koi food",
      te: "కోయి పాండ్ UV ఫిల్టర్లు, పంపులు & కోయి ఆహారం",
    },
    image: "/images/cat-pond.svg",
    accentColor: "#0d9488",
  },
  {
    slug: "cleaning-tools",
    group: "equipment",
    name: { en: "Cleaning Tools", te: "శుభ్రపరిచే సాధనాలు" },
    description: {
      en: "Gravel siphons, magnetic glass scrubbers & aquascaping tweezers",
      te: "గ్రావెల్ సైఫన్లు, మాగ్నెటిక్ స్క్రబ్బర్లు & టూల్స్",
    },
    image: "/images/cat-cleaning.svg",
    accentColor: "#475569",
  },
  {
    slug: "aquarium-services",
    group: "service",
    name: { en: "Aquarium Services", te: "అక్వేరియం సేవలు" },
    description: {
      en: "Custom aquascape installation, monthly tank maintenance & water testing",
      te: "కస్టమ్ అక్వాస్కేప్ సెటప్ & నెలవారీ ట్యాంక్ నిర్వహణ",
    },
    image: "/images/cat-services.svg",
    accentColor: "#0369a1",
  },
];
