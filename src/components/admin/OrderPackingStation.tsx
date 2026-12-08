"use client";

import React, { useState } from "react";
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Lock,
  Printer,
  Save,
  X,
  XCircle,
} from "lucide-react";
import type { CustomerOrder, OrderStatus } from "@/types/aquarium";
import { useStore } from "@/context/StoreContext";

interface OrderPackingStationProps {
  activeOrder: CustomerOrder;
  onAudit: (action: string) => void;
  onSelectOrderModal: (orderId: string) => void;
}

const DEFAULT_PACK_STEPS: Record<string, boolean> = {
  "Bag size & double-poly": true,
  "Pure Oxygen fill": true,
  "Heat / cold pack": true,
  "Newspaper wrap & box": true,
  "Fish fasted 24 hours": true,
  "Dry-goods count & slip": true,
};

export function OrderPackingStation({
  activeOrder,
  onAudit,
  onSelectOrderModal,
}: OrderPackingStationProps) {
  const { markOrderPacked, updateOrderStatus, showToast } = useStore();

  const [sizeNotesByOrder, setSizeNotesByOrder] = useState<Record<string, string>>({});
  const [staffNotesByOrder, setStaffNotesByOrder] = useState<Record<string, string>>({});
  const [checklist, setChecklist] = useState<Record<string, boolean>>(DEFAULT_PACK_STEPS);
  const [newStep, setNewStep] = useState("");
  const [packingPhotoName, setPackingPhotoName] = useState(`IMG_${activeOrder.id}.jpg`);
  const [photoSaved, setPhotoSaved] = useState(true);

  const isBagged =
    activeOrder.status === "Packed" ||
    activeOrder.status === "Shipped" ||
    activeOrder.status === "Delivered";

  const defaultSizeHint = activeOrder.hasLiveAnimal
    ? "Live Specimen 2.2 in • Box 1.8 kg"
    : "Dry Goods • 4.2 kg insulated carton";

  const sizeNote = sizeNotesByOrder[activeOrder.id] ?? defaultSizeHint;
  const staffNote =
    staffNotesByOrder[activeOrder.id] ??
    activeOrder.orderNote ??
    "Customer requested morning dispatch";

  const handleSavePrePackEdit = () => {
    if (isBagged) {
      showToast(`Locked: #${activeOrder.id} cannot be edited after livestock is bagged`);
      return;
    }
    const combinedNote = `${sizeNote} | ${staffNote}`;
    updateOrderStatus(activeOrder.id, activeOrder.status, combinedNote);
    onAudit(`Saved pre-pack edits for #${activeOrder.id} (${sizeNote})`);
    showToast(`Saved pre-pack edits for #${activeOrder.id}`);
  };

  const handleCancelOrder = () => {
    if (isBagged) {
      showToast(`Blocked: Cannot cancel #${activeOrder.id} after livestock is bagged`);
      return;
    }
    if (activeOrder.status === "Cancelled") {
      showToast(`Order #${activeOrder.id} is already cancelled`);
      return;
    }
    updateOrderStatus(activeOrder.id, "Cancelled" as OrderStatus, "Cancelled before bagging");
    onAudit(`Cancelled order #${activeOrder.id} & issued credit note`);
    showToast(`#${activeOrder.id} cancelled & credit note issued`);
  };

  const handlePrintDocs = () => {
    onAudit(`Printed LIVE FISH label, packing slip & invoice for #${activeOrder.id}`);
    showToast(`Printed LIVE FISH label, packing slip & invoice for #${activeOrder.id}`);
  };

  const handleCompletePacking = () => {
    if (activeOrder.status === "Cancelled") {
      showToast(`Cannot pack cancelled order #${activeOrder.id}`);
      return;
    }
    markOrderPacked(activeOrder.id);
    setPhotoSaved(true);
    onAudit(`Completed packing, saved photo (${packingPhotoName}) & printed label for #${activeOrder.id}`);
    showToast(`#${activeOrder.id} Packed, photo saved & LIVE FISH label printed`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Left Card: Order Detail & Rules */}
      <article className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2864F0]">
                Order Detail &amp; Rules
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <h3 className="text-[17px] font-bold font-mono text-[#0F172A]">
                  #{activeOrder.id}
                </h3>
                <button
                  type="button"
                  onClick={() => onSelectOrderModal(activeOrder.id)}
                  className="text-[11.5px] font-semibold text-[#2864F0] hover:underline cursor-pointer"
                >
                  Full Modal View
                </button>
              </div>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                {activeOrder.address.fullName} • {activeOrder.address.city} • Invoice{" "}
                <span className="font-mono font-semibold text-[#0F172A]">
                  {activeOrder.invoiceNumber}
                </span>
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${
                activeOrder.status === "Packed" ||
                activeOrder.status === "Shipped" ||
                activeOrder.status === "Delivered"
                  ? "bg-[#EFF6FF] text-[#2864F0]"
                  : activeOrder.status === "Cancelled"
                  ? "bg-[#FEE2E2] text-[#E54848]"
                  : "bg-[#FEF3C7] text-[#B45309]"
              }`}
            >
              {isBagged && <Lock className="w-3 h-3" />}
              {activeOrder.status === "Packed" ? "Oxygen Packed" : activeOrder.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11.5px] font-semibold text-[#0F172A]">
                Final Size / Weight (Edit Before Packing)
              </span>
              <input
                type="text"
                value={sizeNote}
                onChange={(e) =>
                  setSizeNotesByOrder((prev) => ({ ...prev, [activeOrder.id]: e.target.value }))
                }
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12.5px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11.5px] font-semibold text-[#0F172A]">
                Internal Staff Note
              </span>
              <input
                type="text"
                value={staffNote}
                onChange={(e) =>
                  setStaffNotesByOrder((prev) => ({ ...prev, [activeOrder.id]: e.target.value }))
                }
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12.5px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleSavePrePackEdit}
              className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#2864F0]" /> Save Edit
            </button>
            <button
              type="button"
              onClick={handlePrintDocs}
              className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[12px] font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print LIVE FISH Label &amp; Invoice
            </button>
            <button
              type="button"
              onClick={handleCancelOrder}
              className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-[9px] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-[12px] font-semibold cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel Order
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            <ClipboardList className="w-3.5 h-3.5 text-[#2864F0]" />
            <span>Status Audit Trail</span>
          </div>
          <ul className="space-y-1 max-h-28 overflow-y-auto pr-1 text-[11.5px] font-mono text-[#475569]">
            {activeOrder.statusHistory.map((entry, idx) => (
              <li key={`${entry.status}-${idx}`}>
                {entry.at} • <strong className="text-[#0F172A]">{entry.status}</strong> ({entry.by})
              </li>
            ))}
          </ul>
        </div>
      </article>

      {/* Right Card: Packing Station Checklist */}
      <article className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[16px] font-semibold text-[#0F172A]">
              Packing Station Checklist
            </h3>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-bold">
              <CheckCircle2 className="w-3 h-3" /> Pick List Ready
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const label = newStep.trim();
              if (!label) return;
              setChecklist((prev) => ({ ...prev, [label]: true }));
              setNewStep("");
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={newStep}
              onChange={(e) => setNewStep(e.target.value)}
              placeholder="Add custom packing verification step..."
              className="flex-1 h-[34px] rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
            />
            <button
              type="submit"
              className="h-[34px] px-3 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer"
            >
              Add Step
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {Object.entries(checklist).map(([label, checked]) => (
              <div
                key={label}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-[9px] border text-[12.5px] font-medium transition-colors ${
                  checked
                    ? "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]"
                    : "bg-[#F8FAFD] border-[#E2E8F0] text-[#0F172A]"
                }`}
              >
                <label className="flex items-center gap-2 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setChecklist((prev) => ({ ...prev, [label]: !prev[label] }))
                    }
                    className="accent-[#2864F0]"
                  />
                  <span>{label}</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setChecklist((prev) => {
                      const next = { ...prev };
                      delete next[label];
                      return next;
                    })
                  }
                  className="text-[#94A3B8] hover:text-[#E54848] cursor-pointer"
                  title="Remove step"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-[9px] bg-[#F3F5F9] border border-[#E2E8F0]">
            <div className="flex items-center gap-2 text-[12px] text-[#64748B]">
              <Camera className="w-4 h-4 text-[#2864F0]" />
              <span>
                Packing Photo Attached:{" "}
                <strong className="text-[#0F172A] font-mono">{packingPhotoName}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11.5px] font-semibold text-[#2864F0] hover:underline cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const name = e.target.files?.[0]?.name;
                    if (name) {
                      setPackingPhotoName(name);
                      setPhotoSaved(true);
                    }
                  }}
                />
                Upload Photo
              </label>
              <span className="font-mono text-[11px] font-bold text-[#059669]">
                {photoSaved ? "Saved" : "Pending"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCompletePacking}
          className="w-full h-[40px] rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer transition-colors"
        >
          Complete Packing, Save Photo &amp; Print Label
        </button>
      </article>
    </div>
  );
}
