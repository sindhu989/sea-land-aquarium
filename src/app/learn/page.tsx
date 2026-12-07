"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Globe, Calculator, ArrowRight } from "lucide-react";
import { BEGINNER_GUIDES } from "@/data/guides";
import { useStore } from "@/context/StoreContext";
import { tText } from "@/lib/format";

export default function LearnPage() {
  const { lang, toggleLang } = useStore();
  const [activeGuideId, setActiveGuideId] = useState(BEGINNER_GUIDES[0].id);

  const selectedGuide =
    BEGINNER_GUIDES.find((g) => g.id === activeGuideId) ?? BEGINNER_GUIDES[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#004E47]">
            Beginner Academy • EN / తెలుగు
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123E46] mt-1">
            {lang === "te" ? "అక్వేరియం ప్రారంభకుల మార్గదర్శి" : "Aquarium Care & Beginner Guides"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Tank setup, nitrogen cycle, first fish acclimation, feeding &amp; disease prevention.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex items-center gap-2 bg-[#123E46] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
        >
          <Globe className="w-4 h-4 text-[#B5DED7]" />
          <span>{lang === "en" ? "Read in తెలుగు" : "Switch to English"}</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          {BEGINNER_GUIDES.map((g) => {
            const active = g.id === selectedGuide.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGuideId(g.id)}
                className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                  active
                    ? "bg-[#123E46] text-white border-[#123E46] shadow-md"
                    : "bg-white text-[#123E46] border-[#BEC9C6] hover:border-[#004E47]"
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className={active ? "text-[#B5DED7] font-bold" : "text-[#004E47] font-bold"}>
                    {g.level}
                  </span>
                  <span className={`inline-flex items-center gap-1 ${active ? "text-slate-300" : "text-slate-400"}`}>
                    <Clock className="w-3 h-3" /> {g.readMinutes} min
                  </span>
                </div>
                <p className="font-bold text-sm leading-snug">{tText(g.title, lang)}</p>
              </button>
            );
          })}

          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#004E47] to-[#123E46] text-white space-y-2">
            <Calculator className="w-6 h-6 text-[#B5DED7]" />
            <h3 className="font-bold text-sm">Check Your Tank Parameters</h3>
            <p className="text-xs text-slate-200">
              Calculate exact tank litres, safe fish stocking, heater wattage &amp; filter L/hr.
            </p>
            <Link
              href="/calculators"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#B5DED7] hover:text-white pt-1"
            >
              Open Calculators <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <article className="lg:col-span-8 bg-white rounded-3xl border border-[#BEC9C6] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold text-[#004E47]">
            <BookOpen className="w-4 h-4" />
            <span>{selectedGuide.level} Guide • {selectedGuide.readMinutes} min read</span>
          </div>

          <h2 className="text-2xl font-extrabold text-[#123E46]">
            {tText(selectedGuide.title, lang)}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed bg-[#F7FBFA] p-4 rounded-2xl border border-[#E8F1EF]">
            {tText(selectedGuide.summary, lang)}
          </p>

          <div className="space-y-5">
            {selectedGuide.sections.map((sec) => (
              <div key={sec.heading.en} className="space-y-2">
                <h3 className="text-lg font-bold text-[#123E46]">{tText(sec.heading, lang)}</h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {tText(sec.body, lang)}
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
