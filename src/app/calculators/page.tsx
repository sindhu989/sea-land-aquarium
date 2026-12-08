"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator, Droplets, Fish, Thermometer, Filter } from "lucide-react";

export default function CalculatorsPage() {
  // 1. Tank Volume
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [length, setLength] = useState(60);
  const [width, setWidth] = useState(30);
  const [height, setHeight] = useState(35);

  const factor = unit === "cm" ? 1 : 2.54;
  const litres = Math.round(((length * factor) * (width * factor) * (height * factor)) / 1000);
  const netLitres = Math.round(litres * 0.88); // accounting for substrate/glass
  const gallons = (litres * 0.264172).toFixed(1);

  // 2. Stocking
  const [stockTankLitres, setStockTankLitres] = useState(60);
  const [smallFishCount, setSmallFishCount] = useState(8);
  const [mediumFishCount, setMediumFishCount] = useState(2);
  const [shrimpCount, setShrimpCount] = useState(6);

  // Approx bioload in equivalent cm/litres
  const loadLitresNeeded = smallFishCount * 4 + mediumFishCount * 12 + shrimpCount * 1;
  const stockingPercent = Math.round((loadLitresNeeded / Math.max(1, stockTankLitres)) * 100);

  // 3. Heater Wattage
  const [heaterLitres, setHeaterLitres] = useState(60);
  const [ambientTemp, setAmbientTemp] = useState(20);
  const [targetTemp, setTargetTemp] = useState(26);
  const deltaTemp = Math.max(0, targetTemp - ambientTemp);
  const recommendedWatts = deltaTemp <= 5 ? Math.ceil(heaterLitres * 1.0) : Math.ceil(heaterLitres * 1.5);
  const nearestHeaterSize =
    recommendedWatts <= 50 ? 50 : recommendedWatts <= 100 ? 100 : recommendedWatts <= 200 ? 200 : 300;

  // 4. Filter Flow
  const [filterLitres, setFilterLitres] = useState(60);
  const [setupType, setSetupType] = useState<"planted" | "community" | "marine">("planted");
  const multiplier = setupType === "planted" ? 5 : setupType === "community" ? 7 : 10;
  const recommendedLph = filterLitres * multiplier;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold">
            <Calculator className="w-3.5 h-3.5" /> Interactive Aquarium Tools
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123E46] mt-2">
            Aquarium Volume, Stocking, Heater &amp; Filter Calculators
          </h1>
          <p className="text-sm text-[#3F4947] mt-1">
            Verify exact tank capacity and hardware sizing before buying livestock or equipment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/learn"
            className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
          >
            Beginner Guides
          </Link>
          <span className="px-4 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold">
            Tank Calculators
          </span>
          <Link
            href="/tank-builder"
            className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
          >
            Tank Builder
          </Link>
          <Link
            href="/disease-identifier"
            className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
          >
            Disease Identifier
          </Link>
          <Link
            href="/help"
            className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
          >
            DOA &amp; Help
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* 1. Tank Volume Calculator */}
        <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-[#123E46] flex items-center gap-2">
              <Droplets className="w-5 h-5 text-[#004E47]" />
              1. Tank Volume Calculator
            </h2>
            <div className="inline-flex rounded-xl bg-[#F0F6F5] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setUnit("cm")}
                className={`px-2.5 py-1 rounded-lg cursor-pointer ${unit === "cm" ? "bg-[#123E46] text-white" : ""}`}
              >
                cm
              </button>
              <button
                type="button"
                onClick={() => setUnit("in")}
                className={`px-2.5 py-1 rounded-lg cursor-pointer ${unit === "in" ? "bg-[#123E46] text-white" : ""}`}
              >
                inches
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Length ({unit})</label>
              <input
                type="number"
                min={1}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Width ({unit})</label>
              <input
                type="number"
                min={1}
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Height ({unit})</label>
              <input
                type="number"
                min={1}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#E8F1EF] border border-[#cde8f3] grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-slate-500">Gross Volume</p>
              <p className="text-xl font-extrabold text-[#123E46]">{litres} L</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Net Water (~88%)</p>
              <p className="text-xl font-extrabold text-[#004E47]">{netLitres} L</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">US Gallons</p>
              <p className="text-xl font-extrabold text-[#123E46]">{gallons} gal</p>
            </div>
          </div>
        </section>

        {/* 2. Stocking Calculator */}
        <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4">
          <h2 className="font-extrabold text-lg text-[#123E46] flex items-center gap-2">
            <Fish className="w-5 h-5 text-[#004E47]" />
            2. Livestock Stocking Estimator
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Tank Litres</label>
              <input
                type="number"
                min={10}
                value={stockTankLitres}
                onChange={(e) => setStockTankLitres(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Small Fish (4cm)</label>
              <input
                type="number"
                min={0}
                value={smallFishCount}
                onChange={(e) => setSmallFishCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Medium Fish (8cm)</label>
              <input
                type="number"
                min={0}
                value={mediumFishCount}
                onChange={(e) => setMediumFishCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Shrimp / Snails</label>
              <input
                type="number"
                min={0}
                value={shrimpCount}
                onChange={(e) => setShrimpCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              stockingPercent > 100
                ? "bg-rose-50 border-rose-200 text-rose-950"
                : stockingPercent > 80
                ? "bg-amber-50 border-amber-200 text-amber-950"
                : "bg-emerald-50 border-emerald-200 text-emerald-950"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-bold">Estimated Bioload Capacity</span>
              <span className="text-lg font-extrabold">{stockingPercent}%</span>
            </div>
            <p className="text-xs">
              {stockingPercent > 100
                ? "Overstocked! Consider a larger tank or reducing fish count."
                : stockingPercent > 80
                ? "Near capacity — keep up weekly 30% water changes and strong bio-filtration."
                : "Healthy stocking level with room for stable biological filtration."}
            </p>
          </div>
        </section>

        {/* 3. Heater Wattage Calculator */}
        <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4">
          <h2 className="font-extrabold text-lg text-[#123E46] flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-orange-600" />
            3. Heater Wattage Calculator
          </h2>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Tank Litres</label>
              <input
                type="number"
                min={5}
                value={heaterLitres}
                onChange={(e) => setHeaterLitres(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Room Min (°C)</label>
              <input
                type="number"
                min={5}
                max={35}
                value={ambientTemp}
                onChange={(e) => setAmbientTemp(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Target (°C)</label>
              <input
                type="number"
                min={18}
                max={32}
                value={targetTemp}
                onChange={(e) => setTargetTemp(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-orange-800 font-semibold">
                +{deltaTemp}°C temperature lift required
              </p>
              <p className="text-xl font-extrabold text-orange-950">
                Recommended: {nearestHeaterSize}W Quartz Heater
              </p>
            </div>
            <Link
              href="/shop?category=heaters-chillers"
              className="bg-orange-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0"
            >
              Shop Heaters
            </Link>
          </div>
        </section>

        {/* 4. Filter Flow Rate Calculator */}
        <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4">
          <h2 className="font-extrabold text-lg text-[#123E46] flex items-center gap-2">
            <Filter className="w-5 h-5 text-[#004E47]" />
            4. Filter Flow Rate (L/hr)
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Tank Litres</label>
              <input
                type="number"
                min={10}
                value={filterLitres}
                onChange={(e) => setFilterLitres(Number(e.target.value))}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Aquarium Type</label>
              <select
                value={setupType}
                onChange={(e) => setSetupType(e.target.value as typeof setupType)}
                className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-bold"
              >
                <option value="planted">Planted / Betta (5× turnover)</option>
                <option value="community">Community Fish (7× turnover)</option>
                <option value="marine">Marine Reef / Cichlids (10×)</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#E8F1EF] border border-[#cde8f3] flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-600 font-semibold">
                Target {multiplier}× tank turnover per hour
              </p>
              <p className="text-xl font-extrabold text-[#123E46]">
                Minimum {recommendedLph.toLocaleString("en-IN")} L/hr Filter
              </p>
            </div>
            <Link
              href="/shop?category=filters-pumps"
              className="bg-[#123E46] text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0"
            >
              Shop Filters
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
