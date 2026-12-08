"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  Home,
  LayoutGrid,
  Clock,
  ArrowUpRight,
  Lock,
  Tag,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Bell,
} from "lucide-react";
import { ui } from "@/data/i18n";
import { formatPaise, getUpgradeTankPlan } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

export function Header() {
  const {
    products,
    categories,
    cart,
    cartSummary,
    addToCart,
    updateCartQty,
    removeFromCart,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    toastMessage,
    showToast,
  } = useStore();

  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => {
      const hay = [
        p.name,
        p.brand,
        p.species?.scientificName ?? "",
        ...p.tags,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    }).slice(0, 6);
  }, [query, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    addRecentSearch(trimmed);
    setSearchFocused(false);
    setMobileSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  if (pathname?.startsWith("/admin")) return null;

  const livestockCats = categories.filter((c) => c.group === "livestock" || c.group === "plant");
  const hardwareCats = categories.filter(
    (c) =>
      c.group === "equipment" &&
      ["aquariums-tanks", "filters-pumps", "lighting", "heaters-chillers", "air-pumps-co2", "substrate-decor"].includes(c.slug)
  );
  const careCats = categories.filter(
    (c) =>
      !livestockCats.some((l) => l.slug === c.slug) &&
      !hardwareCats.some((h) => h.slug === c.slug)
  );

  const oxygenShippingThreshold = 149900; // ₹1,499
  const shippingFeePaise = cartSummary.subtotalPaise >= oxygenShippingThreshold ? 0 : 14900;

  const tankWarning = cartSummary.warnings.find((w) => w.startsWith("Tank size warning:"));
  const upgradeTankPlan = tankWarning ? getUpgradeTankPlan(cart, products) : null;

  const handleUpgradeCartTank = () => {
    if (!upgradeTankPlan) return;
    upgradeTankPlan.undersizedItems.forEach((item) => removeFromCart(item.productId, item.variantId));
    addToCart(upgradeTankPlan.upgradeProduct.id, upgradeTankPlan.upgradeVariant.id, 1);
    showToast(`Switched to ${upgradeTankPlan.upgradeVariant.label}`);
  };

  return (
    <>
      {/* 1. Stitch Announcement Bar */}
      <div className="bg-deep-ocean text-white px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="font-label font-semibold text-white truncate">
            Free Oxygen-Packed Live Delivery Across India on Orders Above ₹1,499 • 100% Live Arrival Guarantee
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1 text-white/95 hover:text-aqua transition font-label font-semibold"
            >
              <span>Sign In</span>
            </Link>
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-aqua hover:text-white transition font-label font-semibold"
            >
              <Lock className="w-3 h-3" />
              <span>{ui("navAdmin")}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Stitch Sticky Header */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between gap-4 py-3">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container transition-colors cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
                <img
                  src="/images/sea-land-logo.jpg"
                  alt="Sea Land Aquariums"
                  className="w-11 h-11 rounded-full object-cover border border-light-outline-variant bg-black shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                />
                <span className="flex flex-col">
                  <span className="font-headline font-bold text-lg text-deep-ocean leading-tight">
                    {ui("brandName")}
                  </span>
                  <span className="font-body text-xs text-light-on-surface-variant hidden sm:inline">
                    Freshwater &amp; Marine Store
                  </span>
                </span>
              </Link>
            </div>

            {/* Rounded-full Stitch Search Bar */}
            <div className="hidden md:block flex-1 max-w-md relative">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={ui("searchPlaceholder")}
                  className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-16 py-2 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-white focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-aqua transition"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 bg-light-primary hover:bg-sea-green text-white text-xs font-label font-semibold px-3 py-1 rounded-full transition cursor-pointer"
                >
                  Go
                </button>
              </form>

              {searchFocused && (
                <div className="absolute left-0 right-0 mt-2 bg-white border border-light-outline-variant rounded-2xl shadow-xl overflow-hidden z-50">
                  {query.trim() ? (
                    suggestions.length > 0 ? (
                      <div className="p-2">
                        <p className="px-3 py-1 text-[11px] font-label font-semibold uppercase tracking-wider text-light-on-surface-variant">
                          Matching Products
                        </p>
                        {suggestions.map((p) => (
                          <Link
                            key={p.id}
                            href={`/product/${p.slug}`}
                            onClick={() => addRecentSearch(p.name)}
                            className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-light-surface-container-low transition"
                          >
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover bg-light-surface-container border border-light-outline-variant"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-title font-semibold text-light-on-surface truncate">
                                {p.name}
                              </p>
                              <p className="text-xs text-light-on-surface-variant truncate">
                                {p.brand} {p.species ? `• ${p.species.scientificName}` : ""}
                              </p>
                            </div>
                            <span className="text-sm font-mono font-semibold text-deep-ocean tabular-nums">
                              {formatPaise(p.variants[0].pricePaise)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-sm text-light-on-surface-variant text-center">
                        No matches for &ldquo;{query}&rdquo;. Press Enter to view full catalog.
                      </div>
                    )
                  ) : (
                    <div className="p-3">
                      <div className="flex items-center justify-between px-1 mb-2">
                        <span className="text-xs font-label font-semibold text-light-on-surface-variant flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {ui("recentSearches")}
                        </span>
                        {recentSearches.length > 0 && (
                          <button
                            type="button"
                            onClick={clearRecentSearches}
                            className="text-xs text-light-primary hover:underline cursor-pointer"
                          >
                            {ui("clear")}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => {
                              setQuery(term);
                              router.push(`/shop?q=${encodeURIComponent(term)}`);
                            }}
                            className="text-xs px-3 py-1.5 rounded-full bg-light-surface-container-low hover:bg-light-secondary-container text-deep-ocean font-label font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{term}</span>
                            <ArrowUpRight className="w-3 h-3 text-sea-green" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Actions: Account + Cart Drawer Pill */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                className="md:hidden w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              <Link
                href="/help?tab=notifications"
                aria-label="Notifications and Support Alerts"
                title="Notification Centre & Live Chat"
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container transition-colors"
              >
                <Bell className="w-4 h-4 text-sea-green" />
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-light-primary text-white font-mono text-[10px] font-bold flex items-center justify-center">
                  3
                </span>
              </Link>

              <Link
                href="/account"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container font-label text-sm font-semibold transition-colors"
              >
                <User className="w-4 h-4 text-sea-green" />
                <span>{ui("navAccount")}</span>
              </Link>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label="Open shopping cart"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-sea-green transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="font-label text-sm font-semibold hidden sm:inline">{ui("navCart")}</span>
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-aqua text-deep-ocean font-mono text-xs font-bold tabular-nums">
                  {cartSummary.itemCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Expandable Search */}
          {mobileSearchOpen && (
            <div className="md:hidden pb-3 pt-1">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={ui("searchPlaceholder")}
                  className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-16 py-2 text-sm"
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-1.5 bg-light-primary text-white text-xs font-semibold px-3 py-1 rounded-full"
                >
                  Go
                </button>
              </form>
            </div>
          )}

          {/* Desktop Navigation Row */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center justify-between border-t border-light-surface-container py-2.5 text-sm">
            <ul className="flex items-center gap-5">
              <li>
                <Link
                  href="/"
                  className={`font-label font-semibold transition-colors ${
                    pathname === "/" ? "text-light-primary" : "text-light-on-surface-variant hover:text-light-primary"
                  }`}
                >
                  {ui("navHome")}
                </Link>
              </li>
              <li
                className="relative"
                onMouseEnter={() => setMegaMenuOpen(true)}
                onMouseLeave={() => setMegaMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMegaMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1 font-label font-semibold text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                >
                  <span>{ui("navCategories")}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {megaMenuOpen && (
                  <div className="absolute left-0 top-full pt-2 z-50">
                    <div className="w-[780px] bg-white border border-light-outline-variant rounded-2xl shadow-2xl p-6 grid grid-cols-3 gap-6">
                      <div>
                        <p className="text-xs font-label font-bold uppercase tracking-wider text-sea-green mb-3">
                          Livestock &amp; Plants
                        </p>
                        <ul className="space-y-1.5">
                          {livestockCats.map((cat) => (
                            <li key={cat.slug}>
                              <Link
                                href={`/shop?category=${cat.slug}`}
                                onClick={() => setMegaMenuOpen(false)}
                                className="block px-2.5 py-1.5 rounded-lg hover:bg-light-surface-container-low text-sm font-label font-semibold text-light-on-surface"
                              >
                                {cat.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-label font-bold uppercase tracking-wider text-sea-green mb-3">
                          Tanks &amp; Hardware
                        </p>
                        <ul className="space-y-1.5">
                          {hardwareCats.map((cat) => (
                            <li key={cat.slug}>
                              <Link
                                href={`/shop?category=${cat.slug}`}
                                onClick={() => setMegaMenuOpen(false)}
                                className="block px-2.5 py-1.5 rounded-lg hover:bg-light-surface-container-low text-sm font-label font-semibold text-light-on-surface"
                              >
                                {cat.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-label font-bold uppercase tracking-wider text-sea-green mb-3">
                          Care, Food &amp; Services
                        </p>
                        <ul className="space-y-1.5">
                          {careCats.map((cat) => (
                            <li key={cat.slug}>
                              <Link
                                href={`/shop?category=${cat.slug}`}
                                onClick={() => setMegaMenuOpen(false)}
                                className="block px-2.5 py-1.5 rounded-lg hover:bg-light-surface-container-low text-sm font-label font-semibold text-light-on-surface"
                              >
                                {cat.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </li>
              <li><Link href="/shop?category=freshwater-fish" className="font-label font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors">Fish</Link></li>
              <li><Link href="/shop?category=aquatic-plants" className="font-label font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors">Aquatic Plants</Link></li>
              <li><Link href="/shop?category=aquariums-tanks" className="font-label font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors">Aquariums</Link></li>
              <li><Link href="/shop?category=filters-pumps" className="font-label font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors">Filters &amp; Equipment</Link></li>
              <li><Link href="/tank-builder" className={`font-label font-semibold transition-colors ${pathname === "/tank-builder" ? "text-light-primary" : "text-light-on-surface-variant hover:text-light-primary"}`}>Tank Builder</Link></li>
              <li><Link href="/disease-identifier" className={`font-label font-semibold transition-colors ${pathname === "/disease-identifier" ? "text-light-primary" : "text-light-on-surface-variant hover:text-light-primary"}`}>Disease ID</Link></li>
              <li><Link href="/learn" className={`font-label font-semibold transition-colors ${pathname === "/learn" ? "text-light-primary" : "text-light-on-surface-variant hover:text-light-primary"}`}>{ui("navLearn")}</Link></li>
              <li><Link href="/calculators" className={`font-label font-semibold transition-colors ${pathname === "/calculators" ? "text-light-primary" : "text-light-on-surface-variant hover:text-light-primary"}`}>{ui("navCalculators")}</Link></li>
              <li><Link href="/help" className={`font-label font-semibold transition-colors ${pathname === "/help" ? "text-light-primary" : "text-light-on-surface-variant hover:text-light-primary"}`}>Support &amp; Help</Link></li>
            </ul>

            <Link
              href="/#special-offers"
              className="inline-flex items-center gap-1 font-label text-xs font-semibold text-light-tertiary hover:underline"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Special Offers</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-2xl z-10 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/sea-land-logo.jpg"
                  alt="Sea Land Aquariums"
                  className="w-9 h-9 rounded-full object-cover border border-light-outline-variant bg-black shrink-0"
                />
                <span className="font-headline font-bold text-lg text-deep-ocean">{ui("brandName")}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-full hover:bg-light-surface-container-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 grid grid-cols-2 gap-2">
              {[
                { href: "/", label: ui("navHome") },
                { href: "/shop", label: ui("navShop") },
                { href: "/tank-builder", label: "Tank Builder" },
                { href: "/disease-identifier", label: "Disease Identifier" },
                { href: "/learn", label: ui("navLearn") },
                { href: "/calculators", label: ui("navCalculators") },
                { href: "/help", label: "Support Chat & Help" },
                { href: "/help?tab=notifications", label: "Notifications (3)" },
                { href: "/account", label: ui("navAccount") },
                { href: "/login", label: "Sign In & Permissions" },
                { href: "/cart", label: ui("navCart") },
                { href: "/admin", label: ui("navAdmin") },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2 rounded-lg bg-light-surface-container-low font-label text-xs font-semibold text-light-on-surface"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-light-outline-variant">
              <p className="text-xs font-label font-bold uppercase tracking-wider text-sea-green mb-2">
                All {categories.length} Categories
              </p>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/shop?category=${cat.slug}`}
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3 py-1.5 rounded-lg text-sm text-light-on-surface-variant hover:bg-light-surface-container-low"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stitch Slide-over Cart Drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/50" onClick={() => setCartDrawerOpen(false)} />
          <aside
            aria-label="Shopping cart"
            className="relative z-10 h-full w-full max-w-md bg-white border-l border-light-outline-variant shadow-2xl flex flex-col justify-between"
          >
            <div className="flex items-center justify-between p-5 border-b border-light-outline-variant">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-light-primary" />
                <h2 className="font-headline font-semibold text-lg text-light-on-surface">
                  Your Cart (<span className="font-mono tabular-nums">{cartSummary.itemCount}</span>)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close shopping cart"
                className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cartSummary.warnings.length > 0 && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-light-tertiary-container text-light-on-tertiary-container border border-light-tertiary/30 space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-light-tertiary" />
                    <div className="space-y-1 text-xs">
                      <p className="font-label font-bold text-sm">
                        {tankWarning ? "Tank Size & Cart Checks" : "Cart Checks"}
                      </p>
                      <ul className="list-disc list-inside space-y-0.5">
                        {cartSummary.warnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {upgradeTankPlan && (
                    <button
                      type="button"
                      onClick={handleUpgradeCartTank}
                      className="px-3.5 py-1.5 rounded-full bg-light-tertiary hover:bg-deep-ocean text-white font-label text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Switch to {upgradeTankPlan.upgradeVariant.tankLitresIncluded}L Kit ({upgradeTankPlan.upgradeVariant.label})
                    </button>
                  )}
                </div>
              )}

              {cart.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <ShoppingCart className="w-10 h-10 text-light-outline mx-auto" />
                  <h3 className="font-headline font-semibold text-lg text-light-on-surface">
                    Your aquarium cart is empty
                  </h3>
                  <p className="text-sm text-light-on-surface-variant">
                    Explore our healthy freshwater fish, aquatic plants, and starter tanks to begin.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartDrawerOpen(false)}
                    className="inline-block px-6 py-2.5 rounded-full bg-light-primary text-white font-label text-sm font-semibold"
                  >
                    Browse Store
                  </Link>
                </div>
              ) : (
                cart.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  const variant = prod?.variants.find((v) => v.id === item.variantId);
                  if (!prod || !variant) return null;
                  return (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex gap-3 p-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low"
                    >
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-20 h-20 rounded-md object-cover shrink-0 bg-white"
                      />
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-title font-semibold text-sm text-light-on-surface truncate">
                              {prod.name}
                            </p>
                            <p className="text-xs text-light-on-surface-variant">{variant.label}</p>
                            <span className="font-mono text-xs font-semibold text-deep-ocean tabular-nums">
                              {formatPaise(variant.pricePaise)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.variantId)}
                            className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                            className="w-7 h-7 rounded-full border border-light-outline-variant bg-white flex items-center justify-center hover:bg-aqua cursor-pointer font-bold"
                          >
                            −
                          </button>
                          <span className="font-mono text-sm font-semibold tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                            className="w-7 h-7 rounded-full border border-light-outline-variant bg-white flex items-center justify-center hover:bg-aqua cursor-pointer font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-light-outline-variant bg-light-surface-container-low space-y-2.5">
                <div className="flex items-center justify-between text-sm text-light-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="font-mono font-semibold text-light-on-surface tabular-nums">
                    {formatPaise(cartSummary.subtotalPaise)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-light-on-surface-variant">
                  <span>Oxygen Shipping</span>
                  <span className="font-mono font-semibold text-sea-green tabular-nums">
                    {shippingFeePaise === 0 ? "Free" : formatPaise(shippingFeePaise)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                  <span className="font-title font-semibold text-base text-light-on-surface">Total</span>
                  <span className="font-mono font-bold text-lg text-deep-ocean tabular-nums">
                    {formatPaise(cartSummary.totalPaise)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/cart"
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-center py-2.5 rounded-full bg-light-secondary-container text-deep-ocean hover:bg-aqua font-label text-xs font-semibold transition-colors"
                  >
                    View Cart &amp; Checks
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-center py-2.5 rounded-full bg-light-primary text-white hover:bg-sea-green font-label text-xs font-semibold transition-colors"
                  >
                    Proceed to Checkout
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (PDF Page 5) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-light-outline-variant px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(18,62,70,0.08)]">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-label font-semibold px-2 py-1 rounded-lg ${
            pathname === "/" ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>{ui("navHome")}</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[11px] font-label font-semibold px-2 py-1 rounded-lg text-light-on-surface-variant"
        >
          <LayoutGrid className="w-5 h-5" />
          <span>{ui("navCategories")}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileSearchOpen(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex flex-col items-center gap-0.5 text-[11px] font-label font-semibold px-2 py-1 rounded-lg text-light-on-surface-variant"
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>
        <button
          type="button"
          onClick={() => setCartDrawerOpen(true)}
          className={`relative flex flex-col items-center gap-0.5 text-[11px] font-label font-semibold px-2 py-1 rounded-lg ${
            pathname === "/cart" ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          {cartSummary.itemCount > 0 && (
            <span className="absolute top-0 right-1 min-w-4 h-4 px-1 rounded-full bg-light-primary text-white text-[10px] font-mono font-bold flex items-center justify-center">
              {cartSummary.itemCount}
            </span>
          )}
          <span>{ui("navCart")}</span>
        </button>
        <Link
          href="/account"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-label font-semibold px-2 py-1 rounded-lg ${
            pathname === "/account" ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <User className="w-5 h-5" />
          <span>{ui("navAccount")}</span>
        </Link>
      </div>

      {/* Stitch Pill Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-6 z-50 bg-deep-ocean text-white px-5 py-3 rounded-full shadow-lg flex items-center gap-2 font-label text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4 text-aqua shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
