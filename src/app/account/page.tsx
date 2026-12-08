"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Package,
  Fish,
  Heart,
  MapPin,
  ShieldAlert,
  User,
  Download,
  Trash2,
  Plus,
  RotateCcw,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Check,
  Plane,
  Home,
  ShoppingCart,
  Wallet,
  CreditCard,
  Copy,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPaise } from "@/lib/format";
import type { CustomerOrder, DoaClaim } from "@/types/aquarium";

type AccountTab = "orders" | "doa" | "aquariums" | "wishlists" | "addresses" | "profile" | "rewards";

export default function AccountPage() {
  const {
    products,
    profile,
    updateProfile,
    addresses,
    addAddress,
    setDefaultAddress,
    removeAddress,
    myAquariums,
    addAquarium,
    removeAquarium,
    wishlists,
    createWishlist,
    toggleWishlistItem,
    orders,
    cancelOrder,
    submitDoaClaim,
    submitReturnRequest,
    reorderToCart,
    addToCart,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AccountTab>("orders");
  const [orderFilter, setOrderFilter] = useState<string>("all");
  const [invoiceOrder, setInvoiceOrder] = useState<CustomerOrder | null>(null);

  // DOA / Return state
  const [doaOrderId, setDoaOrderId] = useState(orders.find((o) => o.hasLiveAnimal)?.id ?? "");
  const [doaResolution, setDoaResolution] = useState<DoaClaim["resolution"]>("Replacement");
  const [doaMedia, setDoaMedia] = useState("unboxing-sealed-bag.mp4");
  const [doaNotes, setDoaNotes] = useState("");

  const [retOrderId, setRetOrderId] = useState(orders[0]?.id ?? "");
  const [retReason, setRetReason] = useState("");
  const [retPhoto, setRetPhoto] = useState("sealed-item-photo.jpg");

  // MyAquariums state
  const [tankForm, setTankForm] = useState({
    name: "",
    litres: 60,
    waterType: "Planted" as "Freshwater" | "Marine" | "Planted" | "Brackish",
    setupDate: "2026-12-01",
    equipment: "",
    currentLivestock: "",
  });

  // Wishlists
  const [newWishlistName, setNewWishlistName] = useState("");

  // Address form
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    fullName: profile.name,
    phone: profile.phone,
    line1: "",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500033",
  });

  // Profile form
  const [profName, setProfName] = useState(profile.name);
  const [profEmail, setProfEmail] = useState(profile.email);
  const [profPhone, setProfPhone] = useState(profile.phone);
  const [gstin, setGstin] = useState("29ABCDE1234F1Z5");
  const [subSkipped, setSubSkipped] = useState(false);
  const [subFrequency, setSubFrequency] = useState("Every 4 weeks");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === "all") return true;
    if (orderFilter === "transit") return o.status === "Shipped" || o.status === "In packing" || o.status === "Packed";
    return o.status === orderFilter;
  });

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "SL";

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const totalWishlistItems = wishlists.reduce((acc, wl) => acc + wl.productIds.length, 0);

  const getOrderStepIndex = (status: CustomerOrder["status"]) => {
    switch (status) {
      case "Placed":
      case "Confirmed":
        return 0;
      case "In packing":
        return 1;
      case "Shipped":
        return 2;
      case "Delivered":
      case "DOA claimed":
        return 3;
      default:
        return -1;
    }
  };

  const handleDownloadData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      addresses,
      myAquariums,
      wishlists,
      orders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sea-land-aquarium-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded your personal account data (JSON)");
  };

  const tabs: { id: AccountTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "orders", label: "My Orders & Tracking", icon: Package },
    { id: "wishlists", label: "Saved Wishlist", icon: Heart },
    { id: "addresses", label: "Saved Addresses", icon: MapPin },
    { id: "aquariums", label: "MyAquariums", icon: Fish },
    { id: "doa", label: "DOA Claims & Returns", icon: ShieldAlert },
    { id: "profile", label: "Profile & Payments", icon: User },
    { id: "rewards", label: "Wallet & Subscriptions", icon: Wallet },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Account Profile Hero Banner */}
      <div className="bg-[#F0F6F5] rounded-2xl border border-[#BEC9C6]/60 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#123E46] text-white flex items-center justify-center text-xl sm:text-2xl font-extrabold shrink-0 shadow-sm">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#123E46]">
                {profile.name}
              </h1>
              <span className="bg-[#C9E6E0] text-[#123E46] text-xs font-bold px-3 py-0.5 rounded-full">
                Aquarist Club Member
              </span>
            </div>
            <p className="text-sm text-[#49635F] mt-1">
              {profile.email}
              {defaultAddr ? ` • ${defaultAddr.city}, ${defaultAddr.state}` : ""}
            </p>
            <p className="text-xs text-[#49635F]/80 mt-0.5">
              Manage live orders, 4-step oxygen transit tracking, GST invoices, DOA claims &amp; saved tanks
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="bg-white px-5 py-3 rounded-xl border border-[#BEC9C6]/70 text-center min-w-[100px] shadow-xs">
            <span className="block text-2xl font-extrabold text-[#123E46] font-mono">
              {orders.length}
            </span>
            <span className="text-xs font-medium text-[#49635F]">Orders</span>
          </div>
          <div className="bg-white px-5 py-3 rounded-xl border border-[#BEC9C6]/70 text-center min-w-[100px] shadow-xs">
            <span className="block text-2xl font-extrabold text-[#123E46] font-mono">
              {totalWishlistItems}
            </span>
            <span className="text-xs font-medium text-[#49635F]">Wishlist</span>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#123E46] text-white text-xs font-bold px-4 py-2.5 rounded-full transition shadow-xs"
          >
            Sign In / Permissions
          </Link>
        </div>
      </div>

      {/* Stitch Pill Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Account sections"
        className="flex flex-wrap items-center gap-2 border-b border-[#BEC9C6]/60 pb-4"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                active
                  ? "bg-[#004E47] text-white shadow-xs"
                  : "text-[#49635F] hover:bg-[#F0F6F5] hover:text-[#123E46]"
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-[#B5DED7]" : "text-[#004E47]"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="space-y-6">
          {/* TAB: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#BEC9C6] px-5 py-4">
                <div>
                  <h2 className="font-bold text-lg text-[#123E46]">
                    My Orders &amp; Tracking ({filteredOrders.length})
                  </h2>
                  <p className="text-xs text-[#49635F]">
                    Live oxygen-bag dispatch milestones, GST invoices &amp; 1-click reorder
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    {[
                      { key: "all", label: `All Orders (${orders.length})` },
                      { key: "transit", label: "In Transit" },
                      { key: "Delivered", label: "Delivered" },
                    ].map((pill) => (
                      <button
                        key={pill.key}
                        type="button"
                        onClick={() => setOrderFilter(pill.key)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                          orderFilter === pill.key
                            ? "bg-[#C9E6E0] text-[#123E46]"
                            : "bg-[#F0F6F5] text-[#49635F] hover:text-[#123E46]"
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                  <select
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    aria-label="Filter orders by status"
                    className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-1.5 text-xs font-semibold text-[#123E46]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="In packing">In packing</option>
                    <option value="Shipped">Shipped / In Transit</option>
                    <option value="Delivered">Delivered</option>
                    <option value="DOA claimed">DOA claimed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {filteredOrders.map((order) => {
                const canCancel = ["Placed", "Confirmed"].includes(order.status);
                const stepIdx = getOrderStepIndex(order.status);
                const trackingSteps = [
                  { label: "Order Confirmed", kind: "check" as const },
                  { label: "Oxygen Packed", kind: "check" as const },
                  { label: "In Transit", kind: "plane" as const },
                  { label: "Delivered", kind: "home" as const },
                ];
                const progressWidth = stepIdx > 0 ? `${(stepIdx / 3) * 100}%` : "0%";
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-[#BEC9C6] p-6 shadow-xs space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8F1EF] pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-bold text-lg text-[#123E46]">Order #{order.id}</span>
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                              order.status === "Cancelled"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-[#C9E6E0] text-[#123E46]"
                            }`}
                          >
                            {order.status}
                          </span>
                          {order.hasLiveAnimal && (
                            <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                              Live Fish • Oxygen Transit
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#49635F] mt-1">
                          Placed on {order.createdAt.slice(0, 10)} • Invoice:{" "}
                          <strong className="text-[#123E46]">{order.invoiceNumber}</strong> • Payment:{" "}
                          {order.paymentMethod}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-medium text-[#49635F]">Total</span>
                        <p className="font-mono font-bold text-lg text-[#123E46]">
                          {formatPaise(order.totalPaise)}
                        </p>
                      </div>
                    </div>

                    {/* Visual 4-Step Tracking Stepper */}
                    {stepIdx >= 0 ? (
                      <div className="py-2">
                        <div className="relative flex items-center justify-between">
                          <div className="absolute left-6 right-6 top-4 h-1 bg-[#E8F1EF] rounded-full z-0">
                            <div
                              className="h-full bg-[#17675F] rounded-full transition-all duration-300"
                              style={{ width: progressWidth }}
                            />
                          </div>
                          {trackingSteps.map((st, idx) => {
                            const completed = idx < stepIdx;
                            const active = idx === stepIdx;
                            return (
                              <div key={st.label} className="relative z-10 flex flex-col items-center gap-2 text-center">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                                    completed || active
                                      ? "bg-[#17675F] text-white"
                                      : "bg-[#E8F1EF] text-[#49635F]"
                                  } ${active ? "ring-4 ring-[#C9E6E0]" : ""}`}
                                >
                                  {st.kind === "check" && <Check className="w-4 h-4" />}
                                  {st.kind === "plane" && <Plane className="w-4 h-4" />}
                                  {st.kind === "home" && <Home className="w-4 h-4" />}
                                </div>
                                <span
                                  className={`text-[11px] sm:text-xs leading-tight ${
                                    active
                                      ? "font-bold text-[#123E46]"
                                      : completed
                                        ? "font-semibold text-[#17675F]"
                                        : "font-medium text-[#49635F]"
                                  }`}
                                >
                                  {st.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
                        Order Cancelled — refund / stock release processed.
                      </div>
                    )}

                    {/* Items */}
                    <div className="space-y-2.5 pt-1">
                      {order.items.map((item) => (
                        <div
                          key={item.sku}
                          className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#F7FBFA] border border-[#E8F1EF]"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-16 h-16 rounded-lg object-cover bg-[#F0F6F5] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-[#123E46] truncate">
                                {item.quantity}× {item.name}
                              </p>
                              <p className="text-xs text-[#49635F] mt-0.5">
                                {item.variantLabel} • SKU: {item.sku}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-sm text-[#123E46] shrink-0">
                            {formatPaise(item.unitPricePaise * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Status Timeline History */}
                    <div className="p-3 rounded-xl bg-[#F0F6F5]/70 border border-[#E8F1EF]">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#49635F] mb-2">
                        Status Audit Log
                      </p>
                      <div className="flex flex-wrap gap-3">
                        {order.statusHistory.map((h, idx) => (
                          <div key={`${h.status}-${idx}`} className="flex items-center gap-1.5 text-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#17675F]" />
                            <span className="font-semibold text-[#123E46]">{h.status}</span>
                            <span className="text-[#49635F]">({h.at})</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#F0F6F5] hover:bg-[#C9E6E0] text-[#123E46] px-4 py-2 rounded-full transition cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#004E47]" />
                        View GST Invoice
                      </button>

                      <button
                        type="button"
                        onClick={() => reorderToCart(order.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#004E47] hover:bg-[#123E46] text-white px-4 py-2 rounded-full transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reorder
                      </button>

                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => cancelOrder(order.id)}
                          className="text-xs font-bold text-rose-600 hover:bg-rose-50 px-3.5 py-2 rounded-full transition cursor-pointer"
                        >
                          Cancel Order
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#49635F] ml-auto flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {order.status === "Delivered"
                            ? "Delivered — DOA / Return available"
                            : "Cancellation locked once packing begins"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB: DOA CLAIMS & RETURNS */}
          {activeTab === "doa" && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* DOA Claim Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!doaOrderId) return;
                  submitDoaClaim(doaOrderId, {
                    resolution: doaResolution,
                    mediaName: doaMedia,
                    notes: doaNotes || "Sealed bag unboxing claim submitted",
                  });
                  setDoaNotes("");
                }}
                className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4"
              >
                <h2 className="font-extrabold text-lg text-[#123E46]">
                  File Livestock DOA Claim
                </h2>
                <p className="text-xs text-slate-500">
                  Upload unboxing photo/video within 2 hours of delivery showing the sealed bag and shipping label.
                </p>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Select Livestock Order</label>
                  <select
                    value={doaOrderId}
                    onChange={(e) => setDoaOrderId(e.target.value)}
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  >
                    {orders
                      .filter((o) => o.hasLiveAnimal)
                      .map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.id} — {o.status} ({o.createdAt.slice(0, 10)})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Preferred Resolution</label>
                  <select
                    value={doaResolution}
                    onChange={(e) => setDoaResolution(e.target.value as DoaClaim["resolution"])}
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  >
                    <option value="Replacement">Free Replacement Dispatch</option>
                    <option value="Store Credit">Instant Store Credit</option>
                    <option value="Refund">Refund to Original Payment Method</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Unboxing Photo / Video Proof
                  </label>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={(e) =>
                      setDoaMedia(e.target.files?.[0]?.name ?? "unboxing-sealed-bag.mp4")
                    }
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#C9E6E0] file:text-[#123E46] file:font-semibold"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Selected: {doaMedia}</p>
                </div>

                <textarea
                  value={doaNotes}
                  onChange={(e) => setDoaNotes(e.target.value)}
                  rows={2}
                  placeholder="Describe affected species & count..."
                  className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />

                <button
                  type="submit"
                  className="w-full bg-[#004E47] hover:bg-[#123E46] text-white font-bold text-sm py-3 rounded-xl cursor-pointer"
                >
                  Submit DOA Claim
                </button>
              </form>

              {/* Dry Goods Return Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!retOrderId || !retReason.trim()) return;
                  submitReturnRequest(retOrderId, {
                    reason: retReason.trim(),
                    photoName: retPhoto,
                  });
                  setRetReason("");
                }}
                className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4"
              >
                <h2 className="font-extrabold text-lg text-[#123E46]">
                  Dry Goods Return / Refund
                </h2>
                <p className="text-xs text-slate-500">
                  Equipment warranty &amp; sealed consumables only. Medicines and opened food are not returnable.
                </p>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Select Order</label>
                  <select
                    value={retOrderId}
                    onChange={(e) => setRetOrderId(e.target.value)}
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  >
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id} — {formatPaise(o.totalPaise)}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  value={retReason}
                  onChange={(e) => setRetReason(e.target.value)}
                  rows={3}
                  placeholder="Reason (e.g. Damaged sealed box, wrong wattage)..."
                  className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  required
                />

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Upload Item Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setRetPhoto(e.target.files?.[0]?.name ?? "sealed-item-photo.jpg")
                    }
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#C9E6E0] file:text-[#123E46] file:font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#123E46] hover:bg-[#004E47] text-white font-bold text-sm py-3 rounded-xl cursor-pointer"
                >
                  Request Dry Goods Return
                </button>
              </form>
            </div>
          )}

          {/* TAB: MY AQUARIUMS */}
          {activeTab === "aquariums" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#123E46]">MyAquariums ({myAquariums.length})</h2>
                  <p className="text-xs text-[#49635F]">
                    Save your home or office tank volumes for automatic fish stocking warnings at checkout
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("tank-name-input");
                    el?.scrollIntoView({ behavior: "smooth", block: "center" });
                    el?.focus();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#004E47] hover:bg-[#123E46] text-white text-sm font-semibold transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Tank
                </button>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-sky-950">
                <AlertTriangle className="w-5 h-5 text-[#004E47] shrink-0 mt-0.5" />
                <span>
                  Tanks saved here automatically power <strong>Cart Tank-Size Warnings</strong> — if you add a fish needing more litres than your largest saved tank, the cart alerts you before checkout.
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {myAquariums.map((tank) => (
                  <div
                    key={tank.id}
                    className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F1EF] text-[#004E47] uppercase">
                            {tank.waterType}
                          </span>
                          <span className="text-xs font-mono font-semibold text-[#49635F]">
                            Setup: {tank.setupDate}
                          </span>
                        </div>
                        <h3 className="font-extrabold text-base text-[#123E46]">{tank.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAquarium(tank.id)}
                        aria-label={`Remove ${tank.name}`}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-mono font-bold text-[#123E46] bg-[#F7FBFA] border border-[#E8F1EF] rounded-xl px-3 py-2">
                      Specs: {tank.litres} Litres • {tank.waterType} Habitat
                    </p>
                    <div className="space-y-1 text-xs text-[#49635F]">
                      <p>
                        <strong className="text-[#123E46]">Equipment:</strong> {tank.equipment || "Not listed"}
                      </p>
                      <p>
                        <strong className="text-[#123E46]">Current Livestock:</strong>{" "}
                        {tank.currentLivestock || "Cycling"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!tankForm.name.trim()) return;
                  addAquarium(tankForm);
                  setTankForm({
                    name: "",
                    litres: 60,
                    waterType: "Planted",
                    setupDate: "2026-12-01",
                    equipment: "",
                    currentLivestock: "",
                  });
                }}
                className="bg-white rounded-2xl border border-[#BEC9C6] p-6 grid sm:grid-cols-2 gap-3"
              >
                <h3 className="sm:col-span-2 font-bold text-[#123E46]">Add an Aquarium to MyAquariums</h3>
                <input
                  id="tank-name-input"
                  type="text"
                  placeholder="Tank Name (e.g. Office 60cm Reef)"
                  value={tankForm.name}
                  onChange={(e) => setTankForm({ ...tankForm, name: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  required
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={5}
                    placeholder="Litres"
                    value={tankForm.litres}
                    onChange={(e) => setTankForm({ ...tankForm, litres: Number(e.target.value) })}
                    className="w-28 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                    required
                  />
                  <select
                    value={tankForm.waterType}
                    onChange={(e) =>
                      setTankForm({
                        ...tankForm,
                        waterType: e.target.value as typeof tankForm.waterType,
                      })
                    }
                    className="flex-1 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  >
                    <option value="Planted">Planted</option>
                    <option value="Freshwater">Freshwater</option>
                    <option value="Marine">Marine</option>
                    <option value="Brackish">Brackish</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Equipment (filter, light, heater)"
                  value={tankForm.equipment}
                  onChange={(e) => setTankForm({ ...tankForm, equipment: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Current Livestock"
                  value={tankForm.currentLivestock}
                  onChange={(e) => setTankForm({ ...tankForm, currentLivestock: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 bg-[#004E47] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer"
                >
                  Save Tank Profile
                </button>
              </form>
            </div>
          )}

          {/* TAB: WISHLISTS (Many lists per PDF Page 7) */}
          {activeTab === "wishlists" && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createWishlist(newWishlistName);
                  setNewWishlistName("");
                }}
                className="bg-white rounded-2xl border border-[#BEC9C6] p-4 flex flex-wrap sm:flex-nowrap gap-2.5"
              >
                <input
                  type="text"
                  value={newWishlistName}
                  onChange={(e) => setNewWishlistName(e.target.value)}
                  placeholder="Create a new wishlist (e.g. Monsoon Shrimp Bowl)..."
                  className="flex-1 min-w-[200px] rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-[#123E46] hover:bg-[#004E47] text-white text-xs font-bold px-5 py-2.5 rounded-full transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> New List
                </button>
              </form>

              {wishlists.map((wl) => (
                <div key={wl.id} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-lg text-[#123E46]">
                      {wl.name}{" "}
                      <span className="text-sm font-mono font-semibold text-[#49635F]">
                        ({wl.productIds.length})
                      </span>
                    </h3>
                  </div>

                  {wl.productIds.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#BEC9C6] p-6 text-xs text-[#49635F]">
                      No items saved in this list yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {wl.productIds.map((pid) => {
                        const prod = products.find((p) => p.id === pid);
                        if (!prod) return null;
                        return (
                          <div
                            key={pid}
                            className="bg-white rounded-2xl border border-[#BEC9C6] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
                          >
                            <div className="aspect-[4/3] bg-[#F0F6F5] relative overflow-hidden">
                              <img
                                src={prod.images[0]}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => toggleWishlistItem(wl.id, prod.id)}
                                aria-label={`Remove ${prod.name} from ${wl.name}`}
                                className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 text-slate-500 hover:text-rose-600 flex items-center justify-center shadow-xs cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                              <div>
                                <p className="text-xs font-semibold text-[#17675F] capitalize mb-1">
                                  {prod.category.replace(/-/g, " ")}
                                </p>
                                <Link
                                  href={`/product/${prod.slug}`}
                                  className="font-bold text-sm text-[#123E46] hover:text-[#004E47] line-clamp-2"
                                >
                                  {prod.name}
                                </Link>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8F1EF]">
                                <span className="font-mono font-bold text-[#123E46]">
                                  {formatPaise(prod.variants[0].pricePaise)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => addToCart(prod.id, prod.variants[0].id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#004E47] hover:bg-[#123E46] text-white text-xs font-semibold transition cursor-pointer"
                                >
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                  Add to Cart
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB: ADDRESSES */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`bg-white rounded-2xl p-6 space-y-2.5 shadow-xs ${
                      addr.isDefault ? "border-2 border-[#004E47]" : "border border-[#BEC9C6]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#123E46]">{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46]">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(addr.id)}
                            className="text-xs font-semibold text-[#004E47] hover:underline cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeAddress(addr.id)}
                          aria-label={`Remove ${addr.label} address`}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="font-bold text-sm text-[#123E46]">{addr.fullName}</p>
                    <p className="text-xs text-[#49635F] leading-relaxed">{addr.line1}</p>
                    <p className="text-xs text-[#49635F]">
                      {addr.city}, {addr.state} — <span className="font-mono">{addr.pincode}</span>
                    </p>
                    <p className="text-xs font-mono text-[#49635F] pt-1">{addr.phone}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newAddr.line1.trim()) return;
                  addAddress({ ...newAddr, isDefault: false });
                  setNewAddr({ ...newAddr, line1: "" });
                }}
                className="bg-white rounded-2xl border border-[#BEC9C6] p-6 grid sm:grid-cols-2 gap-3"
              >
                <h3 className="sm:col-span-2 font-bold text-[#123E46]">Add New Address</h3>
                <input
                  type="text"
                  placeholder="Label (Home / Office)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Street / Flat / Landmark"
                  value={newAddr.line1}
                  onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="PIN Code"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 bg-[#123E46] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}

          {/* TAB: PROFILE & SECURITY */}
          {activeTab === "profile" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateProfile({ name: profName, email: profEmail, phone: profPhone });
                  }}
                  className="grid sm:grid-cols-2 gap-4"
                >
                  <h2 className="sm:col-span-2 font-extrabold text-lg text-[#123E46]">
                    Profile &amp; Security
                  </h2>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                      className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 mb-1">Email</label>
                    <input
                      type="email"
                      value={profEmail}
                      onChange={(e) => setProfEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="bg-[#004E47] hover:bg-[#17675F] text-white font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer transition"
                    >
                      Save Profile Changes
                    </button>
                  </div>
                </form>

                <div className="border-t border-[#E8F1EF] pt-5 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadData}
                    className="inline-flex items-center gap-2 text-sm font-bold bg-[#F0F6F5] hover:bg-[#C9E6E0] text-[#123E46] px-4 py-2.5 rounded-full cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#004E47]" />
                    Download My Data (DPDP JSON)
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 hover:bg-rose-50 px-4 py-2.5 rounded-full cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Account
                  </button>
                </div>
              </div>

              <section className="bg-white rounded-2xl border border-[#BEC9C6] p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-extrabold text-lg text-[#123E46] flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-[#17675F]" />
                      Payment Methods &amp; GSTIN
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] text-xs font-bold whitespace-nowrap">
                      Razorpay Secured
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F0F6F5]">
                      <span className="text-sm font-bold text-[#123E46]">UPI: sealand.user@okhdfcbank</span>
                      <span className="text-xs font-bold text-[#17675F]">Primary P1</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F0F6F5]">
                      <span className="text-sm font-semibold text-[#123E46]">HDFC Visa •••• 4821 (Saved Card)</span>
                      <span className="text-xs text-[#49635F]">NetBanking / Wallets</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F0F6F5]">
                      <span className="text-sm font-semibold text-[#123E46]">COD Eligible (Dry Goods Only)</span>
                      <span className="text-xs font-mono text-[#49635F]">PIN {defaultAddr?.pincode ?? "500033"}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E8F1EF] flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-600">
                    Business Invoice GSTIN (Optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="29ABCDE1234F1Z5"
                      className="flex-1 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3.5 py-2 text-sm font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => showToast(`Saved billing GSTIN ${gstin || "removed"}`)}
                      className="px-4 py-2 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-bold cursor-pointer"
                    >
                      Save GSTIN
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB: WALLET & SUBSCRIPTIONS */}
          {activeTab === "rewards" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <article className="bg-white rounded-2xl border border-[#BEC9C6] p-6 flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#49635F]">Store Wallet Balance</span>
                  <span className="text-2xl font-extrabold text-[#123E46] font-mono tabular-nums">
                    ₹420
                  </span>
                  <span className="text-xs text-[#49635F]">
                    Includes DOA store credits &amp; gift cards
                  </span>
                </article>

                <article className="bg-white rounded-2xl border border-[#BEC9C6] p-6 flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#49635F]">Loyalty Points</span>
                  <span className="text-2xl font-extrabold text-[#17675F] font-mono tabular-nums">
                    1,280 pts
                  </span>
                  <span className="text-xs text-[#49635F]">
                    Redeemable at checkout (₹128 value)
                  </span>
                </article>

                <article className="bg-white rounded-2xl border border-[#BEC9C6] p-6 flex flex-col gap-2">
                  <span className="text-xs font-bold text-[#49635F]">Referral Code</span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-lg text-[#123E46]">
                      SEALAND-AQUA20
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText("SEALAND-AQUA20");
                        showToast("Copied referral code SEALAND-AQUA20");
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#C9E6E0] hover:bg-[#B5DED7] text-[#123E46] text-xs font-bold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </button>
                  </div>
                  <span className="text-xs text-[#49635F]">
                    Give ₹150, get ₹150 on first live order
                  </span>
                </article>
              </div>

              <section className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-lg text-[#123E46]">
                      Subscribe &amp; Save (Repeat Orders)
                    </h2>
                    <p className="text-xs text-[#49635F]">
                      Auto-deliver fish food &amp; filter media with 10% member savings.
                    </p>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-[#B5DED7] text-[#123E46] text-xs font-bold">
                    Aquarist Club Active
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F0F6F5]">
                  <div>
                    <p className="font-bold text-sm text-[#123E46]">
                      Hikari Micro Pellets (45g) + Activated Carbon Media
                    </p>
                    <p className="text-xs text-[#49635F] mt-0.5">
                      {subFrequency} • Next shipment: {subSkipped ? "15 Jan 2027 (Skipped Dec)" : "18 Dec 2026"} • ₹540/delivery
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSubSkipped((prev) => !prev);
                        showToast(
                          !subSkipped
                            ? "Skipped next 18 Dec subscription delivery"
                            : "Restored 18 Dec subscription delivery"
                        );
                      }}
                      className="px-4 py-2 rounded-full border border-[#BEC9C6] bg-white hover:bg-[#E8F1EF] text-xs font-bold text-[#123E46] cursor-pointer"
                    >
                      {subSkipped ? "Restore Next" : "Skip Next"}
                    </button>
                    <select
                      aria-label="Subscription delivery cadence"
                      value={subFrequency}
                      onChange={(e) => {
                        setSubFrequency(e.target.value);
                        showToast(`Subscription frequency updated to ${e.target.value}`);
                      }}
                      className="px-3.5 py-2 rounded-full bg-[#004E47] text-white text-xs font-bold cursor-pointer border-0"
                    >
                      <option value="Every 2 weeks">Every 2 weeks</option>
                      <option value="Every 4 weeks">Every 4 weeks</option>
                      <option value="Every 8 weeks">Every 8 weeks</option>
                    </select>
                  </div>
                </div>
              </section>
            </div>
          )}
      </div>

      {/* GST Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#BEC9C6] pb-3">
              <div>
                <p className="text-xs font-bold uppercase text-[#004E47]">Tax Invoice</p>
                <h3 className="font-extrabold text-lg text-[#123E46]">{invoiceOrder.invoiceNumber}</h3>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="text-sm font-bold text-slate-500 cursor-pointer"
              >
                Close ✕
              </button>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p><strong>Seller:</strong> Sea Land Aquarium • GSTIN: 36AABCS1429M1Z5</p>
              <p><strong>Billed To:</strong> {invoiceOrder.address.fullName}, {invoiceOrder.address.line1}, {invoiceOrder.address.city}</p>
            </div>
            <div className="border-t border-b border-[#E8F1EF] py-3 space-y-2 text-xs">
              {invoiceOrder.items.map((it) => (
                <div key={it.sku} className="flex justify-between">
                  <span>{it.quantity}× {it.name} ({it.sku})</span>
                  <span className="font-bold">{formatPaise(it.unitPricePaise * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPaise(invoiceOrder.subtotalPaise)}</span></div>
              <div className="flex justify-between"><span>GST</span><span>{formatPaise(invoiceOrder.gstPaise)}</span></div>
              <div className="flex justify-between"><span>Live Packing</span><span>{formatPaise(invoiceOrder.packingChargePaise)}</span></div>
              <div className="flex justify-between text-sm font-extrabold text-[#123E46] pt-1">
                <span>Total</span><span>{formatPaise(invoiceOrder.totalPaise)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full bg-[#123E46] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer"
            >
              Print / Save PDF Invoice
            </button>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-[#123E46]">Request Account Deletion?</h3>
            <p className="text-sm text-slate-600">
              Per DPDP Act 2023, your personal contact details are erased while statutory GST invoice records remain archived as required by law.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-semibold cursor-pointer"
              >
                Keep Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  showToast("Deletion request logged (demo preview)");
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-bold cursor-pointer"
              >
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
