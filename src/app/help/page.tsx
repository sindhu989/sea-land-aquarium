"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, PackageCheck, HelpCircle, PhoneCall, ChevronDown } from "lucide-react";
import { FAQ_ITEMS, PACKING_STEPS, POLICIES_SUMMARY } from "@/data/guides";
import { useStore } from "@/context/StoreContext";
import { tText } from "@/lib/format";

export default function HelpPage() {
  const { lang } = useStore();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      <div className="rounded-3xl ocean-waves-bg text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 text-[#B5DED7] px-3 py-1 rounded-full mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Live-Arrival Guarantee &amp; Customer Support
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold">
            How We Pack Live Fish, FAQ &amp; Store Policies
          </h1>
          <p className="text-slate-200 text-sm sm:text-base mt-2 max-w-2xl">
            Every fish &amp; coral batch leaves our shop fasted, oxygen-sealed, and insulated — backed by our 2-hour DOA protection window.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/learn"
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
          >
            Beginner Guides
          </Link>
          <Link
            href="/calculators"
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
          >
            Tank Calculators
          </Link>
          <span className="px-4 py-2 rounded-full bg-[#B5DED7] text-[#123E46] text-xs font-bold">
            Help &amp; Policies
          </span>
        </div>
      </div>

      {/* How We Pack Live Fish */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <PackageCheck className="w-6 h-6 text-[#004E47]" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#123E46]">
            4-Step Live Fish Packing Protocol
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PACKING_STEPS.map((step, idx) => (
            <div key={step.title.en} className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-2">
              <span className="inline-flex w-8 h-8 rounded-xl bg-[#123E46] text-[#B5DED7] font-extrabold text-sm items-center justify-center">
                {idx + 1}
              </span>
              <h3 className="font-bold text-sm text-[#123E46]">{tText(step.title, lang)}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{tText(step.detail, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-[#004E47]" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#123E46]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaqIdx === idx;
            return (
              <div key={item.q.en} className="bg-white rounded-2xl border border-[#BEC9C6] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(open ? null : idx)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 font-bold text-sm sm:text-base text-[#123E46] cursor-pointer"
                >
                  <span>{tText(item.q, lang)}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-[#E8F1EF] pt-3">
                    {tText(item.a, lang)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Store Policies (Tab A3) */}
      <section id="policies" className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#123E46]">
          Store Policies &amp; Compliance
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {POLICIES_SUMMARY.map((pol) => (
            <div key={pol.title} className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-1.5">
              <h3 className="font-bold text-base text-[#123E46]">{pol.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{pol.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Support Contact Card */}
      <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#C9E6E0] text-[#004E47] flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-[#123E46]">Need immediate DOA or tank advice?</h3>
            <p className="text-sm text-slate-600">
              Call +91 40 4812 9000 or submit a DOA claim directly in My Account within 2 hours of delivery.
            </p>
          </div>
        </div>
        <Link
          href="/account"
          className="bg-[#004E47] hover:bg-[#123E46] text-white font-bold text-sm px-5 py-3 rounded-xl shrink-0 transition"
        >
          Open My Account / DOA →
        </Link>
      </section>
    </div>
  );
}
