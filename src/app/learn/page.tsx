"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  Globe,
  Calculator,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import { BEGINNER_GUIDES, FAQ_ITEMS } from "@/data/guides";
import { useStore } from "@/context/StoreContext";
import { tText } from "@/lib/format";

export default function LearnPage() {
  const { lang, toggleLang } = useStore();
  const [activeGuideId, setActiveGuideId] = useState(
    BEGINNER_GUIDES[1]?.id ?? BEGINNER_GUIDES[0].id
  );

  // Quick Tank Volume, Heater & Filter calculator state (Stitch Section 2)
  const [lenCm, setLenCm] = useState(60);
  const [widCm, setWidCm] = useState(30);
  const [hgtCm, setHgtCm] = useState(36);

  const safeL = Math.max(10, lenCm || 0);
  const safeW = Math.max(10, widCm || 0);
  const safeH = Math.max(10, hgtCm || 0);
  const litres = (safeL * safeW * safeH) / 1000;
  const heaterWatts = Math.max(25, Math.ceil((litres * 1.1) / 25) * 25);
  const filterLph = Math.round(litres * 6);
  const minFish = Math.max(2, Math.floor(litres / 5.5));
  const maxFish = Math.max(minFish + 1, Math.floor(litres / 4.2));

  const selectedGuide =
    BEGINNER_GUIDES.find((g) => g.id === activeGuideId) ?? BEGINNER_GUIDES[0];

  const handleOpenGuide = (id: string) => {
    setActiveGuideId(id);
    const el = document.getElementById("guide-reader");
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="bg-[#F7FBFA] min-h-screen pb-16">
      {/* Stitch Hero Banner */}
      <section className="bg-[#F0F6F5] border-b border-[#BEC9C6] py-10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Learn, Calculate &amp; Care • EN / తెలుగు</span>
            </span>
            <h1 className="font-headline font-bold text-2xl sm:text-4xl text-[#191C1C] leading-tight">
              {lang === "te"
                ? "అక్వేరియం గైడ్స్, కాలిక్యులేటర్లు & లైవ్-అరైవల్ సహాయం"
                : "Aquarium Guides, Calculators & Live-Arrival Help"}
            </h1>
            <p className="font-body text-sm sm:text-base text-[#3F4947]">
              Everything you need to cycle your first tank, size your heater and filter accurately, and understand our 100% live-arrival guarantee.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#BEC9C6] bg-white hover:bg-[#C9E6E0] font-label text-xs sm:text-sm font-semibold text-[#123E46] cursor-pointer transition"
            >
              <Globe className="w-4 h-4 text-[#17675F]" />
              <span>{lang === "en" ? "తెలుగులో చదవండి" : "Read in English"}</span>
            </button>
            <a
              href="#guides"
              className="px-4 py-2 rounded-full bg-[#004E47] text-white hover:bg-[#17675F] font-label text-xs sm:text-sm font-semibold whitespace-nowrap transition"
            >
              Beginner Guides
            </a>
            <a
              href="#calculators"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] font-label text-xs sm:text-sm font-semibold whitespace-nowrap transition"
            >
              Tank Calculators
            </a>
            <a
              href="#guarantee"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] font-label text-xs sm:text-sm font-semibold whitespace-nowrap transition"
            >
              DOA Guarantee
            </a>
          </div>
        </div>
      </section>

      {/* Section 1: Beginner Guides (6 Cards + Active Reader) */}
      <section id="guides" className="max-w-7xl mx-auto px-4 lg:px-6 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-headline font-bold text-2xl text-[#191C1C]">Beginner Guides</h2>
            <p className="font-body text-sm text-[#3F4947]">
              Step-by-step care playbooks written by our aquaculture team.
            </p>
          </div>
          <span className="font-label text-xs font-semibold text-[#17675F]">
            {BEGINNER_GUIDES.length} Essential P1 Guides
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {BEGINNER_GUIDES.map((g) => {
            const active = g.id === selectedGuide.id;
            return (
              <article
                key={g.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition ${
                  active
                    ? "bg-white border-[#004E47] ring-2 ring-[#C9E6E0] shadow-sm"
                    : "bg-white border-[#BEC9C6] hover:border-[#17675F]"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-[11px] font-semibold">
                      {g.level}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#3F4947]">
                      <Clock className="w-3.5 h-3.5" /> {g.readMinutes} min read
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-base text-[#191C1C] leading-snug">
                    {tText(g.title, lang)}
                  </h3>
                  <p className="font-body text-sm text-[#3F4947] leading-relaxed">
                    {tText(g.summary, lang)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenGuide(g.id)}
                  className={`self-start px-4 py-1.5 rounded-full font-label text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#004E47] text-white"
                      : "bg-[#E8F1EF] text-[#191C1C] hover:bg-[#B5DED7]"
                  }`}
                >
                  {active ? "Reading Below" : "Read Guide"}
                </button>
              </article>
            );
          })}
        </div>

        {/* Active Guide Reader */}
        <article
          id="guide-reader"
          className="bg-white border border-[#BEC9C6] rounded-xl p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8F1EF] pb-3">
            <h3 className="font-headline font-bold text-xl text-[#123E46]">
              {tText(selectedGuide.title, lang)}
            </h3>
            <span className="font-mono text-xs font-semibold text-[#17675F]">
              {selectedGuide.readMinutes} min read • {selectedGuide.level}
            </span>
          </div>

          <p className="font-body text-sm sm:text-base text-[#3F4947] bg-[#F7FBFA] border border-[#E8F1EF] rounded-xl p-4">
            {tText(selectedGuide.summary, lang)}
          </p>

          <div className="space-y-4">
            {selectedGuide.sections.map((sec) => (
              <div key={sec.heading.en} className="space-y-1.5">
                <h4 className="font-headline font-bold text-base text-[#191C1C]">
                  {tText(sec.heading, lang)}
                </h4>
                <p className="font-body text-sm sm:text-base text-[#3F4947] leading-relaxed max-w-3xl">
                  {tText(sec.body, lang)}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Section 2: Interactive Tank Calculator & Live-Arrival Guarantee */}
      <section id="calculators" className="bg-[#F0F6F5] border-y border-[#BEC9C6] py-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 space-y-6">
          <div>
            <h2 className="font-headline font-bold text-2xl text-[#191C1C]">Aquarium Calculators</h2>
            <p className="font-body text-sm text-[#3F4947]">
              Calculate exact tank volume, safe fish stocking, heater wattage, and filter turnover in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Tank Volume, Heater & Filter Quick Calculator */}
            <article className="bg-white border border-[#BEC9C6] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline font-bold text-lg text-[#191C1C] flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-[#004E47]" />
                    <span>Tank Volume, Heater &amp; Filter</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold">
                    Centimeters
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-[#3F4947]">Length (cm)</span>
                    <input
                      type="number"
                      min={10}
                      value={lenCm}
                      onChange={(e) => setLenCm(Number(e.target.value))}
                      className="rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 font-mono text-sm font-semibold text-[#191C1C]"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-[#3F4947]">Width (cm)</span>
                    <input
                      type="number"
                      min={10}
                      value={widCm}
                      onChange={(e) => setWidCm(Number(e.target.value))}
                      className="rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 font-mono text-sm font-semibold text-[#191C1C]"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-[#3F4947]">Height (cm)</span>
                    <input
                      type="number"
                      min={10}
                      value={hgtCm}
                      onChange={(e) => setHgtCm(Number(e.target.value))}
                      className="rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 font-mono text-sm font-semibold text-[#191C1C]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E8F1EF]">
                  <div className="bg-[#F0F6F5] rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-[#3F4947]">Gross Volume</p>
                    <p className="font-mono text-xl font-bold text-[#123E46] tabular-nums mt-0.5">
                      {litres.toFixed(1)} L
                    </p>
                  </div>
                  <div className="bg-[#F0F6F5] rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-[#3F4947]">Heater Needed</p>
                    <p className="font-mono text-xl font-bold text-[#17675F] tabular-nums mt-0.5">
                      {heaterWatts} W
                    </p>
                  </div>
                  <div className="bg-[#F0F6F5] rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-[#3F4947]">Filter Flow (6x)</p>
                    <p className="font-mono text-xl font-bold text-[#123E46] tabular-nums mt-0.5">
                      {filterLph} L/h
                    </p>
                  </div>
                  <div className="bg-[#F0F6F5] rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-[#3F4947]">Safe Stocking</p>
                    <p className="font-mono text-base sm:text-lg font-bold text-[#17675F] tabular-nums mt-0.5">
                      {minFish}–{maxFish} small fish
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Link
                  href="/calculators"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#004E47] hover:underline"
                >
                  <span>Open Full 4-Calculator Suite (Inches, Bio-load &amp; Marine)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>

            {/* Live-Arrival Guarantee & Packing Card */}
            <article
              id="guarantee"
              className="bg-[#123E46] text-white rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B5DED7] text-[#123E46] font-label text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>100% Live-Arrival Guarantee</span>
                </span>
                <h3 className="font-headline font-bold text-xl text-white">
                  How We Pack &amp; Protect Live Fish
                </h3>
                <p className="font-body text-sm text-[#B5DED7] leading-relaxed">
                  Every livestock order is fasted 24 hours, double-bagged with pure medical oxygen and stress-guard water, and shipped in insulated EPS boxes with seasonal heat/cool packs.
                </p>
              </div>

              <ul className="space-y-2.5 border-t border-[#17675F] pt-4 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B5DED7] shrink-0" />
                  <span>14-day mandatory quarantine before dispatch</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B5DED7] shrink-0" />
                  <span>2-hour DOA claim window from delivery timestamp</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B5DED7] shrink-0" />
                  <span>Choose instant replacement, store credit, or full refund</span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/help"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#123E46] hover:bg-[#B5DED7] font-label text-xs font-bold transition"
                >
                  <span>View 4-Step Packing &amp; Store Policies</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: Frequently Asked Questions */}
      <section id="faq" className="max-w-7xl mx-auto px-4 lg:px-6 pt-12 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-headline font-bold text-2xl text-[#191C1C] flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#004E47]" />
              <span>Frequently Asked Questions</span>
            </h2>
            <p className="font-body text-sm text-[#3F4947]">
              Clear answers on live delivery, acclimation, and DOA claims.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#17675F]">
            Support: +91 40 4812 9000
          </span>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => (
            <details
              key={item.q.en}
              open={idx === 0}
              className="bg-white border border-[#BEC9C6] rounded-xl p-4 sm:p-5"
            >
              <summary className="font-headline font-semibold text-sm sm:text-base text-[#191C1C] cursor-pointer">
                {tText(item.q, lang)}
              </summary>
              <p className="font-body text-sm text-[#3F4947] pt-2.5 leading-relaxed max-w-3xl">
                {tText(item.a, lang)}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
