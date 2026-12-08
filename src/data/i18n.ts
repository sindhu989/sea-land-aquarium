export const UI_STRINGS = {
  brandName: "Sea Land Aquarium",
  tagline: "Quarantine-Cleared Livestock & Reef Gear",
  searchPlaceholder: "Search fish, plants, tanks, filters...",
  navHome: "Home",
  navShop: "Shop All",
  navCategories: "Categories",
  navLearn: "Guides",
  navCalculators: "Calculators",
  navHelp: "Help & DOA",
  navAccount: "Account",
  navCart: "Cart",
  navAdmin: "Admin",
  heroBadge: "100% Live-Arrival Guarantee • Quarantine-Cleared",
  heroTitle: "Bring Thriving Underwater Worlds Home",
  heroSubtitle:
    "Healthy freshwater & marine livestock inspected daily in our shop vats, paired with precision filtration, aquascaping plants, and starter kits.",
  exploreCatalog: "Explore Livestock & Gear",
  starterKitsCta: "View Starter Kits",
  freshArrivals: "Fresh Quarantine-Cleared Arrivals",
  bestSellers: "Best Sellers",
  specialOffers: "Featured Offers",
  starterKits: "Complete Starter Kits",
  allCategories: "Browse All 17 Categories",
  addToCart: "Add to Cart",
  addedToCart: "Added to Cart",
  outOfStock: "Out of Stock",
  onlyLeft: "left in batch",
  quarantineCleared: "Quarantine Cleared",
  liveArrivalBadge: "Live-Arrival Guarantee",
  recentSearches: "Recent Searches",
  clear: "Clear",
} as const;

export function ui(key: keyof typeof UI_STRINGS): string {
  return UI_STRINGS[key];
}
