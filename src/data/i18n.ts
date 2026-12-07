import type { Language } from "@/types/aquarium";

export const UI_STRINGS = {
  brandName: {
    en: "Sea Land Aquarium",
    te: "సీ ల్యాండ్ అక్వేరియం",
  },
  tagline: {
    en: "Quarantine-Cleared Livestock & Reef Gear",
    te: "క్వారంటైన్ పూర్తయిన ఆరోగ్యకరమైన చేపలు & అక్వేరియం పరికరాలు",
  },
  searchPlaceholder: {
    en: "Search fish, plants, tanks, filters (English or తెలుగు)...",
    te: "చేపలు, మొక్కలు, ట్యాంకులు, ఫిల్టర్లు వెతకండి...",
  },
  navHome: { en: "Home", te: "హోమ్" },
  navShop: { en: "Shop All", te: "అన్నీ చూడండి" },
  navCategories: { en: "Categories", te: "వర్గాలు" },
  navLearn: { en: "Guides", te: "గైడ్‌లు" },
  navCalculators: { en: "Calculators", te: "కాలిక్యులేటర్లు" },
  navHelp: { en: "Help & DOA", te: "సహాయం & DOA" },
  navAccount: { en: "Account", te: "ఖాతా" },
  navCart: { en: "Cart", te: "కార్ట్" },
  navAdmin: { en: "Staff Admin", te: "స్టాఫ్ అడ్మిన్" },
  heroBadge: {
    en: "100% Live-Arrival Guarantee • Quarantine-Cleared",
    te: "100% సజీవ డెలివరీ హామీ • క్వారంటైన్ పూర్తయినవి",
  },
  heroTitle: {
    en: "Bring Thriving Underwater Worlds Home",
    te: "సజీవ జల ప్రపంచాన్ని మీ ఇంటికి తీసుకురండి",
  },
  heroSubtitle: {
    en: "Healthy freshwater & marine livestock inspected daily in our shop vats, paired with precision filtration, aquascaping plants, and starter kits.",
    te: "రోజూ పర్యవేక్షించే ఆరోగ్యకరమైన మంచినీటి & సముద్రపు చేపలు, అక్వాస్కేప్ మొక్కలు, ఫిల్టర్లు మరియు స్టార్టర్ కిట్లు.",
  },
  exploreCatalog: { en: "Explore Livestock & Gear", te: "చేపలు & పరికరాలు చూడండి" },
  starterKitsCta: { en: "View Starter Kits", te: "స్టార్టర్ కిట్లు చూడండి" },
  freshArrivals: { en: "Fresh Quarantine-Cleared Arrivals", te: "కొత్తగా క్వారంటైన్ పూర్తయినవి" },
  bestSellers: { en: "Best Sellers", te: "అధికంగా అమ్ముడవుతున్నవి" },
  specialOffers: { en: "Featured Offers", te: "ప్రత్యేక ఆఫర్లు" },
  starterKits: { en: "Complete Starter Kits", te: "పూర్తి స్టార్టర్ కిట్లు" },
  allCategories: { en: "Browse All 17 Categories", te: "మొత్తం 17 వర్గాలు చూడండి" },
  addToCart: { en: "Add to Cart", te: "కార్ట్‌లో వేయండి" },
  addedToCart: { en: "Added to Cart", te: "కార్ట్‌లో చేర్చబడింది" },
  outOfStock: { en: "Out of Stock", te: "స్టాక్ లేదు" },
  onlyLeft: { en: "left in batch", te: "మాత్రమే మిగిలాయి" },
  quarantineCleared: { en: "Quarantine Cleared", te: "క్వారంటైన్ పూర్తయింది" },
  liveArrivalBadge: { en: "Live-Arrival Guarantee", te: "సజీవ డెలివరీ హామీ" },
  recentSearches: { en: "Recent Searches", te: "ఇటీవలి శోధనలు" },
  clear: { en: "Clear", te: "తొలగించు" },
} as const;

export function ui(key: keyof typeof UI_STRINGS, lang: Language): string {
  return UI_STRINGS[key][lang];
}
