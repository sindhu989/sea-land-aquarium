"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardPlus,
  Fish,
  Plus,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { INITIAL_LIVESTOCK_BATCHES } from "@/data/adminMock";
import { useStore } from "@/context/StoreContext";
import type { LivestockBatch } from "@/types/aquarium";

interface LivestockQuarantineManagerProps {
  onAudit: (action: string) => void;
}

export function LivestockQuarantineManager({ onAudit }: LivestockQuarantineManagerProps) {
  const { showToast } = useStore();

  const [batches, setBatches] = useState<LivestockBatch[]>(INITIAL_LIVESTOCK_BATCHES);
  const [logBatchId, setLogBatchId] = useState<string>(INITIAL_LIVESTOCK_BATCHES[0]?.id ?? "");
  const [logReason, setLogReason] = useState<string>("Feeding & Water Check Only");
  const [logNote, setLogNote] = useState<string>(
    "Fed Hikari Micro Pellets + 5ml Seachem ParaGuard"
  );

  // Modal state to log a new quarantine batch
  const [modalOpen, setModalOpen] = useState(false);
  const [draftSpecies, setDraftSpecies] = useState("");
  const [draftScientific, setDraftScientific] = useState("");
  const [draftSupplier, setDraftSupplier] = useState("Chennai Aqua Breeders");
  const [draftBay, setDraftBay] = useState("Q-Room • Tank Q5");
  const [draftGrade, setDraftGrade] = useState("1.5–2.0 in");
  const [draftQty, setDraftQty] = useState(40);
  const [draftDay, setDraftDay] = useState(1);

  const activeBatchesCount = batches.length;
  const approvedCount = useMemo(
    () => batches.filter((b) => b.approvedToSell).length,
    [batches]
  );
  const awaitingApprovalCount = useMemo(
    () => batches.filter((b) => !b.approvedToSell).length,
    [batches]
  );
  const totalMortalities = useMemo(
    () => batches.reduce((sum, b) => sum + b.mortalityCount, 0),
    [batches]
  );

  const handleLogDeath = (batchId: string) => {
    const target = batches.find((b) => b.id === batchId);
    if (!target) return;
    if (target.quantityReceived - target.mortalityCount <= 0) {
      showToast(`No live fish remaining in ${target.batchCode}`);
      return;
    }
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId ? { ...b, mortalityCount: b.mortalityCount + 1 } : b
      )
    );
    onAudit(`Logged mortality (+1) for quarantine batch ${target.batchCode} (${target.speciesName})`);
    showToast(`Logged mortality for batch ${target.batchCode}`);
  };

  const handleApproveBatch = (batchId: string) => {
    const target = batches.find((b) => b.id === batchId);
    if (!target) return;
    if ((target.quarantineDay ?? 0) < 14 || target.healthStatus === "Treatment") {
      showToast(
        `Cannot approve ${target.batchCode}: 14-day quarantine / treatment incomplete`
      );
      return;
    }
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId ? { ...b, approvedToSell: true, healthStatus: "Healthy" } : b
      )
    );
    onAudit(`Approved quarantine batch ${target.batchCode} (${target.speciesName}) for storefront sale`);
    showToast(`Batch ${target.batchCode} approved for storefront sale`);
  };

  const handleSaveDailyCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const target = batches.find((b) => b.id === logBatchId);
    if (!target) return;

    if (logReason.includes("Mortality")) {
      handleLogDeath(target.id);
      return;
    }
    if (logReason.includes("Treatment") || logReason.includes("Medication")) {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === target.id
            ? { ...b, healthStatus: "Treatment", approvedToSell: false }
            : b
        )
      );
      onAudit(`Logged treatment for ${target.batchCode}: ${logReason} (${logNote})`);
      showToast(`Logged medicine & extended quarantine for ${target.batchCode}`);
      return;
    }

    onAudit(`Daily feeding & water check saved for ${target.batchCode}: ${logNote}`);
    showToast(`Saved daily feeding & water check for ${target.batchCode}`);
  };

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftSpecies.trim()) {
      showToast("Enter species name");
      return;
    }
    const nextIdx = batches.length + 1;
    const isCleared = draftDay >= 14;
    const newBatch: LivestockBatch = {
      id: `b-${Date.now()}`,
      batchCode: `BATCH-FW-2612-${nextIdx}`,
      speciesName: draftSpecies.trim(),
      scientificName: draftScientific.trim() || "Ornamental Specimen",
      supplier: draftSupplier.trim() || "Kaveri Ornamental Farms",
      arrivalDate: "2026-12-08",
      arrivalCondition: "Arrived active in oxygenated liner",
      quantityReceived: Number(draftQty) || 25,
      mortalityCount: 0,
      quarantineStart: "2026-12-08",
      quarantineEnd: "2026-12-22",
      healthStatus: isCleared ? "Healthy" : "Quarantine",
      tankLocation: draftBay.trim() || "Q-Room • Tank Q5",
      sizeGrades: draftGrade.trim() || "Standard",
      approvedToSell: false,
      image: "/images/betta-fish.jpg",
      quarantineDay: Number(draftDay) || 1,
    };

    setBatches((prev) => [newBatch, ...prev]);
    setLogBatchId(newBatch.id);
    onAudit(`Logged new quarantine batch ${newBatch.batchCode} (${newBatch.speciesName})`);
    showToast(`Logged batch ${newBatch.batchCode} (${newBatch.speciesName})`);
    setModalOpen(false);
    setDraftSpecies("");
    setDraftScientific("");
  };

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[104px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Active Quarantine Batches</p>
            <p className="text-[28px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {activeBatchesCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
            <Fish className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[104px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Approved for Sale</p>
            <p className="text-[28px] font-bold text-[#059669] tabular-nums leading-none mt-2">
              {approvedCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#059669]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[104px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Awaiting Clearance</p>
            <p className="text-[28px] font-bold text-[#D97706] tabular-nums leading-none mt-2">
              {awaitingApprovalCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#D97706]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[104px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Logged Mortalities</p>
            <p className="text-[28px] font-bold text-[#DC2626] tabular-nums leading-none mt-2">
              {totalMortalities}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#DC2626]" />
        </div>
      </div>

      {/* Livestock Quarantine Batches Table */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
        <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-white">
          <div>
            <h2 className="text-[16px] font-bold text-[#0F172A]">
              Livestock Quarantine Batches ({batches.length})
            </h2>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              14-Day Quarantine Policy • Manager Approval Required before Storefront Activation
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-primary text-white text-[12.5px] font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Quarantine Batch</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4">Batch, Species &amp; Supplier</th>
                <th className="py-3 px-4">Tank / Vat</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Live / Mortality</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
              {batches.map((b) => {
                const liveCount = Math.max(0, b.quantityReceived - b.mortalityCount);
                const statusLabel = b.approvedToSell
                  ? "Approved for Sale"
                  : b.healthStatus === "Healthy"
                  ? "Ready to Approve"
                  : b.healthStatus;
                return (
                  <tr key={b.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.image}
                          alt={b.speciesName}
                          className="w-11 h-11 rounded-[9px] object-cover border border-[#E2E8F0] bg-[#F8FAFC] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#0F172A] truncate">{b.speciesName}</p>
                          <p className="text-[11.5px] text-[#64748B] truncate">
                            {b.batchCode} • {b.sizeGrades} • {b.supplier}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#334155] whitespace-nowrap">
                      {b.tankLocation}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                      {b.quarantineDay ?? 1}/14
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[12.5px] tabular-nums whitespace-nowrap">
                      <span className="text-[#059669] font-bold">{liveCount} live</span>
                      <span className="text-[#94A3B8] mx-1">•</span>
                      <span className="text-[#DC2626] font-bold">{b.mortalityCount} dead</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          b.approvedToSell
                            ? "bg-[#EFF6FF] text-[#2864F0] border-[#BFDBFE]"
                            : b.healthStatus === "Healthy"
                            ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                            : b.healthStatus === "Treatment"
                            ? "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]"
                            : "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleLogDeath(b.id)}
                          className="h-[30px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] hover:border-[#FECACA] hover:text-[#DC2626] cursor-pointer"
                        >
                          Log Death
                        </button>
                        {b.approvedToSell ? (
                          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#059669] px-2">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Cleared
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApproveBatch(b.id)}
                            className="h-[30px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tank & Vat Location Map + Daily Health/Medicine Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Physical Vat / Bay Map */}
        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#2864F0]" />
              <span>Shop Tank &amp; Vat Location Map</span>
            </h3>
            <span className="text-[11.5px] font-medium text-[#64748B]">
              Matches Physical Labels
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {batches.slice(0, 4).map((b) => (
              <div
                key={`bay-${b.id}`}
                className="p-3.5 rounded-[11px] border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12.5px] font-bold text-[#0F172A]">
                    {b.tankLocation}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                      b.healthStatus === "Treatment"
                        ? "bg-[#FEF2F2] text-[#DC2626]"
                        : b.approvedToSell || b.healthStatus === "Healthy"
                        ? "bg-[#ECFDF5] text-[#059669]"
                        : "bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {b.approvedToSell ? "Active" : `Day ${b.quarantineDay}`}
                  </span>
                </div>
                <span className="text-[12.5px] font-semibold text-[#334155] truncate">
                  {b.speciesName}
                </span>
                <span className="text-[11.5px] text-[#64748B] truncate">
                  {b.arrivalCondition}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Health, Feeding & Medicine Log */}
        <form
          onSubmit={handleSaveDailyCheck}
          className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-4">
            <h3 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
              <ClipboardPlus className="w-4 h-4 text-[#2864F0]" />
              <span>Daily Health, Feeding &amp; Medicine Log</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Select Batch
                </span>
                <select
                  value={logBatchId}
                  onChange={(e) => setLogBatchId(e.target.value)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 font-mono text-[12.5px] text-[#0F172A]"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batchCode} ({b.speciesName.split(" ")[0]})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Death / Treatment Reason
                </span>
                <select
                  value={logReason}
                  onChange={(e) => setLogReason(e.target.value)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                >
                  <option>Feeding &amp; Water Check Only</option>
                  <option>Transit Stress Mortality</option>
                  <option>Ich / White Spot Treatment</option>
                  <option>Fin Rot Medication</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                Feeding &amp; Medicine Dose Note
              </span>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[13px] text-[#0F172A]"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
            >
              Save Daily Check
            </button>
          </div>
        </form>
      </div>

      {/* Log Quarantine Batch Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A]">Log Quarantine Batch</h3>
                <p className="text-[12px] text-[#64748B]">
                  Register newly arrived supplier livestock for 14-day observation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close quarantine batch modal"
                className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Species Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={draftSpecies}
                    onChange={(e) => setDraftSpecies(e.target.value)}
                    placeholder="e.g. Electric Blue Ram"
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px]"
                  />
                </label>
                <label className="block">
                  <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Scientific Name
                  </span>
                  <input
                    type="text"
                    value={draftScientific}
                    onChange={(e) => setDraftScientific(e.target.value)}
                    placeholder="e.g. Mikrogeophagus ramirezi"
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Supplier Farm
                  </span>
                  <input
                    type="text"
                    value={draftSupplier}
                    onChange={(e) => setDraftSupplier(e.target.value)}
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px]"
                  />
                </label>
                <label className="block">
                  <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Tank / Vat Bay
                  </span>
                  <input
                    type="text"
                    value={draftBay}
                    onChange={(e) => setDraftBay(e.target.value)}
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Quantity
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={draftQty}
                    onChange={(e) => setDraftQty(Number(e.target.value))}
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 font-mono text-[13px]"
                  />
                </label>
                <label className="block">
                  <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Day (1–14)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={draftDay}
                    onChange={(e) => setDraftDay(Number(e.target.value))}
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 font-mono text-[13px]"
                  />
                </label>
                <label className="block">
                  <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Size Grade
                  </span>
                  <input
                    type="text"
                    value={draftGrade}
                    onChange={(e) => setDraftGrade(e.target.value)}
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px]"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-[36px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
