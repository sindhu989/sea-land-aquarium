"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldPlus,
  Stethoscope,
  Search,
  ShoppingCart,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPaise, tText } from "@/lib/format";

type SymptomKey = "all" | "spots" | "fins" | "fuzz" | "gills" | "bloat";

interface FishCondition {
  id: string;
  sym: Exclude<SymptomKey, "all">;
  name: string;
  urgency: "Treat Today" | "Quarantine Now";
  symptoms: string;
  steps: string;
  treatmentNote: string;
  productId: string;
  variantId: string;
}

const SYMPTOM_CHIPS: { key: SymptomKey; label: string }[] = [
  { key: "all", label: "All Symptoms" },
  { key: "spots", label: "White Salt Spots" },
  { key: "fins", label: "Frayed / Rotting Fins" },
  { key: "fuzz", label: "White Cottony Fuzz" },
  { key: "gills", label: "Rapid Breathing / Flashing" },
  { key: "bloat", label: "Swollen Belly / Pineconing" },
];

const CONDITIONS: FishCondition[] = [
  {
    id: "ich",
    sym: "spots",
    name: "Ich (White Spot Disease)",
    urgency: "Treat Today",
    symptoms: "Tiny white salt-like grains on fins & body; rubbing on decor or substrate.",
    steps: "Raise temperature gradually to 28°C (1°C/hour), remove activated carbon, and maintain clean water during treatment.",
    treatmentNote: "Recommended Heater & Stress Shield",
    productId: "prod-quartz-heater",
    variantId: "var-ht-50",
  },
  {
    id: "finrot",
    sym: "fins",
    name: "Bacterial Fin Rot",
    urgency: "Treat Today",
    symptoms: "Ragged, milky-edged, or shrinking tail and pectoral fins caused by water quality stress.",
    steps: "Perform an immediate 40% dechlorinated water change, test ammonia/nitrite, and isolate severe cases.",
    treatmentNote: "Essential Water Quality Audit Kit",
    productId: "prod-master-test-kit",
    variantId: "var-test-kit",
  },
  {
    id: "fungus",
    sym: "fuzz",
    name: "Saprolegnia Fungal Fuzz",
    urgency: "Quarantine Now",
    symptoms: "White or gray cotton-like tufts on skin wounds, mouth, or torn fins.",
    steps: "Move affected fish into a bare hospital tank immediately, protect slime coat, and keep organics zeroed.",
    treatmentNote: "Slime-Coat & Dechlorinator Shield",
    productId: "prod-aquasafe-medicine",
    variantId: "var-med-250",
  },
  {
    id: "flukes",
    sym: "gills",
    name: "Gill Flukes / Ammonia Burn",
    urgency: "Treat Today",
    symptoms: "Rapid gill movement, gasping near the surface, and flashing against rocks or wood.",
    steps: "Boost surface agitation/oxygenation immediately and verify ammonia & nitrite readings before dosing.",
    treatmentNote: "Ammonia & Nitrite Diagnostic Kit",
    productId: "prod-master-test-kit",
    variantId: "var-test-kit",
  },
  {
    id: "dropsy",
    sym: "bloat",
    name: "Dropsy / Internal Bloat",
    urgency: "Quarantine Now",
    symptoms: "Swollen abdomen and raised scales resembling a pinecone when viewed from above.",
    steps: "Isolate promptly in a warm hospital tank, pause dry pellets for 48h, and stabilize osmoregulation.",
    treatmentNote: "Water Detoxifier & Slime Support",
    productId: "prod-aquasafe-medicine",
    variantId: "var-med-100",
  },
];

export default function DiseaseIdentifierPage() {
  const { lang, products, addToCart, showToast } = useStore();
  const [activeSymptom, setActiveSymptom] = useState<SymptomKey>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredConditions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return CONDITIONS.filter((c) => {
      if (activeSymptom !== "all" && c.sym !== activeSymptom) return false;
      if (q) {
        const hay = `${c.name} ${c.symptoms} ${c.steps} ${c.treatmentNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeSymptom, searchTerm]);

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#F0F6F5] border-b border-[#BEC9C6] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold">
                <ShieldPlus className="w-3.5 h-3.5" />
                <span>Symptom-to-Treatment Guide</span>
              </span>
              <h1 className="font-headline font-bold text-2xl sm:text-[34px] text-[#191C1C] leading-tight">
                {lang === "te"
                  ? "చేపల వ్యాధి గుర్తింపు & చికిత్స గైడ్"
                  : "Aquarium Fish Disease Identifier"}
              </h1>
              <p className="font-body text-sm sm:text-base text-[#3F4947] max-w-2xl">
                Select the symptoms you observe to identify likely fish conditions, immediate quarantine steps, and verified water-care hardware or treatments.
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#BEC9C6] font-label text-xs font-semibold text-[#17675F] shrink-0">
              <Stethoscope className="w-4 h-4" />
              <span>Vet-Reviewed Care</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/learn"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              Beginner Guides
            </Link>
            <Link
              href="/calculators"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              Tank Calculators
            </Link>
            <Link
              href="/tank-builder"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              Tank Builder
            </Link>
            <span className="px-4 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold">
              Disease Identifier
            </span>
            <Link
              href="/help"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              DOA &amp; Help
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6 py-10 space-y-8">
        {/* Symptom Selector */}
        <div
          id="symptoms"
          className="bg-white border border-[#BEC9C6] rounded-2xl p-6 space-y-4 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-headline font-semibold text-xl text-[#191C1C]">
              Select Observed Symptoms
            </h2>
            <div className="flex items-center gap-3">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#3F4947] absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  aria-label="Search symptoms or conditions"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Ich, fin rot, bloat..."
                  className="rounded-full border border-[#BEC9C6] bg-[#F0F6F5] pl-9 pr-4 py-1.5 text-sm text-[#191C1C] focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveSymptom("all");
                  setSearchTerm("");
                }}
                className="font-label text-xs font-semibold text-[#004E47] hover:underline whitespace-nowrap cursor-pointer"
              >
                Show All Conditions
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {SYMPTOM_CHIPS.map((chip) => {
              const active = activeSymptom === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setActiveSymptom(chip.key)}
                  className={`px-4 py-2 rounded-full font-label text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-[#004E47] text-white"
                      : "bg-[#E8F1EF] text-[#191C1C] hover:bg-[#B5DED7]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Matched Conditions Grid */}
        {filteredConditions.length === 0 ? (
          <div className="bg-white border border-[#BEC9C6] rounded-2xl p-10 text-center space-y-2">
            <p className="font-headline font-semibold text-lg text-[#191C1C]">
              No matching conditions found for &ldquo;{searchTerm}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveSymptom("all");
                setSearchTerm("");
              }}
              className="px-5 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Symptom Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredConditions.map((cond) => {
              const prod = products.find((p) => p.id === cond.productId);
              const variant =
                prod?.variants.find((v) => v.id === cond.variantId) ?? prod?.variants[0];
              const isQuarantine = cond.urgency === "Quarantine Now";

              return (
                <article
                  key={cond.id}
                  className="bg-white border border-[#BEC9C6] rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-xs font-bold whitespace-nowrap ${
                          isQuarantine
                            ? "bg-[#FFDAD6] text-[#93000A]"
                            : "bg-[#FFDBCF] text-[#52220F]"
                        }`}
                      >
                        {cond.urgency}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#3F4947]">
                        {cond.treatmentNote}
                      </span>
                    </div>

                    <h3 className="font-headline font-bold text-lg text-[#191C1C]">
                      {cond.name}
                    </h3>
                    <p className="font-body text-xs sm:text-sm text-[#3F4947] leading-relaxed">
                      <strong className="text-[#123E46]">Symptoms:</strong> {cond.symptoms}
                    </p>
                    <p className="font-body text-sm text-[#191C1C] leading-relaxed">
                      <strong className="text-[#123E46]">Action:</strong> {cond.steps}
                    </p>
                  </div>

                  {prod && variant && (
                    <div className="pt-4 border-t border-[#E8F1EF] space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${prod.slug}`}
                          className="font-label text-xs font-semibold text-[#17675F] hover:underline leading-snug"
                        >
                          {tText(prod.name, lang)} ({variant.label})
                        </Link>
                        <span className="font-mono font-bold text-base text-[#123E46] shrink-0 tabular-nums">
                          {formatPaise(variant.pricePaise)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(prod.id, variant.id, 1);
                          showToast(`Added "${prod.name.en}" to cart`);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white font-label text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add Treatment to Cart</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Quarantine Disclaimer */}
        <div className="rounded-2xl bg-[#FFDBCF]/60 border border-[#6C3521]/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#52220F]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#6C3521] shrink-0 mt-0.5" />
            <span>
              <strong>Arrived sick or lethargic within 2 hours?</strong> Do not dose medications before documenting sealed-bag photos — file an instant DOA / Live Arrival claim first.
            </span>
          </div>
          <Link
            href="/account"
            className="inline-flex items-center gap-1 font-label text-xs font-bold text-[#6C3521] hover:underline shrink-0"
          >
            <span>File DOA Claim</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
