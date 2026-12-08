"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, ShieldCheck, Sparkles, Waves } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface SpeciesCompatibilityManagerProps {
  onAudit: (action: string) => void;
}

type LegalStatus = "Allowed" | "Restricted" | "Prohibited (Blocks Active)";
type CompatibilityTier = "Compatible" | "Caution (Fin/Territorial)" | "Incompatible (Predator)";

interface SpeciesProfile {
  id: string;
  bilingualName: string;
  scientificName: string;
  minTankLitres: number;
  legalStatus: LegalStatus;
  waterSpec: string;
}

interface CompatibilityRule {
  id: string;
  pair: string;
  tier: CompatibilityTier;
}

const INITIAL_SPECIES: SpeciesProfile[] = [
  {
    id: "sp-cardinal",
    bilingualName: "Cardinal Tetra • కార్డినల్ టెట్రా",
    scientificName: "Paracheirodon axelrodi",
    minTankLitres: 40,
    legalStatus: "Allowed",
    waterSpec: "Temp: 23–27°C • pH: 5.5–7.0 • Temperament: Peaceful • Care: Easy",
  },
  {
    id: "sp-betta",
    bilingualName: "Halfmoon Betta • హాఫ్‌మూన్ బెట్టా",
    scientificName: "Betta splendens",
    minTankLitres: 20,
    legalStatus: "Allowed",
    waterSpec: "Temp: 25–28°C • pH: 6.5–7.5 • Temperament: Solitary • Care: Easy",
  },
  {
    id: "sp-cherry-shrimp",
    bilingualName: "Red Cherry Shrimp • రెడ్ చెర్రీ ష్రింప్",
    scientificName: "Neocaridina davidi",
    minTankLitres: 15,
    legalStatus: "Allowed",
    waterSpec: "Temp: 20–25°C • pH: 6.8–7.6 • Temperament: Peaceful • Care: Moderate",
  },
  {
    id: "sp-clownfish",
    bilingualName: "Ocellaris Clownfish • ఒసెల్లారిస్ క్లౌన్‌ఫిష్",
    scientificName: "Amphiprion ocellaris",
    minTankLitres: 75,
    legalStatus: "Restricted",
    waterSpec: "Temp: 24–27°C • Salinity: 1.025 • Temperament: Semi-Peaceful • Care: Moderate",
  },
];

const INITIAL_COMPAT_RULES: CompatibilityRule[] = [
  { id: "cmp-1", pair: "Cardinal Tetra + Red Cherry Shrimp", tier: "Compatible" },
  { id: "cmp-2", pair: "Cardinal Tetra + Halfmoon Betta", tier: "Caution (Fin/Territorial)" },
  { id: "cmp-3", pair: "Cardinal Tetra + Oscar Cichlid", tier: "Incompatible (Predator)" },
  { id: "cmp-4", pair: "Red Cherry Shrimp + Nerite Snail", tier: "Compatible" },
];

export function SpeciesCompatibilityManager({ onAudit }: SpeciesCompatibilityManagerProps) {
  const { showToast } = useStore();

  const [speciesList, setSpeciesList] = useState<SpeciesProfile[]>(INITIAL_SPECIES);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string>(INITIAL_SPECIES[0].id);

  const selectedSpecies =
    speciesList.find((s) => s.id === selectedSpeciesId) ?? speciesList[0];

  const [bilingualName, setBilingualName] = useState(selectedSpecies.bilingualName);
  const [scientificName, setScientificName] = useState(selectedSpecies.scientificName);
  const [minTankLitres, setMinTankLitres] = useState(selectedSpecies.minTankLitres);
  const [legalStatus, setLegalStatus] = useState<LegalStatus>(selectedSpecies.legalStatus);
  const [waterSpec, setWaterSpec] = useState(selectedSpecies.waterSpec);

  const [compatRules, setCompatRules] = useState<CompatibilityRule[]>(INITIAL_COMPAT_RULES);
  const [newPairText, setNewPairText] = useState("");
  const [newPairTier, setNewPairTier] = useState<CompatibilityTier>("Compatible");

  const handleSelectSpecies = (id: string) => {
    setSelectedSpeciesId(id);
    const found = speciesList.find((s) => s.id === id);
    if (found) {
      setBilingualName(found.bilingualName);
      setScientificName(found.scientificName);
      setMinTankLitres(found.minTankLitres);
      setLegalStatus(found.legalStatus);
      setWaterSpec(found.waterSpec);
    }
  };

  const handleSaveSpecies = (e: React.FormEvent) => {
    e.preventDefault();
    setSpeciesList((prev) =>
      prev.map((s) =>
        s.id === selectedSpeciesId
          ? {
              ...s,
              bilingualName: bilingualName.trim() || s.bilingualName,
              scientificName: scientificName.trim() || s.scientificName,
              minTankLitres: Number(minTankLitres) || s.minTankLitres,
              legalStatus,
              waterSpec: waterSpec.trim() || s.waterSpec,
            }
          : s
      )
    );
    onAudit(`Saved species record "${bilingualName.trim()}" (Legal: ${legalStatus})`);
    showToast("Saved species care profile & compatibility matrix");
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPairText.trim()) return;
    setCompatRules((prev) => [
      { id: `cmp-${Date.now()}`, pair: newPairText.trim(), tier: newPairTier },
      ...prev,
    ]);
    onAudit(`Added compatibility rule "${newPairText.trim()}" (${newPairTier})`);
    showToast(`Added rule: ${newPairText.trim()}`);
    setNewPairText("");
  };

  const handleCycleRuleTier = (id: string) => {
    const order: CompatibilityTier[] = [
      "Compatible",
      "Caution (Fin/Territorial)",
      "Incompatible (Predator)",
    ];
    setCompatRules((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextTier = order[(order.indexOf(r.tier) + 1) % order.length];
        onAudit(`Updated compatibility "${r.pair}" -> ${nextTier}`);
        return { ...r, tier: nextTier };
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Info Strip */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-bold text-[#0F172A]">
            Species Records &amp; Compatibility Matrix
          </h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Prohibited species automatically block Active catalog listing. Pairwise compatibility rules power live cart warnings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {speciesList.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => handleSelectSpecies(sp.id)}
              className={`h-[34px] px-3 rounded-[9px] text-[12px] font-semibold transition-colors cursor-pointer border ${
                selectedSpeciesId === sp.id
                  ? "glossy-btn-primary text-white border-transparent"
                  : "glossy-btn-white text-[#334155] border-[#CBD5E1] hover:text-[#2864F0]"
              }`}
            >
              {sp.bilingualName.split(" • ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Species Profile Editor */}
        <form
          onSubmit={handleSaveSpecies}
          className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
                <Waves className="w-4 h-4 text-[#2864F0]" />
                <span>{bilingualName.split(" • ")[0]} (Species Profile)</span>
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  legalStatus === "Allowed"
                    ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                    : legalStatus === "Restricted"
                    ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                    : "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]"
                }`}
              >
                {legalStatus}
              </span>
            </div>

            {legalStatus === "Prohibited (Blocks Active)" && (
              <div className="p-3 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px] font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Wildlife protection lock: Associated SKUs cannot be set Active in Storefront.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  English &amp; Telugu Name
                </span>
                <input
                  type="text"
                  value={bilingualName}
                  onChange={(e) => setBilingualName(e.target.value)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[13px] text-[#0F172A]"
                />
              </label>
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Scientific Name
                </span>
                <input
                  type="text"
                  value={scientificName}
                  onChange={(e) => setScientificName(e.target.value)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[13px] text-[#0F172A] italic"
                />
              </label>
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Min Tank (Litres)
                </span>
                <input
                  type="number"
                  min={5}
                  value={minTankLitres}
                  onChange={(e) => setMinTankLitres(Number(e.target.value))}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 font-mono text-[13px] text-[#0F172A]"
                />
              </label>
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Legal Status
                </span>
                <select
                  value={legalStatus}
                  onChange={(e) => setLegalStatus(e.target.value as LegalStatus)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[13px] text-[#0F172A]"
                >
                  <option value="Allowed">Allowed</option>
                  <option value="Restricted">Restricted</option>
                  <option value="Prohibited (Blocks Active)">Prohibited (Blocks Active)</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                Water Parameters &amp; Care Summary
              </span>
              <input
                type="text"
                value={waterSpec}
                onChange={(e) => setWaterSpec(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 font-mono text-[12px] text-[#059669]"
              />
            </label>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#64748B]">
              <ShieldCheck className="w-4 h-4 text-[#2864F0]" />
              Min Tank Alert threshold: {minTankLitres}L
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Species Record</span>
            </button>
          </div>
        </form>

        {/* Pairwise Compatibility Rules Card */}
        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2864F0]" />
                <span>Pairwise Compatibility Rules</span>
              </h3>
              <span className="text-[11.5px] font-medium text-[#64748B]">
                Click pill to cycle severity
              </span>
            </div>

            <form onSubmit={handleAddRule} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newPairText}
                onChange={(e) => setNewPairText(e.target.value)}
                placeholder="e.g. Guppy + Dwarf Gourami"
                className="flex-1 min-w-[160px] h-[36px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[12.5px]"
              />
              <select
                value={newPairTier}
                onChange={(e) => setNewPairTier(e.target.value as CompatibilityTier)}
                className="h-[36px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[12px]"
              >
                <option value="Compatible">Compatible</option>
                <option value="Caution (Fin/Territorial)">Caution</option>
                <option value="Incompatible (Predator)">Incompatible</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 h-[36px] px-3 rounded-[9px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Rule
              </button>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {compatRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]"
                >
                  <span className="text-[13px] font-semibold text-[#0F172A]">{rule.pair}</span>
                  <button
                    type="button"
                    onClick={() => handleCycleRuleTier(rule.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                      rule.tier === "Compatible"
                        ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                        : rule.tier.startsWith("Caution")
                        ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                        : "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]"
                    }`}
                  >
                    {rule.tier}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
