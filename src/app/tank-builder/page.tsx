"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Wrench,
  Sparkles,
  ShoppingCart,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPaise, tText } from "@/lib/format";
import type { Product, ProductVariant } from "@/types/aquarium";

type TankSizeKey = "nano" | "standard" | "showpiece";
type HabitatStyleKey = "planted" | "iwagumi" | "marine";

interface KitLineItem {
  role: string;
  product: Product;
  variant: ProductVariant;
}

const SIZE_CONFIGS: {
  key: TankSizeKey;
  badge: string;
  title: string;
  dimensions: string;
  tankProductId: string;
  tankVariantId: string;
  filterProductId?: string;
  filterVariantId?: string;
  lightProductId: string;
  lightVariantId: string;
  heaterProductId: string;
  heaterVariantId: string;
  soilVariantId: string;
}[] = [
  {
    key: "nano",
    badge: "25 Litres • 1.2 ft",
    title: "Nano Desktop Cube",
    dimensions: "35 × 25 × 28 cm (Tank + HOB Filter)",
    tankProductId: "prod-rimless-starter-kit",
    tankVariantId: "var-kit-25l",
    lightProductId: "prod-wrgb-led",
    lightVariantId: "var-led-45",
    heaterProductId: "prod-quartz-heater",
    heaterVariantId: "var-ht-50",
    soilVariantId: "var-soil-3l",
  },
  {
    key: "standard",
    badge: "45 Litres • 1.5 ft",
    title: "Standard 45P Rimless",
    dimensions: "45 × 30 × 34 cm (Low-Iron Glass)",
    tankProductId: "prod-rimless-starter-kit",
    tankVariantId: "var-kit-45l",
    filterProductId: "prod-canister-filter",
    filterVariantId: "var-can-800",
    lightProductId: "prod-wrgb-led",
    lightVariantId: "var-led-45",
    heaterProductId: "prod-quartz-heater",
    heaterVariantId: "var-ht-50",
    soilVariantId: "var-soil-3l",
  },
  {
    key: "showpiece",
    badge: "90–120L Class • Pro Gear",
    title: "Showpiece Aquascape / Reef",
    dimensions: "90 × 40 × 36 cm Compatible Pro Kit",
    tankProductId: "prod-rimless-starter-kit",
    tankVariantId: "var-kit-45l",
    filterProductId: "prod-canister-filter",
    filterVariantId: "var-can-1200",
    lightProductId: "prod-wrgb-led",
    lightVariantId: "var-led-60",
    heaterProductId: "prod-quartz-heater",
    heaterVariantId: "var-ht-100",
    soilVariantId: "var-soil-9l",
  },
];

const STYLE_CONFIGS: {
  key: HabitatStyleKey;
  title: string;
  subtitle: string;
  image: string;
}[] = [
  {
    key: "planted",
    title: "Low-Tech Planted",
    subtitle: "Anubias on Driftwood, Volcanic Aquasoil, Peaceful Fish",
    image: "/images/cat-plants.svg",
  },
  {
    key: "iwagumi",
    title: "Nature Iwagumi",
    subtitle: "Aquasoil, Pressurized CO2 Regulator, Red Cherry Shrimp",
    image: "/images/cat-substrate.svg",
  },
  {
    key: "marine",
    title: "Marine Nano Reef",
    subtitle: "Zoanthid Coral Frag, 5-in-1 Test Kit, Ocellaris Clownfish",
    image: "/images/cat-corals.svg",
  },
];

function resolveVariant(
  products: Product[],
  productId: string,
  variantId: string
): { product: Product; variant: ProductVariant } | null {
  const product = products.find((p) => p.id === productId);
  const variant = product?.variants.find((v) => v.id === variantId) ?? product?.variants[0];
  if (!product || !variant) return null;
  return { product, variant };
}

export default function TankBuilderPage() {
  const { lang, products, addToCart, showToast } = useStore();
  const [selectedSize, setSelectedSize] = useState<TankSizeKey>("standard");
  const [selectedStyle, setSelectedStyle] = useState<HabitatStyleKey>("planted");
  const [kitAdded, setKitAdded] = useState(false);

  const sizeConfig = SIZE_CONFIGS.find((s) => s.key === selectedSize) ?? SIZE_CONFIGS[1];
  const styleConfig = STYLE_CONFIGS.find((s) => s.key === selectedStyle) ?? STYLE_CONFIGS[0];

  const kitItems: KitLineItem[] = useMemo(() => {
    const list: KitLineItem[] = [];
    const pushItem = (role: string, productId: string, variantId: string) => {
      const resolved = resolveVariant(products, productId, variantId);
      if (resolved) list.push({ role, ...resolved });
    };

    pushItem("Aquarium Tank", sizeConfig.tankProductId, sizeConfig.tankVariantId);
    if (sizeConfig.filterProductId && sizeConfig.filterVariantId) {
      pushItem("Filtration", sizeConfig.filterProductId, sizeConfig.filterVariantId);
    }
    pushItem("Lighting", sizeConfig.lightProductId, sizeConfig.lightVariantId);
    pushItem("Temperature", sizeConfig.heaterProductId, sizeConfig.heaterVariantId);

    if (selectedStyle === "planted") {
      pushItem("Substrate & Hardscape", "prod-aquasoil", sizeConfig.soilVariantId);
      pushItem("Live Aquatic Plant", "prod-anubias-nana", "var-anubias-wood");
      if (selectedSize === "nano") {
        pushItem("Starter Livestock", "prod-betta-halfmoon", "var-betta-m");
      } else {
        pushItem("Starter Livestock", "prod-neon-tetra", selectedSize === "showpiece" ? "var-neon-12" : "var-neon-6");
      }
    } else if (selectedStyle === "iwagumi") {
      pushItem("Substrate & CO2", "prod-aquasoil", sizeConfig.soilVariantId);
      pushItem("CO2 Injection", "prod-co2-kit", "var-co2-reg");
      pushItem("Starter Livestock", "prod-cherry-shrimp", selectedSize === "nano" ? "var-shrimp-5" : "var-shrimp-10");
    } else {
      pushItem("Water Testing", "prod-master-test-kit", "var-test-kit");
      pushItem("Water Care", "prod-aquasafe-medicine", "var-med-250");
      pushItem("Live Reef Coral", "prod-zoanthid-coral", "var-zoa-6");
      if (selectedSize !== "nano") {
        pushItem(
          "Starter Reef Fish",
          "prod-ocellaris-clownfish",
          selectedSize === "showpiece" ? "var-clown-pair" : "var-clown-single"
        );
      }
    }

    return list;
  }, [selectedSize, selectedStyle, sizeConfig, products]);

  const mrpPaise = kitItems.reduce((sum, item) => sum + item.variant.pricePaise, 0);
  const savingsPaise = Math.round(mrpPaise * 0.12);
  const finalPaise = Math.max(0, mrpPaise - savingsPaise);

  const handleAddFullKit = () => {
    kitItems.forEach((item) => {
      addToCart(item.product.id, item.variant.id, 1);
    });
    setKitAdded(true);
    showToast(`Added all ${kitItems.length} matched kit items to cart (12% bundle eligible — use SEALAND10 at checkout!)`);
  };

  const sizePriceLabel = (cfg: (typeof SIZE_CONFIGS)[number]) => {
    const resolved = resolveVariant(products, cfg.tankProductId, cfg.tankVariantId);
    return resolved ? formatPaise(resolved.variant.pricePaise) : "₹0";
  };

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#F0F6F5] border-b border-[#BEC9C6] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold">
                <Wrench className="w-3.5 h-3.5" />
                <span>Custom Aquarium Configurator</span>
              </span>
              <h1 className="font-headline font-bold text-2xl sm:text-[34px] text-[#191C1C] leading-tight">
                {lang === "te"
                  ? "ఒకే క్లిక్‌తో మీ పూర్తి అక్వేరియం కిట్ నిర్మించండి"
                  : "Build Your Complete Tank Kit in One Click"}
              </h1>
              <p className="font-body text-sm sm:text-base text-[#3F4947] max-w-2xl">
                Pick your tank size and habitat style — we automatically match compatible filtration, WRGB lighting, substrate, and livestock with a 12% full-kit bundle breakdown.
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#BEC9C6] font-label text-xs font-semibold text-[#17675F] shrink-0">
              <Sparkles className="w-4 h-4" />
              <span>Save 12% on Full Kits</span>
            </div>
          </div>
        </div>
      </section>

      {/* Builder Workspace */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Step 1 & Step 2 */}
        <div className="lg:col-span-7 space-y-8">
          {/* Step 1: Tank Size */}
          <div className="space-y-4">
            <h2 className="font-headline font-semibold text-xl text-[#191C1C]">
              1. Choose Tank Size
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              {SIZE_CONFIGS.map((cfg) => {
                const active = selectedSize === cfg.key;
                return (
                  <button
                    key={cfg.key}
                    type="button"
                    onClick={() => {
                      setSelectedSize(cfg.key);
                      setKitAdded(false);
                    }}
                    className={`text-left bg-white rounded-xl p-4 flex flex-col justify-between gap-2 transition cursor-pointer ${
                      active
                        ? "border-2 border-[#004E47] ring-2 ring-[#B5DED7]/60 shadow-xs"
                        : "border border-[#BEC9C6] hover:border-[#17675F]"
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="font-mono text-xs font-semibold text-[#17675F] block">
                        {cfg.badge}
                      </span>
                      <span className="font-headline font-semibold text-base text-[#191C1C] block">
                        {cfg.title}
                      </span>
                      <span className="font-body text-xs text-[#3F4947] block">
                        {cfg.dimensions}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-base text-[#123E46] tabular-nums pt-1">
                      {sizePriceLabel(cfg)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Habitat Style */}
          <div className="space-y-4">
            <h2 className="font-headline font-semibold text-xl text-[#191C1C]">
              2. Choose Habitat Style
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              {STYLE_CONFIGS.map((st) => {
                const active = selectedStyle === st.key;
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => {
                      setSelectedStyle(st.key);
                      setKitAdded(false);
                    }}
                    className={`text-left bg-white rounded-xl overflow-hidden flex flex-col transition cursor-pointer ${
                      active
                        ? "border-2 border-[#004E47] ring-2 ring-[#B5DED7]/60 shadow-xs"
                        : "border border-[#BEC9C6] hover:border-[#17675F]"
                    }`}
                  >
                    <div className="w-full h-28 bg-[#F0F6F5] overflow-hidden">
                      <img
                        src={st.image}
                        alt={st.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <span className="font-headline font-semibold text-base text-[#191C1C] block">
                        {st.title}
                      </span>
                      <span className="font-body text-xs text-[#3F4947] leading-relaxed block">
                        {st.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedSize === "nano" && selectedStyle === "marine" && (
            <div
              role="note"
              className="rounded-xl bg-[#FFDBCF]/70 border border-[#6C3521]/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#52220F]"
            >
              <AlertTriangle className="w-5 h-5 text-[#6C3521] shrink-0 mt-0.5" />
              <span>
                <strong>Nano Reef Livestock Guard:</strong> Ocellaris Clownfish require 75L+ tanks, so our 25L Nano Reef kit pairs coral frags + reef test gear safely without overcrowding. Switch to Standard or Showpiece to include Clownfish.
              </span>
            </div>
          )}
        </div>

        {/* Right: Complete Matched Kit Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#BEC9C6] rounded-2xl p-6 space-y-5 sticky top-28 shadow-xs">
          <div className="flex items-center justify-between gap-3 border-b border-[#E8F1EF] pb-4">
            <div>
              <span className="font-label text-xs font-semibold text-[#17675F]">
                Complete Matched Kit
              </span>
              <h2 className="font-headline font-bold text-xl text-[#191C1C]">
                {sizeConfig.badge.split("•")[0].trim()} {styleConfig.title} Kit
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-bold whitespace-nowrap">
              12% Off
            </span>
          </div>

          <ul className="space-y-2.5">
            {kitItems.map((item) => (
              <li
                key={`${item.role}-${item.product.id}`}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F0F6F5] border border-[#E8F1EF]"
              >
                <div className="min-w-0">
                  <span className="font-label text-[11px] font-bold uppercase tracking-wider text-[#17675F] block">
                    {item.role}
                  </span>
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="font-body text-sm font-medium text-[#191C1C] hover:text-[#004E47] truncate block"
                  >
                    {tText(item.product.name, lang)} ({item.variant.label})
                  </Link>
                </div>
                <span className="font-mono text-xs font-bold text-[#123E46] shrink-0 tabular-nums">
                  {formatPaise(item.variant.pricePaise)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-3 border-t border-[#BEC9C6]">
            <div className="flex items-center justify-between text-sm text-[#3F4947]">
              <span>Individual Items Total</span>
              <span className="font-mono line-through tabular-nums">{formatPaise(mrpPaise)}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-semibold text-[#17675F]">
              <span>Kit Bundle Savings (12%)</span>
              <span className="font-mono tabular-nums">-{formatPaise(savingsPaise)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E8F1EF]">
              <span className="font-title font-bold text-base text-[#191C1C]">Full Kit Estimate</span>
              <span className="font-mono font-extrabold text-xl text-[#123E46] tabular-nums">
                {formatPaise(finalPaise)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddFullKit}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white font-label text-sm font-semibold transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Add Full Kit to Cart ({kitItems.length} Items)</span>
          </button>

          {kitAdded && (
            <div className="rounded-xl bg-[#C9E6E0]/60 border border-[#17675F]/30 px-4 py-3 flex items-center justify-between gap-2 text-xs font-semibold text-[#123E46]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#17675F]" />
                <span>Kit added to cart!</span>
              </span>
              <Link href="/cart" className="inline-flex items-center gap-1 text-[#004E47] hover:underline">
                <span>View Cart &amp; Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
