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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPaise, tText } from "@/lib/format";
import type { CustomerOrder, DoaClaim } from "@/types/aquarium";

type AccountTab = "orders" | "doa" | "aquariums" | "wishlists" | "addresses" | "profile";

export default function AccountPage() {
  const {
    lang,
    products,
    setLang,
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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const filteredOrders = orders.filter((o) =>
    orderFilter === "all" ? true : o.status === orderFilter
  );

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
    { id: "orders", label: "My Orders", icon: Package },
    { id: "doa", label: "DOA Claims & Returns", icon: ShieldAlert },
    { id: "aquariums", label: "MyAquariums", icon: Fish },
    { id: "wishlists", label: "Wishlists", icon: Heart },
    { id: "addresses", label: "Addresses", icon: MapPin },
    { id: "profile", label: "Profile & Security", icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123E46]">
            {lang === "te" ? "నా ఖాతా" : `Welcome back, ${profile.name}`}
          </h1>
          <p className="text-sm text-slate-500">
            Manage orders, GST invoices, DOA claims, saved tanks &amp; wishlists
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#BEC9C6] p-2.5 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#123E46] text-white"
                    : "text-slate-700 hover:bg-[#F0F6F5]"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-[#B5DED7]" : "text-[#004E47]"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* TAB: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#BEC9C6] p-4">
                <h2 className="font-bold text-[#123E46]">Order History ({filteredOrders.length})</h2>
                <select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-1.5 text-sm font-semibold"
                >
                  <option value="all">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="In packing">In packing</option>
                  <option value="Delivered">Delivered</option>
                  <option value="DOA claimed">DOA claimed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {filteredOrders.map((order) => {
                const canCancel = ["Placed", "Confirmed"].includes(order.status);
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8F1EF] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#123E46]">{order.id}</span>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46]">
                            {order.status}
                          </span>
                          {order.hasLiveAnimal && (
                            <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                              Live Fish
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Invoice: <strong>{order.invoiceNumber}</strong> • Payment: {order.paymentMethod}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-extrabold text-base text-[#123E46]">
                          {formatPaise(order.totalPaise)}
                        </p>
                        <p className="text-xs text-slate-400">{order.createdAt.slice(0, 10)}</p>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.sku} className="flex items-center justify-between gap-3 text-sm">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image}
                              alt={tText(item.name, lang)}
                              className="w-11 h-11 rounded-lg object-cover bg-[#F0F6F5]"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#123E46] truncate">
                                {item.quantity}× {tText(item.name, lang)}
                              </p>
                              <p className="text-xs text-slate-500">{item.variantLabel} • {item.sku}</p>
                            </div>
                          </div>
                          <span className="font-bold text-[#123E46] shrink-0">
                            {formatPaise(item.unitPricePaise * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Status Timeline */}
                    <div className="p-3 rounded-xl bg-[#F7FBFA] border border-[#E8F1EF]">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Status Timeline
                      </p>
                      <div className="flex flex-wrap gap-3">
                        {order.statusHistory.map((h, idx) => (
                          <div key={`${h.status}-${idx}`} className="flex items-center gap-1.5 text-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="font-semibold text-[#123E46]">{h.status}</span>
                            <span className="text-slate-400">({h.at})</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#F0F6F5] hover:bg-[#C9E6E0] text-[#123E46] px-3.5 py-2 rounded-xl cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#004E47]" />
                        View GST Invoice
                      </button>

                      <button
                        type="button"
                        onClick={() => reorderToCart(order.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#004E47] hover:bg-[#123E46] text-white px-3.5 py-2 rounded-xl cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reorder
                      </button>

                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => cancelOrder(order.id)}
                          className="text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl cursor-pointer"
                        >
                          Cancel Order
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 ml-auto flex items-center gap-1">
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
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-sky-950">
                <AlertTriangle className="w-5 h-5 text-[#004E47] shrink-0 mt-0.5" />
                <span>
                  Tanks saved here automatically power <strong>Cart Tank-Size Warnings</strong> — if you add a fish needing more litres than your largest saved tank, the cart alerts you before checkout.
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {myAquariums.map((tank) => (
                  <div key={tank.id} className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-bold text-[#004E47] uppercase">{tank.waterType}</span>
                        <h3 className="font-extrabold text-base text-[#123E46]">{tank.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAquarium(tank.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-bold text-[#123E46]">
                      Volume: {tank.litres} Litres • Setup {tank.setupDate}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong>Equipment:</strong> {tank.equipment || "Not listed"}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong>Current Livestock:</strong> {tank.currentLivestock || "Cycling"}
                    </p>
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
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createWishlist(newWishlistName);
                  setNewWishlistName("");
                }}
                className="bg-white rounded-2xl border border-[#BEC9C6] p-4 flex gap-2"
              >
                <input
                  type="text"
                  value={newWishlistName}
                  onChange={(e) => setNewWishlistName(e.target.value)}
                  placeholder="Create a new wishlist (e.g. Monsoon Shrimp Bowl)..."
                  className="flex-1 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 bg-[#123E46] text-white text-xs font-bold px-4 rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> New List
                </button>
              </form>

              {wishlists.map((wl) => (
                <div key={wl.id} className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-3">
                  <h3 className="font-extrabold text-[#123E46]">
                    {wl.name} ({wl.productIds.length})
                  </h3>
                  {wl.productIds.length === 0 ? (
                    <p className="text-xs text-slate-500">No items saved in this list yet.</p>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {wl.productIds.map((pid) => {
                        const prod = products.find((p) => p.id === pid);
                        if (!prod) return null;
                        return (
                          <div
                            key={pid}
                            className="p-3 rounded-xl bg-[#F7FBFA] border border-[#E8F1EF] flex items-center gap-3"
                          >
                            <img
                              src={prod.images[0]}
                              alt={tText(prod.name, lang)}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div className="flex-1 min-w-0">
                              <Link
                                href={`/product/${prod.slug}`}
                                className="font-bold text-xs text-[#123E46] hover:text-[#004E47] truncate block"
                              >
                                {tText(prod.name, lang)}
                              </Link>
                              <p className="text-xs text-slate-500">
                                {formatPaise(prod.variants[0].pricePaise)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => addToCart(prod.id, prod.variants[0].id)}
                              className="text-xs font-bold text-[#004E47] hover:underline cursor-pointer"
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlistItem(wl.id, prod.id)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#004E47]">
                        {addr.label} {addr.isDefault ? "• Default" : ""}
                      </span>
                      <div className="flex gap-2">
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
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="font-bold text-sm text-[#123E46]">{addr.fullName}</p>
                    <p className="text-xs text-slate-600">{addr.line1}</p>
                    <p className="text-xs text-slate-600">
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                    <p className="text-xs text-slate-500">{addr.phone}</p>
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
            <div className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile({ name: profName, email: profEmail, phone: profPhone });
                }}
                className="grid sm:grid-cols-2 gap-4"
              >
                <h2 className="sm:col-span-2 font-extrabold text-lg text-[#123E46]">
                  Profile, Language &amp; Privacy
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
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Email</label>
                  <input
                    type="email"
                    value={profEmail}
                    onChange={(e) => setProfEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Preferred Language</label>
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value as "en" | "te")}
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  >
                    <option value="en">English</option>
                    <option value="te">తెలుగు (Telugu)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="bg-[#004E47] text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>

              <div className="border-t border-[#E8F1EF] pt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleDownloadData}
                  className="inline-flex items-center gap-2 text-sm font-bold bg-[#F0F6F5] hover:bg-[#C9E6E0] text-[#123E46] px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#004E47]" />
                  Download My Data (DPDP JSON)
                </button>

                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 hover:bg-rose-50 px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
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
                  <span>{it.quantity}× {it.name.en} ({it.sku})</span>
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
