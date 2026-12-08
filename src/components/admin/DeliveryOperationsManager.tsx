"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Gauge,
  MapPin,
  MessageSquare,
  PackageCheck,
  Plus,
  Route,
  ShieldCheck,
  Snowflake,
  ThermometerSnowflake,
  Truck,
  Wind,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { OrderStatus } from "@/types/aquarium";

interface DeliveryOperationsManagerProps {
  onAudit: (action: string) => void;
}

type DeliverySubTab = "dispatch" | "packing" | "tracking";
type ZoneFilter = "all" | "Hyderabad Van" | "AP/TS Express" | "Pan-India Dry Goods";
type RunStatus = "Packing" | "Ready" | "Dispatched" | "Weather Hold";

interface DispatchRun {
  id: string;
  orderId: string;
  customer: string;
  destination: string;
  zone: Exclude<ZoneFilter, "all">;
  cargoSpec: string;
  o2Note: string;
  courier: string;
  etaText: string;
  status: RunStatus;
  linkedStoreOrderId?: string;
}

interface ArrivalMonitorRow {
  shipmentId: string;
  orderId: string;
  customer: string;
  city: string;
  zone: string;
  boxTemp: string;
  transitDuration: string;
  arrivalStatus: "Verified Healthy" | "Awaiting Customer Photo" | "Heat Stress — 1 Tetra DOA" | "Credit Issued";
  pinged?: boolean;
  creditAmountRupees?: number;
}

const PACKING_STEPS = [
  {
    id: "fasting",
    title: "18h Pre-Packing Fasting Completed",
    detail: "Ammonia spike prevention verified in quarantine bay B",
  },
  {
    id: "double-bag",
    title: "Double Poly-Bagged (4 mil) + Seachem Prime",
    detail: "Rounded corners taped; 1/3 aged reverse-osmosis water",
  },
  {
    id: "o2-purge",
    title: "70% Medical-Grade O2 Purge & Rubber Seal",
    detail: "Dual opposing elastic bands, pressurized firm bag test passed",
  },
  {
    id: "eps-coolpack",
    title: "EPS Foam Box + Phase-Change Cool Pack (24°C)",
    detail: "Wrapped in kraft paper barrier — no direct bag contact",
  },
  {
    id: "qr-photo",
    title: "QR Acclimation Card & Live-Arrival Photo Saved",
    detail: "Drip acclimation QR & dispatch proof attached to order",
  },
] as const;

const INITIAL_DISPATCH_QUEUE: DispatchRun[] = [
  {
    id: "run-9482",
    orderId: "#SL-9482",
    customer: "Aarav Verma",
    destination: "Jubilee Hills, Hyderabad",
    zone: "Hyderabad Van",
    cargoSpec: "8x Neon Tetra + 2x Java Fern",
    o2Note: "4h Van • 70% Medical O2 + Cool Pack",
    courier: "Chilled Van #01 (Ramesh)",
    etaText: "Same-day 4:30 PM run",
    status: "Packing",
  },
  {
    id: "run-9479",
    orderId: "#SL-9479",
    customer: "Meera Nair",
    destination: "Vijayawada Hub, AP",
    zone: "AP/TS Express",
    cargoSpec: "3x Ocellaris Clownfish + Clean-Up Crew",
    o2Note: "16h Bus • Double-Bag + Salinity 1.025",
    courier: "Orange Cold-Express Cargo",
    etaText: "Hub Cutoff 6:00 PM",
    status: "Ready",
  },
  {
    id: "run-9474",
    orderId: "#SL-9474",
    customer: "Karthik Reddy",
    destination: "Gachibowli, Hyderabad",
    zone: "Hyderabad Van",
    cargoSpec: "1x Koi Galaxy Betta + Driftwood Nano",
    o2Note: "2h Van • Heated 26°C Liner",
    courier: "Chilled Van #02 (Suresh)",
    etaText: "Dispatched 1:15 PM",
    status: "Dispatched",
  },
  {
    id: "run-9468",
    orderId: "#SL-9468",
    customer: "Nikhil Sharma",
    destination: "Delhi NCR",
    zone: "Pan-India Dry Goods",
    cargoSpec: "12x Crystal Red Shrimp + Chihiros WRGB",
    o2Note: "41°C Route Alert — Livestock Held",
    courier: "BlueDart Priority Air",
    etaText: "Held pending cooler night window",
    status: "Weather Hold",
  },
  {
    id: "run-9463",
    orderId: "#SL-9463",
    customer: "Divya Krishnan",
    destination: "Visakhapatnam, AP",
    zone: "AP/TS Express",
    cargoSpec: "10x Cardinal Tetra + Anubias Nana Petite",
    o2Note: "14h Bus • EPS Box + 22°C Cool Brick",
    courier: "TSRTC Priority Parcel",
    etaText: "Dispatched 11:40 AM",
    status: "Dispatched",
  },
];

const INITIAL_ARRIVAL_ROWS: ArrivalMonitorRow[] = [
  {
    shipmentId: "SHP-8841",
    orderId: "#SL-9461",
    customer: "Rohan Kulkarni",
    city: "Kondapur, Hyderabad",
    zone: "Hyderabad Van",
    boxTemp: "24.2°C",
    transitDuration: "3h 10m",
    arrivalStatus: "Verified Healthy",
  },
  {
    shipmentId: "SHP-8837",
    orderId: "#SL-9455",
    customer: "Sneha Iyer",
    city: "Tirupati, AP",
    zone: "AP/TS Express",
    boxTemp: "23.6°C",
    transitDuration: "13h 45m",
    arrivalStatus: "Awaiting Customer Photo",
  },
  {
    shipmentId: "SHP-8830",
    orderId: "#SL-9449",
    customer: "Vikram Malhotra",
    city: "Warangal, TS",
    zone: "AP/TS Express",
    boxTemp: "28.9°C",
    transitDuration: "15h 20m",
    arrivalStatus: "Heat Stress — 1 Tetra DOA",
  },
  {
    shipmentId: "SHP-8824",
    orderId: "#SL-9442",
    customer: "Priya Deshmukh",
    city: "Banjara Hills, Hyderabad",
    zone: "Hyderabad Van",
    boxTemp: "24.0°C",
    transitDuration: "2h 05m",
    arrivalStatus: "Verified Healthy",
  },
];

export function DeliveryOperationsManager({ onAudit }: DeliveryOperationsManagerProps) {
  const { orders, updateOrderStatus, showToast } = useStore();

  const [subTab, setSubTab] = useState<DeliverySubTab>("dispatch");
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>("all");
  const [dispatchQueue, setDispatchQueue] = useState<DispatchRun[]>(INITIAL_DISPATCH_QUEUE);
  const [arrivalRows, setArrivalRows] = useState<ArrivalMonitorRow[]>(INITIAL_ARRIVAL_ROWS);

  // Cold-Chain Packing Checklist (#SL-9482 or selected run)
  const [activePackRunId, setActivePackRunId] = useState<string>("run-9482");
  const [packChecklist, setPackChecklist] = useState<Record<string, boolean>>({
    fasting: false,
    "double-bag": false,
    "o2-purge": false,
    "eps-coolpack": false,
    "qr-photo": false,
  });

  // Create Dispatch Run modal state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [draftZone, setDraftZone] = useState<Exclude<ZoneFilter, "all">>("Hyderabad Van");
  const [draftCustomer, setDraftCustomer] = useState("");
  const [draftDestination, setDraftDestination] = useState("");
  const [draftCargo, setDraftCargo] = useState("");
  const [draftCourier, setDraftCourier] = useState("Chilled Van #01 (Ramesh)");
  const [draftLinkedOrder, setDraftLinkedOrder] = useState("");

  // Active Track / Receipt modal
  const [inspectRun, setInspectRun] = useState<DispatchRun | null>(null);
  const [receiptRow, setReceiptRow] = useState<ArrivalMonitorRow | null>(null);

  const inTransitCount = useMemo(
    () => dispatchQueue.filter((r) => r.status === "Dispatched").length + 12,
    [dispatchQueue]
  );
  const readyCount = useMemo(
    () => dispatchQueue.filter((r) => r.status === "Ready").length,
    [dispatchQueue]
  );
  const weatherHoldCount = useMemo(
    () => dispatchQueue.filter((r) => r.status === "Weather Hold").length,
    [dispatchQueue]
  );
  const packingPendingCount = useMemo(
    () => dispatchQueue.filter((r) => r.status === "Packing").length,
    [dispatchQueue]
  );

  const filteredQueue = useMemo(() => {
    if (zoneFilter === "all") return dispatchQueue;
    return dispatchQueue.filter((r) => r.zone === zoneFilter);
  }, [dispatchQueue, zoneFilter]);

  const activePackRun = useMemo(
    () => dispatchQueue.find((r) => r.id === activePackRunId) ?? dispatchQueue[0],
    [dispatchQueue, activePackRunId]
  );

  const verifiedStepsCount = useMemo(
    () => PACKING_STEPS.filter((s) => Boolean(packChecklist[s.id])).length,
    [packChecklist]
  );

  const handleDispatchNow = (run: DispatchRun) => {
    const nextStatus: RunStatus = run.status === "Weather Hold" ? "Ready" : "Dispatched";
    setDispatchQueue((prev) =>
      prev.map((item) =>
        item.id === run.id
          ? {
              ...item,
              status: nextStatus,
              etaText:
                nextStatus === "Dispatched"
                  ? "Dispatched just now"
                  : "Weather hold cleared • Ready",
            }
          : item
      )
    );
    if (run.linkedStoreOrderId) {
      const storeStatus: OrderStatus = nextStatus === "Dispatched" ? "Shipped" : "Packed";
      updateOrderStatus(run.linkedStoreOrderId, storeStatus, `Delivery Ops: ${nextStatus}`);
    }
    onAudit(
      nextStatus === "Dispatched"
        ? `Dispatched ${run.orderId} (${run.zone}) via ${run.courier}`
        : `Cleared Weather Hold for ${run.orderId} -> Ready`
    );
    showToast(
      nextStatus === "Dispatched"
        ? `${run.orderId} dispatched on ${run.zone}`
        : `${run.orderId} moved from Weather Hold to Ready`
    );
  };

  const handleSealAndMoveToDispatch = () => {
    const allChecked: Record<string, boolean> = {};
    for (const s of PACKING_STEPS) {
      allChecked[s.id] = true;
    }
    setPackChecklist(allChecked);

    if (activePackRun) {
      setDispatchQueue((prev) =>
        prev.map((item) =>
          item.id === activePackRun.id && item.status === "Packing"
            ? { ...item, status: "Ready", etaText: "O2 sealed • Ready for van" }
            : item
        )
      );
      if (activePackRun.linkedStoreOrderId) {
        updateOrderStatus(
          activePackRun.linkedStoreOrderId,
          "Packed",
          "Cold-Chain & 70% O2 seal verified"
        );
      }
      onAudit(`Sealed cold-chain O2 pack for ${activePackRun.orderId} -> Ready for Dispatch`);
      showToast(`${activePackRun.orderId} sealed (5/5) & moved to Dispatch Ready`);
    }
  };

  const handleCreateDispatchRun = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDestination.trim() || !draftCargo.trim()) {
      showToast("Enter destination and livestock/cargo spec");
      return;
    }
    const cleanNum = Math.floor(9483 + Math.random() * 500);
    const linkedOrder = draftLinkedOrder
      ? orders.find((o) => o.id === draftLinkedOrder)
      : undefined;
    const orderLabel = linkedOrder ? `#${linkedOrder.id}` : `#SL-${cleanNum}`;
    const newRun: DispatchRun = {
      id: `run-${Date.now()}`,
      orderId: orderLabel,
      customer: draftCustomer.trim() || linkedOrder?.address.fullName || "Store Customer",
      destination: draftDestination.trim(),
      zone: draftZone,
      cargoSpec: draftCargo.trim(),
      o2Note:
        draftZone === "Hyderabad Van"
          ? "4h Van • 70% Medical O2 + Cool Pack"
          : draftZone === "AP/TS Express"
          ? "14h Bus • EPS Box + Cool Brick"
          : "Dry Goods / Air Ambient",
      courier:
        draftCourier.trim() ||
        (draftZone === "Hyderabad Van"
          ? "Chilled Van #01 (Ramesh)"
          : draftZone === "AP/TS Express"
          ? "Orange Cold-Express Cargo"
          : "BlueDart Priority Air"),
      etaText: "Queued in dispatch bay",
      status: "Ready",
      linkedStoreOrderId: linkedOrder?.id,
    };

    setDispatchQueue((prev) => [newRun, ...prev]);
    onAudit(`Created dispatch run ${newRun.orderId} for ${newRun.zone} (${newRun.destination})`);
    showToast(`Added ${newRun.orderId} to ${newRun.zone} dispatch queue`);
    setCreateModalOpen(false);
    setDraftCustomer("");
    setDraftDestination("");
    setDraftCargo("");
    setDraftLinkedOrder("");
  };

  const handlePingCustomer = (row: ArrivalMonitorRow) => {
    setArrivalRows((prev) =>
      prev.map((item) =>
        item.shipmentId === row.shipmentId ? { ...item, pinged: true } : item
      )
    );
    onAudit(`Sent 48h live-arrival WhatsApp check-in to ${row.customer} (${row.orderId})`);
    showToast(`Sent WhatsApp unboxing check-in to ${row.customer}`);
  };

  const handleIssueCredit = (row: ArrivalMonitorRow) => {
    setArrivalRows((prev) =>
      prev.map((item) =>
        item.shipmentId === row.shipmentId
          ? { ...item, arrivalStatus: "Credit Issued", creditAmountRupees: 450 }
          : item
      )
    );
    onAudit(`Issued ₹450 instant DOA credit for ${row.orderId} (${row.customer})`);
    showToast(`Issued ₹450 instant wallet credit for ${row.orderId}`);
  };

  const hydStops = dispatchQueue.filter((r) => r.zone === "Hyderabad Van").length;
  const apTsStops = dispatchQueue.filter((r) => r.zone === "AP/TS Express").length;
  const panIndiaStops = dispatchQueue.filter((r) => r.zone === "Pan-India Dry Goods").length;

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[108px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Livestock In Transit</p>
            <p className="text-[28px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {inTransitCount}
            </p>
            <p className="text-[11.5px] text-[#059669] font-semibold mt-2">
              All O2 bags within 22–26°C
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[108px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Ready for Van Dispatch</p>
            <p className="text-[28px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {readyCount}
            </p>
            <p className="text-[11.5px] text-[#64748B] font-medium mt-2">
              Hyderabad 4:30 PM &amp; 6:00 PM waves
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
            <PackageCheck className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#059669]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[108px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Live-Arrival Rate (30d)</p>
            <p className="text-[28px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              99.2%
            </p>
            <p className="text-[11.5px] text-[#2864F0] font-semibold mt-2">
              48-hour DOA guarantee active
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#0284C7]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[108px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Weather Hold Alerts</p>
            <p className="text-[28px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {weatherHoldCount}
            </p>
            <p className="text-[11.5px] text-[#D97706] font-semibold mt-2">
              {weatherHoldCount > 0 ? "North corridor >40°C heat alert" : "All routes clear"}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#D97706]" />
        </div>
      </div>

      {/* Sub-Tabs Navigation + Action */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Delivery Operations Sections">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "dispatch"}
            onClick={() => setSubTab("dispatch")}
            className={`inline-flex items-center gap-2 h-[36px] px-3.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
              subTab === "dispatch"
                ? "glossy-btn-primary text-white shadow-xs"
                : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2864F0]"
            }`}
          >
            <Route className="w-4 h-4" />
            <span>Dispatch &amp; Routes</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === "packing"}
            onClick={() => setSubTab("packing")}
            className={`inline-flex items-center gap-2 h-[36px] px-3.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
              subTab === "packing"
                ? "glossy-btn-primary text-white shadow-xs"
                : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2864F0]"
            }`}
          >
            <ThermometerSnowflake className="w-4 h-4" />
            <span>Cold-Chain &amp; O2 Packing</span>
            {packingPendingCount > 0 && (
              <span
                className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                  subTab === "packing"
                    ? "bg-white/20 text-white"
                    : "bg-[#FEF3C7] text-[#B45309]"
                }`}
              >
                {packingPendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === "tracking"}
            onClick={() => setSubTab("tracking")}
            className={`inline-flex items-center gap-2 h-[36px] px-3.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
              subTab === "tracking"
                ? "glossy-btn-primary text-white shadow-xs"
                : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2864F0]"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Live-Arrival Tracking</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-primary text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Dispatch Run</span>
        </button>
      </div>

      {/* SUB-TAB 1: DISPATCH & ROUTES */}
      {subTab === "dispatch" && (
        <div className="space-y-6">
          {/* 3 Delivery Zone Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Zone 1 • Chilled Van
                  </p>
                  <h3 className="text-[16px] font-bold text-[#0F172A] mt-0.5">
                    Hyderabad Metro Van
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                  Same-Day Active
                </span>
              </div>
              <div className="flex items-center justify-between text-[12.5px] text-[#475569] pt-2 border-t border-[#F1F5F9]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#2864F0]" />
                  Next Van: 4:30 PM
                </span>
                <span className="font-bold text-[#0F172A] tabular-nums">{hydStops} stops</span>
              </div>
            </div>

            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Zone 2 • Regional Overnight
                  </p>
                  <h3 className="text-[16px] font-bold text-[#0F172A] mt-0.5">
                    AP &amp; Telangana Express
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EFF6FF] text-[#2864F0] border border-[#BFDBFE]">
                  Next-Day O2
                </span>
              </div>
              <div className="flex items-center justify-between text-[12.5px] text-[#475569] pt-2 border-t border-[#F1F5F9]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#2864F0]" />
                  Hub Cutoff: 6:00 PM
                </span>
                <span className="font-bold text-[#0F172A] tabular-nums">{apTsStops} stops</span>
              </div>
            </div>

            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Zone 3 • National Air / Surface
                  </p>
                  <h3 className="text-[16px] font-bold text-[#0F172A] mt-0.5">
                    Pan-India Dry Goods
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                    weatherHoldCount > 0
                      ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                      : "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                  }`}
                >
                  {weatherHoldCount > 0 ? `${weatherHoldCount} Route Hold` : "Clear"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12.5px] text-[#475569] pt-2 border-t border-[#F1F5F9]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                  Delhi NCR &gt;40°C cap
                </span>
                <span className="font-bold text-[#0F172A] tabular-nums">{panIndiaStops} stops</span>
              </div>
            </div>
          </div>

          {/* Live Dispatch Queue Table */}
          <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold text-[#0F172A]">Live Dispatch Queue</h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Filter active chilled van &amp; express runs, release weather holds, or dispatch sealed O2 boxes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", "Hyderabad Van", "AP/TS Express", "Pan-India Dry Goods"] as const).map(
                  (zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setZoneFilter(zone)}
                      className={`h-[32px] px-3 rounded-[8px] text-[12px] font-semibold transition-all cursor-pointer border ${
                        zoneFilter === zone
                          ? "glossy-btn-primary text-white border-transparent"
                          : "glossy-btn-white text-[#475569] border-[#CBD5E1] hover:text-[#2864F0]"
                      }`}
                    >
                      {zone === "all" ? "All Zones" : zone}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Destination &amp; Zone</th>
                    <th className="py-3 px-4">Cargo &amp; O2 Spec</th>
                    <th className="py-3 px-4">Courier / Rider</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
                  {filteredQueue.map((run) => (
                    <tr key={run.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-bold text-[#0F172A] tabular-nums">{run.orderId}</p>
                        <p className="text-[11.5px] text-[#64748B]">{run.customer}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#0F172A]">{run.destination}</p>
                        <p className="text-[11.5px] text-[#2864F0] font-medium">{run.zone}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#0F172A]">{run.cargoSpec}</p>
                        <p className="text-[11.5px] text-[#64748B]">{run.o2Note}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#334155]">{run.courier}</p>
                        <p className="text-[11.5px] text-[#64748B]">{run.etaText}</p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            run.status === "Dispatched"
                              ? "bg-[#EFF6FF] text-[#2864F0] border-[#BFDBFE]"
                              : run.status === "Ready"
                              ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                              : run.status === "Packing"
                              ? "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                              : "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                          }`}
                        >
                          {run.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {run.status === "Packing" && (
                            <button
                              type="button"
                              onClick={() => {
                                setActivePackRunId(run.id);
                                setSubTab("packing");
                              }}
                              className="h-[32px] px-3 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer hover:text-[#2864F0]"
                            >
                              Verify O2 Pack
                            </button>
                          )}
                          {(run.status === "Packing" ||
                            run.status === "Ready" ||
                            run.status === "Weather Hold") && (
                            <button
                              type="button"
                              onClick={() => handleDispatchNow(run)}
                              className="h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                            >
                              {run.status === "Weather Hold" ? "Release Hold" : "Dispatch Now"}
                            </button>
                          )}
                          {run.status === "Dispatched" && (
                            <button
                              type="button"
                              onClick={() => setInspectRun(run)}
                              className="h-[32px] px-3 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[12px] font-semibold cursor-pointer"
                            >
                              Track Run
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: COLD-CHAIN & O2 PACKING */}
      {subTab === "packing" && (
        <div className="space-y-6">
          {/* 3 Telemetry Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">
                  Packing Bay Ambient
                </p>
                <p className="text-[26px] font-bold text-[#0F172A] tabular-nums mt-1">
                  23.8°C
                </p>
                <p className="text-[12px] text-[#059669] font-semibold mt-1">
                  Optimal AC + chiller balance
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                <ThermometerSnowflake className="w-5 h-5" />
              </div>
            </div>

            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">
                  Medical O2 Manifold
                </p>
                <p className="text-[26px] font-bold text-[#0F172A] tabular-nums mt-1">
                  1,840 PSI
                </p>
                <p className="text-[12px] text-[#2864F0] font-semibold mt-1">
                  Pure oxygen tank level 88%
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                <Wind className="w-5 h-5" />
              </div>
            </div>

            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">
                  Cool-Pack Inventory
                </p>
                <p className="text-[26px] font-bold text-[#0F172A] tabular-nums mt-1">
                  42 units
                </p>
                <p className="text-[12px] text-[#64748B] font-medium mt-1">
                  Phase-change 22°C bricks frozen
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#0284C7] flex items-center justify-center shrink-0">
                <Snowflake className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Active Pack Verification Checklist Card */}
          <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
            <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4 bg-[#F8FAFC]/80">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-[#2864F0]" />
                  <h2 className="text-[17px] font-bold text-[#0F172A]">
                    Active Pack Verification: {activePackRun?.orderId ?? "#SL-9482"}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-bold border tabular-nums ${
                      verifiedStepsCount === PACKING_STEPS.length
                        ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                        : "bg-[#EFF6FF] text-[#2864F0] border-[#BFDBFE]"
                    }`}
                  >
                    {verifiedStepsCount} / {PACKING_STEPS.length} Verified
                  </span>
                </div>
                <p className="text-[13px] text-[#64748B] mt-1">
                  {activePackRun?.cargoSpec ?? "8x Neon Tetra + 2x Java Fern"} •{" "}
                  {activePackRun?.destination ?? "Jubilee Hills, Hyderabad"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleSealAndMoveToDispatch}
                className="inline-flex items-center gap-2 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Seal &amp; Move to Dispatch</span>
              </button>
            </div>

            <div className="p-5 divide-y divide-[#F1F5F9]">
              {PACKING_STEPS.map((step) => {
                const checked = Boolean(packChecklist[step.id]);
                return (
                  <label
                    key={step.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3.5 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setPackChecklist((prev) => ({
                          ...prev,
                          [step.id]: e.target.checked,
                        }))
                      }
                      className="mt-0.5 h-4.5 w-4.5 rounded border-[#CBD5E1] text-[#2864F0] focus:ring-[#2864F0] cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[14px] font-semibold transition-colors ${
                          checked ? "text-[#059669]" : "text-[#0F172A] group-hover:text-[#2864F0]"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-[12.5px] text-[#64748B] mt-0.5">{step.detail}</p>
                    </div>
                    {checked && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#059669] shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Passed
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: LIVE-ARRIVAL TRACKING */}
      {subTab === "tracking" && (
        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold text-[#0F172A]">
                48-Hour Live-Arrival Guarantee Monitor
              </h2>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Audit box temperatures at delivery, request unboxing proof, or trigger instant wallet credits.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[12px] font-semibold border border-[#BFDBFE]">
              <Gauge className="w-3.5 h-3.5" />
              SLA Target: 99.0% Live Arrival
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 px-4">Shipment</th>
                  <th className="py-3 px-4">Customer &amp; City</th>
                  <th className="py-3 px-4">Box Temp / Transit</th>
                  <th className="py-3 px-4">Arrival Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
                {arrivalRows.map((row) => (
                  <tr key={row.shipmentId} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-bold text-[#0F172A]">{row.orderId}</p>
                      <p className="text-[11.5px] text-[#64748B] tabular-nums">{row.shipmentId}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#0F172A]">{row.customer}</p>
                      <p className="text-[11.5px] text-[#64748B]">
                        {row.city} • {row.zone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-bold text-[#0F172A] tabular-nums">{row.boxTemp}</p>
                      <p className="text-[11.5px] text-[#64748B]">{row.transitDuration}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          row.arrivalStatus === "Verified Healthy" || row.arrivalStatus === "Credit Issued"
                            ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                            : row.arrivalStatus === "Awaiting Customer Photo"
                            ? "bg-[#EFF6FF] text-[#2864F0] border-[#BFDBFE]"
                            : "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]"
                        }`}
                      >
                        {row.arrivalStatus === "Credit Issued"
                          ? `Credit Issued (₹${row.creditAmountRupees ?? 450})`
                          : row.arrivalStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {row.arrivalStatus === "Verified Healthy" && (
                          <button
                            type="button"
                            onClick={() => setReceiptRow(row)}
                            className="inline-flex items-center gap-1.5 h-[32px] px-3 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer hover:text-[#2864F0]"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            View Receipt
                          </button>
                        )}
                        {row.arrivalStatus === "Awaiting Customer Photo" && (
                          <button
                            type="button"
                            onClick={() => handlePingCustomer(row)}
                            className="inline-flex items-center gap-1.5 h-[32px] px-3 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[12px] font-semibold cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {row.pinged ? "Ping Sent" : "Ping Customer"}
                          </button>
                        )}
                        {row.arrivalStatus === "Heat Stress — 1 Tetra DOA" && (
                          <button
                            type="button"
                            onClick={() => handleIssueCredit(row)}
                            className="h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                          >
                            Issue Instant Credit
                          </button>
                        )}
                        {row.arrivalStatus === "Credit Issued" && (
                          <button
                            type="button"
                            onClick={() => setReceiptRow(row)}
                            className="h-[32px] px-3 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#059669] text-[12px] font-semibold cursor-pointer"
                          >
                            View Credit Note
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Dispatch Run Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-dispatch-title"
        >
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <div>
                <h3 id="create-dispatch-title" className="text-[16px] font-bold text-[#0F172A]">
                  Create Dispatch Run
                </h3>
                <p className="text-[12px] text-[#64748B]">
                  Assign sealed O2 bags or dry goods to an outgoing delivery zone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDispatchRun} className="p-5 space-y-4">
              {orders.length > 0 && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Link Store Order (Optional)
                  </label>
                  <select
                    value={draftLinkedOrder}
                    onChange={(e) => {
                      const id = e.target.value;
                      setDraftLinkedOrder(id);
                      const found = orders.find((o) => o.id === id);
                      if (found) {
                        setDraftCustomer(found.address.fullName);
                        setDraftDestination(`${found.address.city}, ${found.address.state}`);
                        setDraftCargo(
                          found.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")
                        );
                      }
                    }}
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] text-[#0F172A] bg-white"
                  >
                    <option value="">-- Manual dispatch run --</option>
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        #{o.id} — {o.address.fullName} ({o.address.city})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Route Zone
                </label>
                <select
                  value={draftZone}
                  onChange={(e) => setDraftZone(e.target.value as Exclude<ZoneFilter, "all">)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] text-[#0F172A] bg-white"
                >
                  <option value="Hyderabad Van">Hyderabad Van (Same-Day Chilled Van)</option>
                  <option value="AP/TS Express">AP/TS Express (Overnight O2 Hub)</option>
                  <option value="Pan-India Dry Goods">Pan-India Dry Goods (Air / Surface)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={draftCustomer}
                    onChange={(e) => setDraftCustomer(e.target.value)}
                    placeholder="e.g. Siddharth Rao"
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Customer &amp; Destination *
                  </label>
                  <input
                    type="text"
                    required
                    value={draftDestination}
                    onChange={(e) => setDraftDestination(e.target.value)}
                    placeholder="e.g. Madhapur, Hyderabad"
                    className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Livestock / Cargo *
                </label>
                <input
                  type="text"
                  required
                  value={draftCargo}
                  onChange={(e) => setDraftCargo(e.target.value)}
                  placeholder="e.g. 6x Cardinal Tetra + Seiryu Stone 3kg"
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Courier / Rider
                </label>
                <input
                  type="text"
                  value={draftCourier}
                  onChange={(e) => setDraftCourier(e.target.value)}
                  placeholder="Chilled Van #01 (Ramesh)"
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] text-[#0F172A]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="h-[36px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#334155] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Add to Dispatch Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Track Run / Receipt Quick Dialog */}
      {(inspectRun || receiptRow) && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h3 className="text-[15px] font-bold text-[#0F172A]">
                {inspectRun
                  ? `Telemetry: ${inspectRun.orderId}`
                  : `Live-Arrival Proof: ${receiptRow?.orderId}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setInspectRun(null);
                  setReceiptRow(null);
                }}
                aria-label="Close details"
                className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-[13px]">
              {inspectRun && (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Customer</span>
                    <span className="font-semibold text-[#0F172A]">{inspectRun.customer}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Destination</span>
                    <span className="font-semibold text-[#0F172A]">{inspectRun.destination}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Courier / Vehicle</span>
                    <span className="font-semibold text-[#2864F0]">{inspectRun.courier}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Cargo &amp; O2 Spec</span>
                    <span className="font-semibold text-[#0F172A] text-right max-w-[230px]">
                      {inspectRun.cargoSpec}
                    </span>
                  </div>
                  <div className="p-3 rounded-[10px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[12px] font-medium">
                    GPS chilled cargo telemetry nominal • Box temp holding at 24.1°C ({inspectRun.etaText}).
                  </div>
                </>
              )}

              {receiptRow && (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Shipment ID</span>
                    <span className="font-bold text-[#0F172A]">{receiptRow.shipmentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Customer</span>
                    <span className="font-semibold text-[#0F172A]">
                      {receiptRow.customer} ({receiptRow.city})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Delivery Box Temp</span>
                    <span className="font-bold text-[#059669]">{receiptRow.boxTemp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Transit Elapsed</span>
                    <span className="font-semibold text-[#0F172A]">{receiptRow.transitDuration}</span>
                  </div>
                  <div className="p-3 rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E40AF] text-[12px] font-medium">
                    {receiptRow.arrivalStatus === "Credit Issued"
                      ? `Instant DOA credit of ₹${receiptRow.creditAmountRupees ?? 450} recorded under 48-Hour Live-Arrival Guarantee.`
                      : "Unboxing video & sealed bag salinity/temp check archived on order timeline."}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
