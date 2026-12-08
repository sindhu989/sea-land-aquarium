"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import type { PaymentMethod } from "@/types/aquarium";
import { useStore } from "@/context/StoreContext";
import { formatPaise } from "@/lib/format";

type ShippingMode = "express" | "pickup";
type PayTabKey = "upi" | "card" | "netbank" | "cod" | "emi";

export default function CheckoutPage() {
  const {
    products,
    profile,
    loginWithOtp,
    addresses,
    addAddress,
    cart,
    cartSummary,
    updateCartQty,
    appliedCouponCode,
    applyCoupon,
    removeCoupon,
    placeOrder,
    showToast,
  } = useStore();

  const [otpPhone, setOtpPhone] = useState(profile.phone);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? ""
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    fullName: profile.name,
    phone: profile.phone,
    line1: "",
    line2: "",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500033",
  });

  const [shippingMode, setShippingMode] = useState<ShippingMode>("express");
  const [payTab, setPayTab] = useState<PayTabKey>("upi");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");

  // Detailed payment sub-fields
  const [upiId, setUpiId] = useState("karthik.rao@okhdfcbank");
  const [netbankMode, setNetbankMode] = useState<"netbank" | "wallet">("netbank");
  const [emiPlan, setEmiPlan] = useState("Simpl / LazyPay (Pay in 15 days — 0% fee)");

  // Summary toggles
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);
  const [businessGstin, setBusinessGstin] = useState("");
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const [acceptLiveTerms, setAcceptLiveTerms] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  if (placedOrderId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-[#BEC9C6] p-8 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#123E46]">Order Confirmed!</h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            Thank you for shopping with Sea Land Aquarium. Your GST invoice has been generated and your
            livestock/equipment batch is queued for pure-oxygen packing.
          </p>
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#F0F6F5] font-mono text-sm font-bold text-[#123E46]">
            Order #{placedOrderId}
          </span>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/account"
              className="bg-[#004E47] hover:bg-[#123E46] text-white font-bold px-6 py-3 rounded-full text-sm transition"
            >
              View Order &amp; GST Invoice
            </Link>
            <Link
              href="/shop"
              className="bg-[#F0F6F5] hover:bg-[#C9E6E0] text-[#123E46] font-semibold px-6 py-3 rounded-full text-sm transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#123E46]">Nothing to Checkout</h1>
        <p className="text-sm text-slate-500">Add items to your cart before proceeding to checkout.</p>
        <Link
          href="/shop"
          className="inline-block bg-[#004E47] text-white font-bold px-6 py-3 rounded-full"
        >
          Go to Catalog
        </Link>
      </div>
    );
  }

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.line1.trim()) return;
    addAddress({ ...newAddr, isDefault: true });
    setShowNewAddress(false);
  };

  const handleSelectPayTab = (tab: PayTabKey) => {
    if (tab === "cod" && cartSummary.hasLiveAnimal) {
      showToast("COD is disabled when cart contains live fish or invertebrates");
      return;
    }
    setPayTab(tab);
    if (tab === "upi") setPaymentMethod("UPI");
    else if (tab === "card") setPaymentMethod("Card (Razorpay)");
    else if (tab === "netbank")
      setPaymentMethod(netbankMode === "wallet" ? "Wallet" : "Net Banking");
    else if (tab === "cod") setPaymentMethod("Cash on Delivery");
    else if (tab === "emi") setPaymentMethod("Card (Razorpay)");
  };

  const handleApplyPromo = () => {
    const trimmed = promoCodeInput.trim().toUpperCase();
    if (!trimmed) return;
    const res = applyCoupon(trimmed);
    setPromoFeedback(res.message);
    if (res.ok) setPromoCodeInput("");
  };

  const packingChargeAdjustedPaise =
    shippingMode === "pickup" ? 0 : cartSummary.packingChargePaise;
  const loyaltyDiscountPaise = useLoyaltyPoints ? 12800 : 0; // 1,280 pts = ₹128
  const payablePaise = Math.max(
    0,
    cartSummary.subtotalPaise -
      cartSummary.discountPaise +
      cartSummary.gstPaise +
      packingChargeAdjustedPaise -
      loyaltyDiscountPaise
  );

  const handlePlaceOrder = () => {
    if (cartSummary.hasLiveAnimal && !acceptLiveTerms) return;
    const notesParts: string[] = [];
    if (shippingMode === "pickup") notesParts.push("Store Pickup (Hyderabad Hub)");
    if (useLoyaltyPoints) notesParts.push("Loyalty Points Redeemed: 1,280 pts (-₹128)");
    if (businessGstin.trim()) notesParts.push(`Buyer GSTIN: ${businessGstin.trim().toUpperCase()}`);
    if (payTab === "upi" && upiId.trim()) notesParts.push(`UPI: ${upiId.trim()}`);
    if (payTab === "emi") notesParts.push(`EMI/PayLater: ${emiPlan}`);
    if (orderNote.trim()) notesParts.push(orderNote.trim());

    const created = placeOrder({
      addressId: selectedAddressId || addresses[0]?.id,
      paymentMethod,
      orderNote: notesParts.length > 0 ? notesParts.join(" • ") : undefined,
    });
    if (created) {
      setPlacedOrderId(created.id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#BEC9C6]/60 pb-5">
        <div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004E47] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Cart</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123E46]">
            Secure Aquarium Checkout
          </h1>
          <p className="text-sm text-[#49635F] mt-0.5">
            Complete your delivery details for oxygen-packed live livestock and equipment dispatch.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C9E6E0] text-[#123E46] text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-[#004E47]" />
          <span>100% Live Arrival Guarantee</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer OTP Verification */}
          <section className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-base text-[#123E46]">Customer Verification (OTP)</h2>
              {profile.isLoggedIn && (
                <span className="text-xs font-bold text-[#004E47] bg-[#E8F1EF] px-3 py-1 rounded-full">
                  Verified: {profile.name} ({profile.phone})
                </span>
              )}
            </div>

            {!profile.isLoggedIn || otpSent ? (
              <div className="flex flex-wrap gap-2 items-center pt-1">
                <input
                  type="text"
                  value={otpPhone}
                  onChange={(e) => setOtpPhone(e.target.value)}
                  placeholder="+91 98490 00000"
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm font-mono"
                />
                {!otpSent ? (
                  <button
                    type="button"
                    onClick={() => setOtpSent(true)}
                    className="bg-[#123E46] text-white text-xs font-bold px-4 py-2.5 rounded-full cursor-pointer"
                  >
                    Send OTP
                  </button>
                ) : (
                  <>
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="4-digit OTP"
                      className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm w-36 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        loginWithOtp(otpPhone);
                        setOtpSent(false);
                      }}
                      className="bg-[#004E47] text-white text-xs font-bold px-4 py-2.5 rounded-full cursor-pointer"
                    >
                      Verify
                    </button>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOtpSent(true)}
                className="text-xs font-semibold text-[#004E47] hover:underline cursor-pointer"
              >
                Switch phone number via OTP
              </button>
            )}
          </section>

          {/* 1. Delivery Address */}
          <section className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-[#123E46] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#004E47]" />
                1. Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#004E47] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Address
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {addresses.map((addr) => {
                const selected = addr.id === selectedAddressId;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`text-left p-4 rounded-2xl border transition cursor-pointer ${
                      selected
                        ? "border-2 border-[#004E47] bg-[#F0F6F5]"
                        : "border-[#BEC9C6] bg-white hover:bg-[#F7FBFA]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#004E47]">
                        {addr.label}
                      </span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-[#004E47]" />}
                    </div>
                    <p className="font-bold text-sm text-[#123E46]">{addr.fullName}</p>
                    <p className="text-xs text-slate-600 mt-1">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}
                    </p>
                    <p className="text-xs text-slate-600">
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-1">{addr.phone}</p>
                  </button>
                );
              })}
            </div>

            {showNewAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="p-4 rounded-2xl bg-[#F7FBFA] border border-[#BEC9C6] grid sm:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  placeholder="Label (Home / Office)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-white px-3 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Address Line 1"
                  value={newAddr.line1}
                  onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-[#BEC9C6] bg-white px-3 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-white px-3 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="PIN Code"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  className="rounded-xl border border-[#BEC9C6] bg-white px-3 py-2 text-sm font-mono"
                  required
                />
                <button
                  type="submit"
                  className="sm:col-span-2 bg-[#123E46] text-white font-bold text-sm py-2.5 rounded-full cursor-pointer"
                >
                  Save &amp; Use Address
                </button>
              </form>
            )}
          </section>

          {/* 2. Live Oxygen Shipping Method */}
          <section className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4">
            <h2 className="font-bold text-lg text-[#123E46] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#004E47]" />
              2. Live Oxygen Shipping
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`rounded-2xl p-4 flex items-start gap-3 cursor-pointer transition ${
                  shippingMode === "express"
                    ? "border-2 border-[#004E47] bg-[#F0F6F5]"
                    : "border border-[#BEC9C6] bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="shipping-method"
                  checked={shippingMode === "express"}
                  onChange={() => setShippingMode("express")}
                  className="mt-1 accent-[#004E47]"
                />
                <div>
                  <p className="font-bold text-sm text-[#123E46]">Express Oxygen Air (24h)</p>
                  <p className="text-xs text-[#49635F] mt-0.5">Insulated EPS box + phase-change cool pack</p>
                  <p className="font-mono text-xs font-bold text-[#17675F] mt-1.5">
                    {cartSummary.packingChargePaise > 0
                      ? `${formatPaise(cartSummary.packingChargePaise)} insulated pack`
                      : "Free"}
                  </p>
                </div>
              </label>

              <label
                className={`rounded-2xl p-4 flex items-start gap-3 cursor-pointer transition ${
                  shippingMode === "pickup"
                    ? "border-2 border-[#004E47] bg-[#F0F6F5]"
                    : "border border-[#BEC9C6] bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="shipping-method"
                  checked={shippingMode === "pickup"}
                  onChange={() => setShippingMode("pickup")}
                  className="mt-1 accent-[#004E47]"
                />
                <div>
                  <p className="font-bold text-sm text-[#123E46]">Store Pickup (Hyderabad Hub)</p>
                  <p className="text-xs text-[#49635F] mt-0.5">Ready in 2 hours, zero transit stress</p>
                  <p className="font-mono text-xs font-bold text-[#17675F] mt-1.5">Free</p>
                </div>
              </label>
            </div>
          </section>

          {/* 3. Payment Method (5 Stitch Tabs + Razorpay Secured Badge) */}
          <section className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-lg text-[#123E46]">3. Payment Method</h2>
              <span className="px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] text-xs font-bold whitespace-nowrap">
                Razorpay Secured
              </span>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Payment modes">
              {[
                { key: "upi" as const, label: "UPI (GPay / PhonePe)" },
                { key: "card" as const, label: "Saved Cards" },
                { key: "netbank" as const, label: "NetBanking & Wallets" },
                { key: "cod" as const, label: "COD (Dry Goods)" },
                { key: "emi" as const, label: "EMI & Pay Later" },
              ].map((t) => {
                const active = payTab === t.key;
                const isCodDisabled = t.key === "cod" && cartSummary.hasLiveAnimal;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    disabled={isCodDisabled}
                    onClick={() => handleSelectPayTab(t.key)}
                    className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      isCodDisabled
                        ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                        : active
                        ? "bg-[#004E47] text-white cursor-pointer"
                        : "bg-[#F0F6F5] text-[#123E46] border border-[#BEC9C6] hover:bg-[#E8F1EF] cursor-pointer"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {payTab === "upi" && (
              <div className="pt-1">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#123E46]">UPI ID</span>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okhdfcbank"
                    className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3.5 py-2.5 text-sm text-[#123E46]"
                  />
                </label>
              </div>
            )}

            {payTab === "card" && (
              <div className="space-y-3 pt-1">
                <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#004E47] bg-[#F0F6F5] cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <input type="radio" name="saved-card" defaultChecked className="accent-[#004E47]" />
                    <span className="text-sm font-bold text-[#123E46]">HDFC Visa •••• 4821</span>
                  </div>
                  <span className="text-xs font-semibold text-[#17675F]">Tokenized via Razorpay</span>
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Or enter new card number (4532 •••• •••• 8910)"
                    className="sm:col-span-2 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3.5 py-2.5 font-mono text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Expiry (MM/YY)"
                    className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3.5 py-2.5 font-mono text-sm"
                  />
                  <input
                    type="password"
                    placeholder="CVV"
                    className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3.5 py-2.5 font-mono text-sm"
                  />
                </div>
              </div>
            )}

            {payTab === "netbank" && (
              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-[#123E46]">Select Bank</span>
                  <select
                    onChange={() => {
                      setNetbankMode("netbank");
                      setPaymentMethod("Net Banking");
                    }}
                    className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2.5 text-sm"
                  >
                    <option>HDFC Bank NetBanking</option>
                    <option>ICICI Bank</option>
                    <option>State Bank of India</option>
                    <option>Axis Bank</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-[#123E46]">Or Digital Wallet</span>
                  <select
                    onChange={() => {
                      setNetbankMode("wallet");
                      setPaymentMethod("Wallet");
                    }}
                    className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2.5 text-sm"
                  >
                    <option>Amazon Pay</option>
                    <option>PhonePe Wallet</option>
                    <option>Paytm Wallet</option>
                  </select>
                </label>
              </div>
            )}

            {payTab === "cod" && (
              <div className="p-3.5 rounded-xl bg-[#FFDBCF]/60 text-[#52220F] text-xs leading-relaxed">
                Cash on Delivery is available only for dry goods &amp; equipment in eligible PIN codes.
                Live fish &amp; plants require prepaid checkout for oxygen-packed dispatch.
              </div>
            )}

            {payTab === "emi" && (
              <label className="flex flex-col gap-1 pt-1">
                <span className="text-xs font-bold text-[#123E46]">EMI / Pay Later / Gift Card</span>
                <select
                  value={emiPlan}
                  onChange={(e) => setEmiPlan(e.target.value)}
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2.5 text-sm"
                >
                  <option>Simpl / LazyPay (Pay in 15 days — 0% fee)</option>
                  <option>3-Month No-Cost EMI (Orders above ₹3,000)</option>
                  <option>Redeem Sea Land Gift Card</option>
                </select>
              </label>
            )}
          </section>

          {/* 4. Order Note & Live-Arrival Terms */}
          <section className="bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4">
            <h2 className="font-bold text-lg text-[#123E46]">
              4. Order Note &amp; Live-Arrival Terms
            </h2>
            <textarea
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              rows={2}
              placeholder="Optional delivery or packing note (e.g. Call before arrival, keep insulated box shaded)..."
              className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3.5 py-2.5 text-sm"
            />
            {cartSummary.hasLiveAnimal && (
              <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptLiveTerms}
                  onChange={(e) => setAcceptLiveTerms(e.target.checked)}
                  className="mt-1 rounded accent-emerald-700"
                />
                <span>
                  I accept the{" "}
                  <Link href="/help#policies" className="font-bold underline">
                    Live-Arrival &amp; DOA Policy
                  </Link>{" "}
                  (unboxing video within 2 hours of delivery required for DOA claims; no cancellation once livestock is bagged).
                </span>
              </label>
            )}
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#BEC9C6] p-6 space-y-4 sticky top-28">
          <h2 className="font-extrabold text-lg text-[#123E46] border-b border-[#E8F1EF] pb-3">
            Order Summary
          </h2>

          {/* Cart Items with Inline Qty Adjusters */}
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              const variant = prod?.variants.find((v) => v.id === item.variantId);
              if (!prod || !variant) return null;
              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center gap-3 text-xs"
                >
                  <img
                    src={prod.images[0]}
                    alt={prod.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#E8F1EF] bg-[#F7FBFA]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#123E46] truncate">{prod.name}</p>
                    <p className="text-[#49635F]">{variant.label}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${prod.name}`}
                        onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                        className="w-6 h-6 rounded-full border border-[#BEC9C6] flex items-center justify-center hover:bg-[#C9E6E0] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${prod.name}`}
                        onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                        className="w-6 h-6 rounded-full border border-[#BEC9C6] flex items-center justify-center hover:bg-[#C9E6E0] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#123E46] shrink-0 tabular-nums">
                    {formatPaise(variant.pricePaise * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Loyalty Points & Wallet Redemption */}
          <label className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#F0F6F5] border border-[#BEC9C6]/80 cursor-pointer">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={useLoyaltyPoints}
                onChange={(e) => setUseLoyaltyPoints(e.target.checked)}
                className="rounded accent-[#004E47]"
              />
              <span className="text-xs font-bold text-[#123E46]">Use 1,280 Loyalty Points</span>
            </div>
            <span className="font-mono text-xs font-bold text-[#17675F] tabular-nums">-₹128</span>
          </label>

          {/* Business Invoice GSTIN */}
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold text-[#123E46]">
              Business Invoice GSTIN (Optional)
            </span>
            <input
              type="text"
              value={businessGstin}
              onChange={(e) => setBusinessGstin(e.target.value.toUpperCase())}
              placeholder="29ABCDE1234F1Z5"
              className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 font-mono text-xs text-[#123E46] uppercase"
            />
          </label>

          {/* Promo / Coupon Code */}
          <div className="pt-2 border-t border-[#E8F1EF] space-y-2">
            {appliedCouponCode ? (
              <div className="flex items-center justify-between rounded-xl bg-[#E8F1EF] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#004E47]">
                  <Tag className="w-3.5 h-3.5" />
                  Coupon {appliedCouponCode} applied
                </span>
                <button
                  type="button"
                  onClick={() => {
                    removeCoupon();
                    setPromoFeedback(null);
                  }}
                  className="font-bold text-rose-700 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Promo code"
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                  placeholder="Promo code (try REEF15)"
                  className="flex-1 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 rounded-full bg-[#C9E6E0] hover:bg-[#B5DED7] text-[#123E46] text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}
            {promoFeedback && (
              <p className="text-xs font-semibold text-[#17675F]">{promoFeedback}</p>
            )}
          </div>

          {/* Totals */}
          <div className="space-y-2 text-sm border-t border-[#E8F1EF] pt-3">
            <div className="flex justify-between text-[#49635F]">
              <span>Subtotal</span>
              <span className="font-mono text-[#123E46] tabular-nums">
                {formatPaise(cartSummary.subtotalPaise)}
              </span>
            </div>
            <div className="flex justify-between text-[#49635F]">
              <span>Oxygen &amp; Insulated Packing</span>
              <span className="font-mono text-[#17675F] tabular-nums">
                {packingChargeAdjustedPaise === 0
                  ? "Free"
                  : formatPaise(packingChargeAdjustedPaise)}
              </span>
            </div>
            <div className="flex justify-between text-[#49635F]">
              <span>GST</span>
              <span className="font-mono text-[#123E46] tabular-nums">
                {formatPaise(cartSummary.gstPaise)}
              </span>
            </div>
            {cartSummary.discountPaise > 0 && (
              <div className="flex justify-between text-[#17675F] font-semibold">
                <span>Coupon Discount</span>
                <span className="font-mono tabular-nums">
                  -{formatPaise(cartSummary.discountPaise)}
                </span>
              </div>
            )}
            {useLoyaltyPoints && (
              <div className="flex justify-between text-[#17675F] font-semibold">
                <span>Loyalty Points Redeemed</span>
                <span className="font-mono tabular-nums">-₹128</span>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold text-[#123E46] pt-2 border-t border-[#BEC9C6]">
              <span>Total Payable</span>
              <span className="font-mono tabular-nums">{formatPaise(payablePaise)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cartSummary.hasLiveAnimal && !acceptLiveTerms}
            onClick={handlePlaceOrder}
            className="w-full bg-[#004E47] hover:bg-[#17675F] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-full transition shadow-md cursor-pointer"
          >
            Pay {formatPaise(payablePaise)}
          </button>

          <p className="text-center text-xs text-[#49635F]">
            Protected by Sea Land Aquarium 100% Live Arrival Guarantee
          </p>
        </aside>
      </div>
    </div>
  );
}
