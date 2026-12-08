"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  RotateCcw,
  ChevronRight,
  Search,
  SearchX,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { tText } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";

type PriceRangeKey = "all" | "under-500" | "500-1500" | "1500-3000" | "above-3000";
type CareBucket = "Beginner" | "Planted" | "Marine";

function matchesPriceRange(priceRupees: number, range: PriceRangeKey): boolean {
  if (range === "under-500") return priceRupees < 500;
  if (range === "500-1500") return priceRupees >= 500 && priceRupees <= 1500;
  if (range === "1500-3000") return priceRupees > 1500 && priceRupees <= 3000;
  if (range === "above-3000") return priceRupees > 3000;
  return true;
}

function ShopCatalogInner({ searchParams }: { searchParams: ReadonlyURLSearchParams }) {
  const { lang, products, categories } = useStore();

  const initialCategory = searchParams.get("category") ?? "all";
  const initialQuery = searchParams.get("q") ?? "";
  const initialTag = searchParams.get("tag") ?? "";
  const initialSort = searchParams.get("sort") ?? "featured";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [priceRange, setPriceRange] = useState<PriceRangeKey>("all");
  const [careBuckets, setCareBuckets] = useState<CareBucket[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [waterType, setWaterType] = useState<string>("all");
  const [careLevel, setCareLevel] = useState<string>("all");
  const [temperament, setTemperament] = useState<string>("all");
  const [maxTankLitres, setMaxTankLitres] = useState<number>(500);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const allBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const c of categories) {
      map[c.slug] = products.filter((p) => p.category === c.slug).length;
    }
    return map;
  }, [products, categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (initialTag === "starter" && !p.flags.isStarterKit) return false;

      if (q) {
        const hay = [
          p.name.en,
          p.name.te,
          p.shortDesc.en,
          p.brand,
          p.species?.scientificName ?? "",
          ...p.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const minVariantPriceRupees = Math.min(...p.variants.map((v) => v.pricePaise)) / 100;
      if (!matchesPriceRange(minVariantPriceRupees, priceRange)) return false;
      if (careBuckets.length > 0) {
        const matchesBucket = careBuckets.some((bucket) => {
          if (bucket === "Beginner") return p.species?.careLevel === "Beginner" || Boolean(p.flags.isStarterKit);
          if (bucket === "Planted") {
            return (
              p.category === "aquatic-plants" ||
              p.category === "co2-fertilizers" ||
              p.tags.some((t) => t.toLowerCase().includes("plant"))
            );
          }
          if (bucket === "Marine") {
            return (
              p.species?.waterType === "Marine" ||
              p.category === "marine-fish" ||
              p.category === "corals-anemones"
            );
          }
          return false;
        });
        if (!matchesBucket) return false;
      }
      if (p.rating < minRating) return false;
      if (selectedBrand !== "all" && p.brand !== selectedBrand) return false;

      if (waterType !== "all") {
        if (!p.species || p.species.waterType !== waterType) return false;
      }
      if (careLevel !== "all") {
        if (!p.species || p.species.careLevel !== careLevel) return false;
      }
      if (temperament !== "all") {
        if (!p.species || p.species.temperament !== temperament) return false;
      }
      if (maxTankLitres < 500) {
        if (p.species && p.species.minTankLitres > maxTankLitres) return false;
      }
      if (onlyInStock && p.variants.every((v) => v.stock <= 0)) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") {
        return a.variants[0].pricePaise - b.variants[0].pricePaise;
      }
      if (sortBy === "price-desc") {
        return b.variants[0].pricePaise - a.variants[0].pricePaise;
      }
      if (sortBy === "rating") {
        return b.rating - a.rating;
      }
      return Number(Boolean(b.flags.isBestSeller)) - Number(Boolean(a.flags.isBestSeller));
    });
  }, [
    selectedCategory,
    initialTag,
    searchQuery,
    priceRange,
    careBuckets,
    minRating,
    selectedBrand,
    waterType,
    careLevel,
    temperament,
    maxTankLitres,
    onlyInStock,
    sortBy,
    products,
  ]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setPriceRange("all");
    setCareBuckets([]);
    setMinRating(0);
    setSelectedBrand("all");
    setWaterType("all");
    setCareLevel("all");
    setTemperament("all");
    setMaxTankLitres(500);
    setOnlyInStock(false);
  };

  const toggleCareBucket = (bucket: CareBucket) => {
    setCareBuckets((prev) =>
      prev.includes(bucket) ? prev.filter((b) => b !== bucket) : [...prev, bucket]
    );
  };

  const activeChips: string[] = [];
  if (selectedCategory !== "all") {
    const cat = categories.find((c) => c.slug === selectedCategory);
    if (cat) activeChips.push(tText(cat.name, lang));
  }
  if (priceRange !== "all") {
    const labels: Record<PriceRangeKey, string> = {
      all: "",
      "under-500": "Under ₹500",
      "500-1500": "₹500 – ₹1,500",
      "1500-3000": "₹1,500 – ₹3,000",
      "above-3000": "Above ₹3,000",
    };
    activeChips.push(labels[priceRange]);
  }
  careBuckets.forEach((b) => activeChips.push(b === "Beginner" ? "Beginner Friendly" : b === "Planted" ? "Planted Tank" : "Marine Reef"));
  if (waterType !== "all") activeChips.push(waterType);
  if (careLevel !== "all") activeChips.push(careLevel);
  if (temperament !== "all") activeChips.push(temperament);
  if (selectedBrand !== "all") activeChips.push(selectedBrand);
  if (maxTankLitres < 500) activeChips.push(`≤ ${maxTankLitres}L Tank`);
  if (onlyInStock) activeChips.push("In Stock Only");

  const FiltersPanel = (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between border-b border-[#E8F1EF] pb-3">
        <h2 className="font-title font-semibold text-[#123E46] text-lg">Filters</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-label font-semibold text-[#004E47] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Clear All
        </button>
      </div>

      {/* Search */}
      <div>
        <label htmlFor="shop-search-input" className="block text-xs font-label font-semibold text-[#191C1C] mb-1.5">
          Search Products
        </label>
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#3F4947] absolute left-3 pointer-events-none" />
          <input
            id="shop-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Betta, Anubias, Filter..."
            className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] pl-9 pr-3 py-2 text-sm text-[#191C1C] focus:bg-white focus:border-[#004E47] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Radio List with Counts */}
      <div className="border-t border-[#E8F1EF] pt-4">
        <h3 className="font-title font-semibold text-sm text-[#191C1C] mb-2">Category</h3>
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
          <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
            <span className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="cat-filter"
                checked={selectedCategory === "all"}
                onChange={() => setSelectedCategory("all")}
                className="accent-[#004E47]"
              />
              <span className="text-sm text-[#191C1C]">All Categories</span>
            </span>
            <span className="font-mono text-xs text-[#3F4947] tabular-nums">{categoryCounts.all}</span>
          </label>
          {categories.map((c) => (
            <label key={c.slug} className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
              <span className="inline-flex items-center gap-2 min-w-0">
                <input
                  type="radio"
                  name="cat-filter"
                  checked={selectedCategory === c.slug}
                  onChange={() => setSelectedCategory(c.slug)}
                  className="accent-[#004E47]"
                />
                <span className="text-sm text-[#191C1C] truncate">{tText(c.name, lang)}</span>
              </span>
              <span className="font-mono text-xs text-[#3F4947] tabular-nums">{categoryCounts[c.slug] ?? 0}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range Radios */}
      <div className="border-t border-[#E8F1EF] pt-4">
        <h3 className="font-title font-semibold text-sm text-[#191C1C] mb-2">Price Range (₹)</h3>
        <div className="space-y-1.5">
          {(
            [
              ["all", "All Prices"],
              ["under-500", "Under ₹500"],
              ["500-1500", "₹500 – ₹1,500"],
              ["1500-3000", "₹1,500 – ₹3,000"],
              ["above-3000", "Above ₹3,000"],
            ] as [PriceRangeKey, string][]
          ).map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="price-range"
                checked={priceRange === val}
                onChange={() => setPriceRange(val)}
                className="accent-[#004E47]"
              />
              <span className="text-sm text-[#191C1C]">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Stitch Tank & Care Level Quick Filters */}
      <div className="border-t border-[#E8F1EF] pt-4">
        <h3 className="font-title font-semibold text-sm text-[#191C1C] mb-2">
          Tank &amp; Care Level
        </h3>
        <div className="space-y-1.5">
          {(
            [
              ["Beginner", "Beginner Friendly"],
              ["Planted", "Planted Tank"],
              ["Marine", "Marine Reef"],
            ] as [CareBucket, string][]
          ).map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={careBuckets.includes(val)}
                onChange={() => toggleCareBucket(val)}
                className="rounded accent-[#004E47]"
              />
              <span className="text-sm text-[#191C1C]">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Water Type */}
      <div className="border-t border-[#E8F1EF] pt-4">
        <label className="block font-title font-semibold text-sm text-[#191C1C] mb-2">
          Water Type
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {["all", "Freshwater", "Marine"].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWaterType(w)}
              className={`px-2 py-1.5 rounded-full text-xs font-label font-semibold border cursor-pointer transition ${
                waterType === w
                  ? "bg-[#004E47] text-white border-[#004E47]"
                  : "bg-[#F0F6F5] text-[#191C1C] border-[#BEC9C6] hover:bg-[#C9E6E0]"
              }`}
            >
              {w === "all" ? "Any" : w}
            </button>
          ))}
        </div>
      </div>

      {/* Care Level & Temperament */}
      <div className="border-t border-[#E8F1EF] pt-4 space-y-3">
        <div>
          <label className="block text-xs font-label font-semibold text-[#3F4947] mb-1">Care Level</label>
          <select
            value={careLevel}
            onChange={(e) => setCareLevel(e.target.value)}
            className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
          >
            <option value="all">Any Level</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-label font-semibold text-[#3F4947] mb-1">Temperament</label>
          <select
            value={temperament}
            onChange={(e) => setTemperament(e.target.value)}
            className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
          >
            <option value="all">Any Temperament</option>
            <option value="Peaceful">Peaceful</option>
            <option value="Semi-Aggressive">Semi-Aggressive</option>
            <option value="Aggressive">Aggressive</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-label font-semibold text-[#3F4947] mb-1">Fits Tank Up To</label>
          <select
            value={maxTankLitres}
            onChange={(e) => setMaxTankLitres(Number(e.target.value))}
            className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
          >
            <option value={500}>Any Tank Size</option>
            <option value={25}>Nano (≤ 25 Litres)</option>
            <option value={50}>Medium (≤ 50 Litres)</option>
            <option value={100}>Community (≤ 100 Litres)</option>
            <option value={250}>Large (≤ 250 Litres)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-label font-semibold text-[#3F4947] mb-1">Brand</label>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
          >
            <option value="all">All Brands</option>
            {allBrands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-label font-semibold text-[#3F4947] mb-1">Minimum Rating</label>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
          >
            <option value={0}>All Ratings</option>
            <option value={4.5}>4.5★ &amp; above</option>
            <option value={4.8}>4.8★ &amp; above</option>
          </select>
        </div>
      </div>

      <div className="border-t border-[#E8F1EF] pt-4">
        <label className="flex items-center gap-2 text-sm font-label font-semibold text-[#191C1C] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="rounded accent-[#004E47]"
          />
          <span>In Stock Only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div>
      {/* Stitch Catalog Header Banner */}
      <section className="bg-[#F0F6F5] border-b border-[#BEC9C6] py-8">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 space-y-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs font-label font-semibold text-[#3F4947]">
            <Link href="/" className="hover:text-[#004E47]">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#191C1C]">Product Catalog &amp; Filters</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-headline font-bold text-2xl sm:text-[34px] text-[#191C1C]">
                {selectedCategory !== "all"
                  ? tText(
                      categories.find((c) => c.slug === selectedCategory)?.name ?? {
                        en: "Aquarium Product Catalog",
                        te: "అక్వేరియం కేటలాగ్",
                      },
                      lang
                    )
                  : lang === "te"
                  ? "అన్ని అక్వేరియం ఉత్పత్తులు"
                  : "Aquarium Product Catalog"}
              </h1>
              <p className="font-body text-sm text-[#3F4947] mt-1 max-w-2xl">
                Browse quarantined freshwater &amp; marine fish, live aquatic plants, rimless tanks, and precision filtration.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#004E47] text-white font-label text-xs font-semibold"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>
              <span className="font-label text-xs font-semibold text-[#3F4947]">
                Showing <span className="font-mono text-[#004E47] tabular-nums">{filteredProducts.length}</span> items
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#BEC9C6] rounded-xl p-5 sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto">
            {FiltersPanel}
          </aside>

          <div className="lg:col-span-9 space-y-6">
            {/* Active Chips + Sort + Grid/List Toolbar */}
            <div className="bg-white border border-[#BEC9C6] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.length === 0 ? (
                  <span className="font-label text-xs font-semibold text-[#3F4947]">
                    Showing all categories
                  </span>
                ) : (
                  <>
                    {activeChips.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold"
                      >
                        {chip}
                      </span>
                    ))}
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="font-label text-xs font-semibold text-[#004E47] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <label htmlFor="shop-sort-select" className="font-label text-xs font-semibold text-[#3F4947]">
                  Sort by:
                </label>
                <select
                  id="shop-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-1.5 text-sm font-label font-semibold text-[#191C1C]"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>

                <div className="inline-flex rounded-lg bg-[#F0F6F5] border border-[#BEC9C6] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-md cursor-pointer ${
                      viewMode === "grid" ? "bg-[#123E46] text-white" : "text-[#3F4947]"
                    }`}
                    aria-label="Grid view"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-md cursor-pointer ${
                      viewMode === "list" ? "bg-[#123E46] text-white" : "text-[#3F4947]"
                    }`}
                    aria-label="List view"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#BEC9C6] p-10 text-center space-y-3">
                <SearchX className="w-10 h-10 text-[#3F4947] mx-auto" />
                <h3 className="font-headline font-semibold text-lg text-[#191C1C]">
                  No matching aquarium products found
                </h3>
                <p className="text-sm text-[#3F4947]">
                  Try adjusting your price range, tank size, or clearing active filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-2.5 rounded-full bg-[#004E47] text-white hover:bg-[#17675F] font-label text-sm font-semibold cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} layout="grid" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} layout="list" />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 z-10">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F0F6F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}
    </div>
  );
}

function ShopCatalogKeyed() {
  const sp = useSearchParams();
  return <ShopCatalogInner key={sp.toString()} searchParams={sp} />;
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-sm text-[#3F4947]">Loading Sea Land Aquarium catalog...</div>}>
      <ShopCatalogKeyed />
    </Suspense>
  );
}
