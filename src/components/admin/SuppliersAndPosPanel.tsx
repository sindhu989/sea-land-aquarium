"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
  Plus,
  ReceiptText,
  Save,
  ShieldAlert,
  Store,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPaise } from "@/lib/format";

interface SuppliersAndPosPanelProps {
  activeSubTab: "suppliers" | "pos" | "adjustments";
  onAudit: (action: string) => void;
  onLogMovement: (entry: {
    sku: string;
    type: string;
    qty: number;
    note: string;
  }) => void;
}

interface SupplierCardDef {
  id: string;
  name: string;
  city: string;
  specialty: string;
  leadTime: string;
  terms: string;
  contact: string;
}

interface PurchaseOrderRow {
  id: string;
  supplier: string;
  items: string;
  totalRupees: number;
  eta: string;
  status: "Sent" | "Part Received" | "Received";
}

const SUPPLIERS: SupplierCardDef[] = [
  {
    id: "SUP-01",
    name: "Kochi Ornamental Aquaculture",
    city: "Kochi, Kerala",
    specialty: "Quarantined Freshwater & Shrimp",
    leadTime: "2–3 Days",
    terms: "100% DOA Credit",
    contact: "+91 98470 22190",
  },
  {
    id: "SUP-02",
    name: "AquaTech Hardware India",
    city: "Pune, Maharashtra",
    specialty: "Canister Filters, Heaters & CO2",
    leadTime: "4–5 Days",
    terms: "Net 15 • GST 18%",
    contact: "+91 98220 44108",
  },
  {
    id: "SUP-03",
    name: "Coral & Flora Tissue Labs",
    city: "Bengaluru, Karnataka",
    specialty: "Tissue Culture Plants & WRGB LEDs",
    leadTime: "1–2 Days",
    terms: "Prepaid • 7-Day Warranty",
    contact: "+91 99001 78312",
  },
];

const INITIAL_POS: PurchaseOrderRow[] = [
  {
    id: "PO-2026-041",
    supplier: "AquaTech Hardware India",
    items: "12 units (OptiClear 60P, Heaters)",
    totalRupees: 38400,
    eta: "10 Dec 2026",
    status: "Sent",
  },
  {
    id: "PO-2026-040",
    supplier: "Coral & Flora Tissue Labs",
    items: "18 units (WRGB LEDs, Anubias Cups)",
    totalRupees: 46250,
    eta: "08 Dec 2026",
    status: "Part Received",
  },
  {
    id: "PO-2026-039",
    supplier: "Kochi Ornamental Aquaculture",
    items: "140 livestock (Cardinal Tetra, Shrimp)",
    totalRupees: 21800,
    eta: "05 Dec 2026",
    status: "Received",
  },
];

export function SuppliersAndPosPanel({
  activeSubTab,
  onAudit,
  onLogMovement,
}: SuppliersAndPosPanelProps) {
  const { products, upsertProduct, showToast } = useStore();

  const allSkus = useMemo(
    () =>
      products.flatMap((p) =>
        p.variants.map((v) => ({
          product: p,
          variant: v,
        }))
      ),
    [products]
  );

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRow[]>(INITIAL_POS);
  const [poFilter, setPoFilter] = useState<"all" | PurchaseOrderRow["status"]>("all");

  // Damage / Wastage / Manual Adjustment form state
  const [movSkuKey, setMovSkuKey] = useState<string>(
    allSkus[0] ? `${allSkus[0].product.id}::${allSkus[0].variant.id}` : ""
  );
  const [movType, setMovType] = useState<string>("Adjustment");
  const [movQty, setMovQty] = useState<number>(-1);
  const [movReason, setMovReason] = useState<string>(
    "Transit glass crack • Approved by Priya"
  );

  const filteredPos = useMemo(() => {
    if (poFilter === "all") return purchaseOrders;
    return purchaseOrders.filter((po) => po.status === poFilter);
  }, [purchaseOrders, poFilter]);

  const handleCreatePo = (supplierName: string) => {
    const nextNum = 42 + purchaseOrders.length;
    const newPo: PurchaseOrderRow = {
      id: `PO-2026-0${nextNum}`,
      supplier: supplierName,
      items: "10 units (Restock Replenishment)",
      totalRupees: 18500,
      eta: "12 Dec 2026",
      status: "Sent",
    };
    setPurchaseOrders((prev) => [newPo, ...prev]);
    onAudit(`Created Purchase Order ${newPo.id} for ${supplierName}`);
    showToast(`Created ${newPo.id} for ${supplierName}`);
  };

  const handleLogReceipt = (po: PurchaseOrderRow) => {
    setPurchaseOrders((prev) =>
      prev.map((row) => (row.id === po.id ? { ...row, status: "Received" } : row))
    );
    onLogMovement({
      sku: "WAREHOUSE-GRN",
      type: "Purchase",
      qty: 10,
      note: `${po.id} Goods Receipt verified (${po.supplier})`,
    });
    onAudit(`Logged Goods Receipt for ${po.id} (${po.supplier})`);
    showToast(`${po.id} goods receipt logged in warehouse`);
  };

  const handlePhysicalCount = () => {
    const sampleSku = allSkus[0]?.variant.sku ?? "SLA-FOD-102";
    onLogMovement({
      sku: sampleSku,
      type: "Adjustment",
      qty: 0,
      note: "Physical shelf count verified — 0 variance",
    });
    onAudit("Completed warehouse Physical Stock Count reconciliation (0 variance)");
    showToast("Physical stock count logged & reconciled (0 variance)");
  };

  const handleRecordMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen =
      allSkus.find((x) => `${x.product.id}::${x.variant.id}` === movSkuKey) ?? allSkus[0];
    if (!chosen || movQty === 0) return;

    const nextStock = chosen.variant.stock + movQty;
    if (nextStock < 0) {
      showToast(`Blocked: ${chosen.variant.sku} cannot go below 0 on hand`);
      return;
    }

    upsertProduct({
      ...chosen.product,
      variants: chosen.product.variants.map((v) =>
        v.id === chosen.variant.id ? { ...v, stock: nextStock } : v
      ),
    });

    onLogMovement({
      sku: chosen.variant.sku,
      type: movType,
      qty: movQty,
      note: movReason.trim() || `${movType} recorded`,
    });
    onAudit(
      `Recorded ${movType} (${movQty > 0 ? `+${movQty}` : movQty}) on ${chosen.variant.sku}: ${movReason.trim()}`
    );
    showToast(
      `${movType} (${movQty > 0 ? `+${movQty}` : movQty}) recorded for ${chosen.variant.sku}`
    );
  };

  return (
    <div className="space-y-6">
      {/* SUB-TAB: SUPPLIERS */}
      {activeSubTab === "suppliers" && (
        <div className="space-y-4">
          <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
                <Store className="w-4 h-4 text-[#2864F0]" />
                <span>Verified Suppliers &amp; Breeders ({SUPPLIERS.length})</span>
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                DOA credit agreements, GST billing terms &amp; average breeder lead times.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCreatePo("AquaTech Hardware India")}
              className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-primary text-white text-[12.5px] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Purchase Order</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SUPPLIERS.map((sup) => (
              <article
                key={sup.id}
                className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-bold text-[#2864F0]">{sup.id}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-[11px] font-bold whitespace-nowrap">
                      {sup.leadTime}
                    </span>
                  </div>
                  <h3 className="text-[15.5px] font-bold text-[#0F172A]">{sup.name}</h3>
                  <p className="text-[12px] text-[#64748B]">{sup.city}</p>
                  <p className="text-[13px] font-medium text-[#334155]">{sup.specialty}</p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-semibold text-[#64748B]">{sup.terms}</span>
                    <span className="font-mono text-[#0F172A] tabular-nums">{sup.contact}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCreatePo(sup.name)}
                    className="w-full h-[36px] rounded-[9px] glossy-btn-primary text-white text-[12.5px] font-semibold cursor-pointer"
                  >
                    Create Purchase Order
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB: PURCHASE ORDERS & PHYSICAL COUNT */}
      {activeSubTab === "pos" && (
        <div className="space-y-4">
          <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
            <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-white">
              <div>
                <h2 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
                  <ReceiptText className="w-4 h-4 text-[#2864F0]" />
                  <span>Purchase Orders ({filteredPos.length})</span>
                </h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Supplier intake batches, Goods Receipts &amp; GST invoices.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(["all", "Sent", "Part Received", "Received"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPoFilter(st)}
                    className={`h-[32px] px-3 rounded-[8px] text-[12px] font-semibold border cursor-pointer transition-colors ${
                      poFilter === st
                        ? "glossy-btn-primary text-white border-transparent"
                        : "glossy-btn-white text-[#475569] border-[#CBD5E1]"
                    }`}
                  >
                    {st === "all" ? "All" : st}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleCreatePo("AquaTech Hardware India")}
                  className="inline-flex items-center gap-1 h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New PO</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 px-4">PO Number</th>
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-4">Line Items</th>
                    <th className="py-3 px-4">Order Total</th>
                    <th className="py-3 px-4">ETA</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
                  {filteredPos.map((po) => {
                    const received = po.status === "Received";
                    return (
                      <tr key={po.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#2864F0] whitespace-nowrap">
                          {po.id}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#0F172A]">{po.supplier}</td>
                        <td className="py-3.5 px-4 text-[#475569]">{po.items}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#0F172A] tabular-nums">
                          {formatPaise(po.totalRupees * 100)}
                        </td>
                        <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">{po.eta}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              received
                                ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                                : "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                            }`}
                          >
                            {po.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {received ? (
                            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#059669]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Receipt Logged
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleLogReceipt(po)}
                              className="h-[30px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                            >
                              Log Receipt
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Physical Stock Count Banner */}
          <div className="glossy-card rounded-[13px] border border-[#BFDBFE] bg-[#EFF6FF]/60 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E40AF] text-[11px] font-bold">
                  P2 Operations
                </span>
                <h3 className="text-[15px] font-bold text-[#0F172A]">
                  Goods Receipts &amp; Physical Stock Count
                </h3>
              </div>
              <p className="text-[12.5px] text-[#475569]">
                Reconcile warehouse shelf counts against the ledger and post approved variance adjustments.
              </p>
            </div>
            <button
              type="button"
              onClick={handlePhysicalCount}
              className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[12.5px] font-semibold cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Log Physical Count</span>
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB: DAMAGE, WASTAGE & MANUAL ADJUSTMENTS */}
      {activeSubTab === "adjustments" && (
        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-[#2864F0]" />
                <span>Damage, Wastage &amp; Manual Adjustment</span>
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Every correction requires a reason; damage &amp; wastage losses automatically update stock and movement ledger.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] text-[11px] font-bold">
              <ShieldAlert className="w-3.5 h-3.5" />
              15-Min Checkout Lock Active
            </span>
          </div>

          <form onSubmit={handleRecordMovement} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                SKU &amp; Product
              </label>
              <select
                value={movSkuKey}
                onChange={(e) => setMovSkuKey(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12.5px]"
              >
                {allSkus.map(({ product: p, variant: v }) => (
                  <option key={`${p.id}::${v.id}`} value={`${p.id}::${v.id}`}>
                    {v.sku} — {p.name} ({v.stock} on hand)
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                Movement Type
              </label>
              <select
                value={movType}
                onChange={(e) => setMovType(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12.5px]"
              >
                <option value="Adjustment">Adjustment (Manager Approved)</option>
                <option value="Damage">Damage / Breakage (Loss to Finance)</option>
                <option value="Wastage">Wastage / Expired (Loss to Finance)</option>
                <option value="Opening Balance">Opening Balance</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                Qty Change (+/-)
              </label>
              <input
                type="number"
                required
                value={movQty}
                onChange={(e) => setMovQty(parseInt(e.target.value, 10) || 0)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 font-mono text-[13px]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                Reason &amp; Approval Ref
              </label>
              <input
                type="text"
                required
                value={movReason}
                onChange={(e) => setMovReason(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12.5px]"
              />
            </div>

            <div className="md:col-span-12 flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Record Movement</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
