"use client";

import React, { use, useMemo, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  ShoppingCart,
  Star,
  Heart,
  ZoomIn,
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  Package,
  ChevronRight,
  Thermometer,
  Droplets,
  Ruler,
  Info,
} from "lucide-react";
import { PACKING_STEPS } from "@/data/guides";
import { useStore } from "@/context/StoreContext";
import { calcDiscountPercent, formatPaise, tText } from "@/lib/format";
import { ui } from "@/data/i18n";
import { ProductCard } from "@/components/ProductCard";

type DetailTab = "care" | "shipping" | "reviews";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { lang, products, categories, addToCart, wishlists, toggleWishlistItem, showToast } = useStore();
  const product = products.find((p) => p.slug === slug);

  const [selectedVariantId, setSelectedVariantId] = useState(product?.variants[0]?.id ?? "");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [showPackingModal, setShowPackingModal] = useState(false);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>("care");
  const [excludedBundleIds, setExcludedBundleIds] = useState<string[]>([]);
  const [selectedCompatKey, setSelectedCompatKey] = useState("");
  const [priceAlertActive, setPriceAlertActive] = useState(false);

  const [extraReviews, setExtraReviews] = useState<NonNullable<typeof product>["reviews"]>([]);
  const [newReviewTitle, setNewReviewTitle] = useState("");
  const [newReviewComment, setNewReviewComment] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);

  const variant = useMemo(
    () => product?.variants.find((v) => v.id === selectedVariantId) ?? product?.variants[0],
    [product, selectedVariantId]
  );

  if (!product || !variant) return notFound();

  const reviews = [...extraReviews, ...product.reviews];
  const displayReviewCount = product.reviewCount + extraReviews.length;

  const categoryObj = categories.find((c) => c.slug === product.category);
  const discount = calcDiscountPercent(variant.mrpPaise, variant.pricePaise);
  const savingsPaise = Math.max(0, variant.mrpPaise - variant.pricePaise);
  const defaultWishlist = wishlists[0];
  const isWishlisted = defaultWishlist?.productIds.includes(product.id);
  const companionCategories = new Set(["aquatic-plants", "fish-food", "lighting", "aquariums-tanks"]);
  const otherProducts = products.filter((p) => p.id !== product.id);
  const companionProducts = [
    ...otherProducts.filter((p) => companionCategories.has(p.category)),
    ...otherProducts.filter((p) => !companionCategories.has(p.category)),
  ].slice(0, 4);

  const bundleItems = [
    { product, variant },
    ...companionProducts
      .slice(0, 2)
      .filter((cp) => cp.variants[0] && cp.variants[0].stock > 0)
      .map((cp) => ({ product: cp, variant: cp.variants[0] })),
  ];
  const checkedBundleItems = bundleItems.filter((b) => !excludedBundleIds.includes(b.product.id));
  const bundleTotalPaise = checkedBundleItems.reduce((sum, b) => sum + b.variant.pricePaise, 0);

  const compatOptions = product.species
    ? [
        ...product.species.compatibleWith.map((name) => ({
          key: `ok-${name}`,
          label: `${name} (Compatible)`,
          ok: true,
          badge: "Compatible",
          note: `${name} shares compatible water parameters and temperament with ${tText(product.name, lang)} (${product.species?.tempRange}, pH ${product.species?.pHRange}).`,
        })),
        ...product.species.cautionWith.map((name) => ({
          key: `caution-${name}`,
          label: `${name} (Monitor)`,
          ok: false,
          badge: "Use Caution",
          note: `Keep ${name} under observation — provide plenty of plant cover and at least a ${product.species?.minTankLitres}L tank.`,
        })),
        ...product.species.incompatibleWith.map((name) => ({
          key: `bad-${name}`,
          label: `${name} (Conflict Risk)`,
          ok: false,
          badge: "Incompatible",
          note: `Do not house ${name} together with ${tText(product.name, lang)} due to aggression, fin nipping, or water parameter mismatch.`,
        })),
      ]
    : [];
  const activeCompat = compatOptions.find((o) => o.key === selectedCompatKey) ?? compatOptions[0] ?? null;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewTitle.trim() || !newReviewComment.trim()) return;
    setExtraReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: "Verified Hobbyist",
        city: "Hyderabad",
        rating: newReviewRating,
        date: new Date().toISOString().slice(0, 10),
        verifiedPurchase: true,
        title: newReviewTitle.trim(),
        comment: newReviewComment.trim(),
      },
      ...prev,
    ]);
    setNewReviewTitle("");
    setNewReviewComment("");
    showToast("Review published!");
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-6 space-y-8 pb-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-label font-semibold text-[#3F4947]">
          <Link href="/" className="hover:text-[#004E47]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          {categoryObj && (
            <>
              <Link href={`/shop?category=${categoryObj.slug}`} className="hover:text-[#004E47]">
                {tText(categoryObj.name, lang)}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
            </>
          )}
          <span className="text-[#191C1C] truncate">{tText(product.name, lang)}</span>
        </nav>

        {/* Product Hero Split */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div
              onClick={() => setZoomed((z) => !z)}
              className="relative h-96 sm:h-[440px] rounded-xl overflow-hidden bg-white border border-[#BEC9C6] cursor-zoom-in group"
            >
              <img
                src={product.images[activeImageIdx] ?? product.images[0]}
                alt={tText(product.name, lang)}
                className={`w-full h-full object-cover transition duration-500 ${
                  zoomed ? "scale-150" : "group-hover:scale-105"
                }`}
              />
              <span className="absolute bottom-3 right-3 bg-[#123E46]/85 text-white text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-1.5">
                <ZoomIn className="w-3.5 h-3.5" />
                {zoomed ? "Click to Reset" : "Click to Zoom"}
              </span>
              {product.hasVideo && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowVideoPreview(true);
                  }}
                  className="absolute bottom-3 left-3 bg-white/95 hover:bg-white text-[#123E46] text-xs font-label font-semibold px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4 text-[#004E47]" />
                  <span>Batch Video Preview</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(idx);
                    setZoomed(false);
                  }}
                  className={`rounded-lg overflow-hidden cursor-pointer ${
                    activeImageIdx === idx
                      ? "border-2 border-[#004E47]"
                      : "border border-[#BEC9C6] hover:border-[#17675F]"
                  }`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-24 object-cover bg-white" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {categoryObj && (
                <span className="px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold">
                  {tText(categoryObj.name, lang)}
                </span>
              )}
              {product.flags.isLiveAnimal && product.batchCode ? (
                <span className="px-3 py-1 rounded-full bg-[#B5DED7] text-[#123E46] font-label text-xs font-semibold inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Quarantined 14 Days • {product.batchCode}
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-[#B5DED7] text-[#123E46] font-label text-xs font-semibold">
                  SKU {variant.sku}
                </span>
              )}
              {variant.stock <= 4 && variant.stock > 0 && (
                <span className="px-3 py-1 rounded-full bg-[#FFDBCF] text-[#52220F] font-label text-xs font-semibold">
                  Only {variant.stock} left in batch
                </span>
              )}
            </div>

            <div>
              <h1 className="font-headline font-bold text-2xl sm:text-[34px] text-[#191C1C] leading-tight">
                {tText(product.name, lang)}
              </h1>
              {product.species && (
                <p className="text-sm italic text-[#3F4947] mt-1">
                  {product.species.scientificName} • {product.species.family}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 text-[#17675F]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#17675F] text-[#17675F]" />
                ))}
              </div>
              <span className="font-label text-sm font-semibold text-[#191C1C] tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="font-body text-sm text-[#3F4947]">
                ({displayReviewCount} verified aquarist reviews)
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono font-bold text-3xl text-[#123E46] tabular-nums">
                {formatPaise(variant.pricePaise)}
              </span>
              {discount > 0 && (
                <>
                  <span className="font-mono text-sm text-[#3F4947] line-through tabular-nums">
                    {formatPaise(variant.mrpPaise)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFDBCF] text-[#52220F] font-label text-xs font-semibold">
                    Save {discount}% ({formatPaise(savingsPaise)})
                  </span>
                </>
              )}
              <span className="text-xs text-[#3F4947]">
                HSN {product.taxClassHsn} •{" "}
                {product.gstRatePercent === 0 ? "0% GST" : `${product.gstRatePercent}% GST`}
              </span>
            </div>

            <p className="font-body text-base text-[#3F4947] leading-relaxed max-w-prose">
              {tText(product.longDesc, lang)}
            </p>

            {/* Variants */}
            <div>
              <p className="text-xs font-label font-semibold uppercase tracking-wider text-[#3F4947] mb-2">
                Select Size / Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const active = v.id === variant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-4 py-2 rounded-full border text-sm font-label font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#123E46] text-white border-[#123E46]"
                          : "bg-white text-[#191C1C] border-[#BEC9C6] hover:border-[#17675F]"
                      }`}
                    >
                      <span>{v.label}</span>
                      <span className={`ml-2 font-mono text-xs ${active ? "text-[#B5DED7]" : "text-[#3F4947]"}`}>
                        {formatPaise(v.pricePaise)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Qty + Add to Cart + Wishlist */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center rounded-full border border-[#BEC9C6] bg-white px-2 py-1 gap-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full hover:bg-[#C9E6E0] font-label font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="font-mono text-sm font-semibold w-6 text-center tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(variant.stock, q + 1))}
                  className="w-8 h-8 rounded-full hover:bg-[#C9E6E0] font-label font-bold cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={variant.stock <= 0}
                onClick={() => addToCart(product.id, variant.id, qty)}
                className="flex-1 min-w-48 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#004E47] hover:bg-[#17675F] disabled:bg-[#D5E5E2] text-white font-label text-sm font-semibold transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{variant.stock > 0 ? ui("addToCart", lang) : ui("outOfStock", lang)}</span>
              </button>

              {defaultWishlist && (
                <button
                  type="button"
                  onClick={() => toggleWishlistItem(defaultWishlist.id, product.id)}
                  className="w-12 h-12 rounded-full border border-[#BEC9C6] bg-white hover:bg-[#C9E6E0] flex items-center justify-center cursor-pointer"
                  aria-label="Save to wishlist"
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? "fill-[#BA1A1A] text-[#BA1A1A]" : "text-[#191C1C]"}`} />
                </button>
              )}
            </div>

            {/* Species & Tank Care Specifications Card */}
            {product.species && (
              <div className="bg-white border border-[#BEC9C6] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title font-semibold text-base text-[#191C1C]">
                    Species &amp; Tank Care Specifications
                  </h2>
                  <span className="text-xs font-label font-semibold bg-[#E8F1EF] text-[#123E46] px-2.5 py-1 rounded-full">
                    {product.species.legalStatus} • {product.species.origin}
                  </span>
                </div>
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="text-xs font-label font-semibold text-[#3F4947] flex items-center gap-1">
                      <Ruler className="w-3 h-3 text-[#17675F]" /> Min Tank Size
                    </dt>
                    <dd className="font-title font-semibold text-[#191C1C] mt-0.5">
                      {product.species.minTankLitres} Litres
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-label font-semibold text-[#3F4947] flex items-center gap-1">
                      <Thermometer className="w-3 h-3 text-[#17675F]" /> Temperature
                    </dt>
                    <dd className="font-mono font-semibold text-[#191C1C] mt-0.5">
                      {product.species.tempRange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-label font-semibold text-[#3F4947] flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-[#17675F]" /> Water pH
                    </dt>
                    <dd className="font-mono font-semibold text-[#191C1C] mt-0.5">
                      {product.species.pHRange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-label font-semibold text-[#3F4947]">Care Level</dt>
                    <dd className="font-title font-semibold text-[#17675F] mt-0.5">{product.species.careLevel}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-label font-semibold text-[#3F4947]">Temperament</dt>
                    <dd className="font-title font-semibold text-[#191C1C] mt-0.5">{product.species.temperament}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-label font-semibold text-[#3F4947]">Adult Size &amp; Reef-Safe</dt>
                    <dd className="font-title font-semibold text-[#191C1C] mt-0.5">
                      {product.species.adultSizeCm} cm • {product.species.reefSafe}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {product.medicine && (
              <div className="p-4 rounded-xl bg-[#FFDBCF]/60 border border-[#BEC9C6] flex items-start gap-2.5 text-xs text-[#52220F]">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Dosage: {product.medicine.dosage}</p>
                  <p className="mt-0.5">{product.medicine.useCase} • Not returnable once opened.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stitch Pill Tabs Section: Care Guide & Compatibility / Shipping & Live Guarantee / Reviews */}
      <section className="bg-[#F0F6F5] border-y border-[#BEC9C6] py-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex flex-wrap gap-2.5 border-b border-[#BEC9C6] pb-4 mb-6" role="tablist">
            {(
              [
                ["care", product.species ? "Care Guide & Tankmates" : product.equipment ? "Specs & Installation" : "Details & Usage"],
                ["shipping", "Shipping & Live Guarantee"],
                ["reviews", `Customer Reviews (${displayReviewCount})`],
              ] as [DetailTab, string][]
            ).map(([key, label]) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(key)}
                  className={`px-5 py-2.5 rounded-full font-label text-sm font-semibold cursor-pointer transition ${
                    active
                      ? "bg-[#004E47] text-white"
                      : "bg-white text-[#191C1C] border border-[#BEC9C6] hover:bg-[#C9E6E0]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {activeTab === "care" && (
            <div className="bg-white border border-[#BEC9C6] rounded-xl p-6 sm:p-8 space-y-6">
              {product.species ? (
                <>
                  <div className="grid md:grid-cols-2 gap-6 text-sm text-[#3F4947]">
                    <div>
                      <h3 className="font-headline font-semibold text-lg text-[#191C1C] mb-1">
                        Diet, Lifespan &amp; Group Size
                      </h3>
                      <p>
                        <strong>Diet:</strong> {product.species.diet}
                      </p>
                      <p className="mt-1">
                        <strong>Hardness:</strong> {product.species.hardness} • <strong>Lifespan:</strong> {product.species.lifespan} • <strong>Group:</strong> {product.species.groupSize}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-headline font-semibold text-lg text-[#191C1C] mb-1">
                        15-Minute Drip Acclimation
                      </h3>
                      <p>
                        Float the sealed oxygen bag for 15–20 minutes to equalize temperature, open, and slowly add tank water over 15 minutes before netting into your aquarium.
                      </p>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-[#E8F1EF] border border-[#BEC9C6]">
                      <p className="text-xs font-label font-bold uppercase text-[#004E47] flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-4 h-4" /> Compatible Tankmates
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {product.species.compatibleWith.map((s) => (
                          <span key={s} className="text-xs bg-white px-2.5 py-1 rounded-full font-medium text-[#123E46]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FFDBCF]/45 border border-[#BEC9C6]">
                      <p className="text-xs font-label font-bold uppercase text-[#6C3521] flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-4 h-4" /> Caution / Monitor
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {product.species.cautionWith.map((s) => (
                          <span key={s} className="text-xs bg-white px-2.5 py-1 rounded-full font-medium text-[#52220F]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FFDAD6]/45 border border-[#BEC9C6]">
                      <p className="text-xs font-label font-bold uppercase text-[#BA1A1A] flex items-center gap-1.5 mb-2">
                        <XCircle className="w-4 h-4" /> Incompatible
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {product.species.incompatibleWith.map((s) => (
                          <span key={s} className="text-xs bg-white px-2.5 py-1 rounded-full font-medium text-[#93000A]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : product.equipment ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-headline font-semibold text-lg text-[#191C1C]">
                      Equipment Details &amp; Installation Guide
                    </h3>
                    <button
                      type="button"
                      onClick={() => showToast(`Downloaded ${product.equipment?.manualTitle}`)}
                      className="inline-flex items-center gap-1.5 text-xs font-label font-semibold bg-[#C9E6E0] text-[#123E46] px-4 py-2 rounded-full cursor-pointer"
                    >
                      <Download className="w-4 h-4" /> Download Manual
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div className="p-3 rounded-lg bg-[#F0F6F5]">
                      <p className="text-xs text-[#3F4947]">Tank Size</p>
                      <p className="font-bold text-[#191C1C]">{product.equipment.suitableTankSize}</p>
                    </div>
                    {product.equipment.flowRateLph && (
                      <div className="p-3 rounded-lg bg-[#F0F6F5]">
                        <p className="text-xs text-[#3F4947]">Flow Rate</p>
                        <p className="font-bold text-[#191C1C]">{product.equipment.flowRateLph}</p>
                      </div>
                    )}
                    {product.equipment.powerWatts && (
                      <div className="p-3 rounded-lg bg-[#F0F6F5]">
                        <p className="text-xs text-[#3F4947]">Power</p>
                        <p className="font-bold text-[#191C1C]">{product.equipment.powerWatts}</p>
                      </div>
                    )}
                    <div className="p-3 rounded-lg bg-[#F0F6F5]">
                      <p className="text-xs text-[#3F4947]">Warranty</p>
                      <p className="font-bold text-[#191C1C]">{product.equipment.warranty}</p>
                    </div>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#3F4947]">
                    {product.equipment.installationGuide.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              ) : product.plant ? (
                <div className="grid sm:grid-cols-4 gap-4 text-sm">
                  <div className="p-4 rounded-xl bg-[#E8F1EF]">
                    <p className="text-xs text-[#3F4947]">Light Needs</p>
                    <p className="font-bold text-[#123E46]">{product.plant.lightNeeds}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#E8F1EF]">
                    <p className="text-xs text-[#3F4947]">CO2 Needs</p>
                    <p className="font-bold text-[#123E46]">{product.plant.co2Needs}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#E8F1EF]">
                    <p className="text-xs text-[#3F4947]">Growth Rate</p>
                    <p className="font-bold text-[#123E46]">{product.plant.growthRate}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#E8F1EF]">
                    <p className="text-xs text-[#3F4947]">Placement</p>
                    <p className="font-bold text-[#123E46]">{product.plant.placement}</p>
                  </div>
                </div>
              ) : product.food ? (
                <div className="space-y-2 text-sm text-[#3F4947]">
                  <p><strong>Ingredients:</strong> {product.food.ingredients}</p>
                  <p><strong>Feeding Guide:</strong> {product.food.feedingGuide}</p>
                </div>
              ) : (
                <p className="text-sm text-[#3F4947]">{tText(product.longDesc, lang)}</p>
              )}
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="bg-white border border-[#BEC9C6] rounded-xl p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-headline font-semibold text-lg text-[#191C1C]">
                    100% Live Arrival &amp; Oxygen-Packed Guarantee
                  </h3>
                  <p className="text-sm text-[#3F4947] mt-1 max-w-prose">
                    Every live fish is fasted 24 hours prior to dispatch, double-bagged with pure oxygen, and packed in insulated thermocol boxes. Free live shipping applies on orders above ₹1,499.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPackingModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold cursor-pointer"
                >
                  <Package className="w-4 h-4" /> View 4-Step Packing Protocol
                </button>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#3F4947] p-5 rounded-xl bg-white border border-[#BEC9C6]">
                    No written reviews yet for this item. Be the first verified buyer to review!
                  </p>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="p-5 rounded-xl bg-white border border-[#BEC9C6] space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-title font-semibold text-sm text-[#191C1C]">{r.author}</span>
                          <span className="text-xs text-[#3F4947]">({r.city})</span>
                          {r.verifiedPurchase && (
                            <span className="text-[11px] font-label font-semibold text-[#17675F] bg-[#E8F1EF] px-2 py-0.5 rounded-full">
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#3F4947]">{r.date}</span>
                      </div>
                      <p className="font-title font-semibold text-sm text-[#191C1C]">{r.title}</p>
                      <p className="text-sm text-[#3F4947]">{r.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="lg:col-span-5 p-5 rounded-xl bg-white border border-[#BEC9C6] space-y-3 h-fit"
              >
                <h3 className="font-title font-semibold text-base text-[#191C1C]">Write a Review</h3>
                <select
                  aria-label="Select rating stars"
                  value={newReviewRating}
                  onChange={(e) => setNewReviewRating(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                >
                  <option value={5}>5 Stars — Excellent</option>
                  <option value={4}>4 Stars — Good</option>
                  <option value={3}>3 Stars — Average</option>
                </select>
                <input
                  type="text"
                  value={newReviewTitle}
                  onChange={(e) => setNewReviewTitle(e.target.value)}
                  placeholder="Review headline"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                  required
                />
                <textarea
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  placeholder="Share livestock health, packing quality, or equipment performance..."
                  rows={3}
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-sm py-2.5 rounded-full transition cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* P2: Frequently Bought Together & Tank Compatibility Checker */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Frequently Bought Together */}
          <article className="bg-white border border-[#BEC9C6] rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline font-semibold text-xl text-[#191C1C]">
                  Frequently Bought Together
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold whitespace-nowrap">
                  Starter Pairing
                </span>
              </div>
              <div className="space-y-2">
                {bundleItems.map(({ product: bp, variant: bv }) => {
                  const checked = !excludedBundleIds.includes(bp.id);
                  return (
                    <label
                      key={bp.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#F0F6F5] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setExcludedBundleIds((prev) =>
                              prev.includes(bp.id) ? prev.filter((id) => id !== bp.id) : [...prev, bp.id]
                            )
                          }
                          className="rounded border-[#6F7977] accent-[#004E47]"
                        />
                        <span className="font-body text-sm text-[#191C1C] truncate">
                          {tText(bp.name, lang)}
                        </span>
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#123E46] shrink-0 tabular-nums">
                        {formatPaise(bv.pricePaise)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#E8F1EF]">
              <div className="flex flex-col">
                <span className="font-label text-xs text-[#3F4947]">Bundle Total</span>
                <span className="font-mono font-bold text-xl text-[#123E46] tabular-nums">
                  {formatPaise(bundleTotalPaise)}
                </span>
              </div>
              <button
                type="button"
                disabled={checkedBundleItems.length === 0}
                onClick={() => {
                  checkedBundleItems.forEach((b) => addToCart(b.product.id, b.variant.id, 1));
                  showToast(`Added ${checkedBundleItems.length} bundle items to cart`);
                }}
                className="px-5 py-2.5 rounded-full bg-[#004E47] hover:bg-[#17675F] disabled:bg-[#D5E5E2] text-white font-label text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                Add Bundle to Cart ({checkedBundleItems.length})
              </button>
            </div>
          </article>

          {/* Tank Compatibility Checker & Price Drop Alert */}
          <article className="bg-white border border-[#BEC9C6] rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline font-semibold text-xl text-[#191C1C]">
                  {product.species ? "Tank Compatibility Checker" : "Restock & Price Drop Alerts"}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const next = !priceAlertActive;
                    setPriceAlertActive(next);
                    showToast(next ? "We will notify you on price drops" : "Price drop alert turned off");
                  }}
                  className={`px-3 py-1 rounded-full border font-label text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    priceAlertActive
                      ? "bg-[#123E46] text-white border-[#123E46]"
                      : "border-[#BEC9C6] bg-[#F0F6F5] hover:bg-[#C9E6E0] text-[#191C1C]"
                  }`}
                >
                  {priceAlertActive ? "Price Drop Alert Active" : "Alert on Price Drop"}
                </button>
              </div>

              {activeCompat ? (
                <>
                  <label className="block space-y-1.5">
                    <span className="font-label text-xs font-semibold text-[#3F4947]">
                      Select existing tankmate to check
                    </span>
                    <select
                      value={activeCompat.key}
                      onChange={(e) => setSelectedCompatKey(e.target.value)}
                      className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm text-[#191C1C] focus:border-[#004E47] focus:outline-none"
                    >
                      {compatOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div
                    role="status"
                    className={`p-4 rounded-lg space-y-1 ${
                      activeCompat.ok
                        ? "bg-[#C9E6E0] text-[#123E46]"
                        : "bg-[#FFDBCF] text-[#52220F]"
                    }`}
                  >
                    <span className="font-label text-sm font-bold block">{activeCompat.badge}</span>
                    <p className="font-body text-xs leading-relaxed">{activeCompat.note}</p>
                  </div>
                </>
              ) : (
                <div className="p-4 rounded-lg bg-[#E8F1EF] text-[#123E46] space-y-1.5">
                  <span className="font-label text-sm font-bold block">Freshwater &amp; Planted Tank Ready</span>
                  <p className="font-body text-xs leading-relaxed">
                    Pair this item with live livestock from our quarantined batches. Add your tanks in MyAquariums for automated compatibility checks in cart.
                  </p>
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* Complete Your Tank Recommendations */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6 py-12 space-y-6">
        <div>
          <h2 className="font-headline font-bold text-2xl sm:text-[34px] text-[#191C1C]">
            Complete Your Tank
          </h2>
          <p className="font-body text-sm text-[#3F4947] mt-1">
            Essential plants, nutrition, and starter gear paired with your selection.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {companionProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Packing Modal */}
      {showPackingModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-[#BEC9C6]">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-lg text-[#123E46]">
                How We Pack Live Fish &amp; Corals
              </h3>
              <button
                type="button"
                onClick={() => setShowPackingModal(false)}
                className="text-sm font-label font-semibold text-[#3F4947] cursor-pointer"
              >
                Close ✕
              </button>
            </div>
            <div className="space-y-3">
              {PACKING_STEPS.map((st, idx) => (
                <div key={st.title.en} className="p-3.5 rounded-xl bg-[#F0F6F5] border border-[#BEC9C6]">
                  <p className="font-title font-semibold text-sm text-[#123E46]">
                    {idx + 1}. {tText(st.title, lang)}
                  </p>
                  <p className="text-xs text-[#3F4947] mt-1">{tText(st.detail, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Batch Video Modal */}
      {showVideoPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[#123E46] text-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#B5DED7]/25">
            <div className="flex items-center justify-between">
              <h3 className="font-title font-semibold text-base">
                Real Batch Inspection Video ({product.batchCode})
              </h3>
              <button
                type="button"
                onClick={() => setShowVideoPreview(false)}
                className="text-xs bg-white/15 px-3 py-1 rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="aspect-video rounded-xl bg-[#0c2b31] border border-white/10 relative overflow-hidden flex flex-col items-center justify-center text-center p-4">
              <img
                src={product.images[0]}
                alt="Batch video preview"
                className="absolute inset-0 w-full h-full object-cover opacity-45"
              />
              <PlayCircle className="w-12 h-12 text-[#B5DED7] relative z-10 mb-2" />
              <p className="text-sm font-semibold relative z-10">
                12-Second Shop Vat Health Clip • Cleared {product.quarantineClearedDate}
              </p>
              <p className="text-xs text-[#B5DED7] relative z-10 mt-1">
                Active swimming, clear eyes, zero fin clamping verified before sale.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
