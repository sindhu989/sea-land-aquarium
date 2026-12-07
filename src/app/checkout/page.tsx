"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Wallet,
  Banknote,
  Building2,
} from "lucide-react";
import type { PaymentMethod } from "@/types/aquarium";
import { useStore } from "@/context/StoreContext";
import { formatPaise, tText } from "@/lib/format";

export default function CheckoutPage() {
  const {
    lang,
    products,
    profile,
    loginWithOtp,
    addresses,
    addAddress,
    cart,
    cartSummary,
    placeOrder,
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

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [acceptLiveTerms, setAcceptLiveTerms] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  if (placedOrderId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-[#BEC9C6] p-8 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#123E46]">
            Order Confirmed ({placedOrderId})!
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your GST invoice has been generated and your stock batch is locked for packing. Delivery tracking will activate once our packing checklist &amp; photo are completed.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/account"
              className="bg-[#004E47] hover:bg-[#123E46] text-white font-bold px-6 py-3 rounded-xl text-sm transition"
            >
              View Order &amp; GST Invoice
            </Link>
            <Link
              href="/shop"
              className="bg-[#F0F6F5] hover:bg-[#C9E6E0] text-[#123E46] font-semibold px-6 py-3 rounded-xl text-sm transition"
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
        <Link href="/shop" className="inline-block bg-[#004E47] text-white font-bold px-6 py-3 rounded-xl">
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

  const handlePlaceOrder = () => {
    if (cartSummary.hasLiveAnimal && !acceptLiveTerms) return;
    const created = placeOrder({
      addressId: selectedAddressId || addresses[0]?.id,
      paymentMethod,
      orderNote: orderNote.trim() || undefined,
    });
    if (created) {
      setPlacedOrderId(created.id);
    }
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    disabled?: boolean;
  }[] = [
    { id: "UPI", label: "UPI (GPay / PhonePe / Paytm)", subtitle: "Instant zero-fee settlement", icon: Smartphone },
    { id: "Card (Razorpay)", label: "Credit / Debit Card (Razorpay)", subtitle: "Tokenized PCI-DSS checkout", icon: CreditCard },
    { id: "Net Banking", label: "Net Banking", subtitle: "All major Indian banks", icon: Building2 },
    { id: "Wallet", label: "Wallets", subtitle: "Amazon Pay, PhonePe Wallet", icon: Wallet },
    {
      id: "Cash on Delivery",
      label: "Cash on Delivery (Dry Goods Only)",
      subtitle: cartSummary.hasLiveAnimal
        ? "Disabled — live fish & corals require prepaid payment"
        : "Available for dry goods in allowed PIN codes",
      icon: Banknote,
      disabled: cartSummary.hasLiveAnimal,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123E46]">Secure Checkout</h1>
        <p className="text-sm text-slate-500">
          Address collection &amp; prepaid/COD verification • Delivery slots assigned after packing
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Login / OTP */}
          <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#123E46]">1. Customer Verification (OTP)</h2>
              {profile.isLoggedIn && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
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
                  className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                />
                {!otpSent ? (
                  <button
                    type="button"
                    onClick={() => setOtpSent(true)}
                    className="bg-[#123E46] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    Send OTP
                  </button>
                ) : (
                  <>
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 4-digit OTP (e.g. 1234)"
                      className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm w-48"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        loginWithOtp(otpPhone);
                        setOtpSent(false);
                      }}
                      className="bg-[#004E47] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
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

          {/* Step 2: Delivery Address */}
          <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#123E46] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#004E47]" />
                2. Delivery Address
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
                        ? "border-[#004E47] bg-[#E8F1EF] ring-2 ring-[#004E47]/20"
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
                    <p className="text-xs text-slate-500 mt-1">{addr.phone}</p>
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
                  className="rounded-xl border border-[#BEC9C6] bg-white px-3 py-2 text-sm"
                  required
                />
                <button
                  type="submit"
                  className="sm:col-span-2 bg-[#123E46] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer"
                >
                  Save &amp; Use Address
                </button>
              </form>
            )}
          </section>

          {/* Step 3: Payment Method (PDF Page 7) */}
          <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4">
            <h2 className="font-bold text-base text-[#123E46] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#004E47]" />
              3. Payment Method
            </h2>
            <div className="space-y-2.5">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border flex items-center gap-3.5 transition ${
                      opt.disabled
                        ? "opacity-50 cursor-not-allowed bg-slate-50 border-slate-200"
                        : active
                        ? "border-[#004E47] bg-[#E8F1EF] cursor-pointer"
                        : "border-[#BEC9C6] hover:bg-[#F7FBFA] cursor-pointer"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#BEC9C6] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#004E47]" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-[#123E46]">{opt.label}</p>
                      <p className="text-xs text-slate-500">{opt.subtitle}</p>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border-2 ${
                        active ? "border-[#004E47] bg-[#004E47]" : "border-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 4: Live-Arrival Terms & Order Note (PDF Page 6) */}
          <section className="bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4">
            <h2 className="font-bold text-base text-[#123E46]">4. Order Note &amp; Live-Arrival Terms</h2>
            <textarea
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              rows={2}
              placeholder="Optional delivery or packing note (e.g. Call before arrival, keep insulated box shaded)..."
              className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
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

        {/* Review & Place Order Sidebar */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-4 sticky top-32">
          <h2 className="text-lg font-extrabold text-[#123E46]">Review &amp; Place Order</h2>

          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              const variant = prod?.variants.find((v) => v.id === item.variantId);
              if (!prod || !variant) return null;
              return (
                <div key={`${item.productId}-${item.variantId}`} className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#123E46] truncate">
                      {item.quantity}× {tText(prod.name, lang)}
                    </p>
                    <p className="text-slate-500">{variant.label}</p>
                  </div>
                  <span className="font-bold text-[#123E46] shrink-0">
                    {formatPaise(variant.pricePaise * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 text-sm border-t border-[#E8F1EF] pt-3">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatPaise(cartSummary.subtotalPaise)}</span>
            </div>
            {cartSummary.discountPaise > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount</span>
                <span>−{formatPaise(cartSummary.discountPaise)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>GST</span>
              <span>{formatPaise(cartSummary.gstPaise)}</span>
            </div>
            {cartSummary.packingChargePaise > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Oxygen &amp; Insulated Packing</span>
                <span>{formatPaise(cartSummary.packingChargePaise)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold text-[#123E46] pt-2 border-t border-[#BEC9C6]">
              <span>Grand Total</span>
              <span>{formatPaise(cartSummary.totalPaise)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cartSummary.hasLiveAnimal && !acceptLiveTerms}
            onClick={handlePlaceOrder}
            className="w-full bg-[#004E47] hover:bg-[#123E46] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition shadow-md cursor-pointer"
          >
            Place Order • {formatPaise(cartSummary.totalPaise)}
          </button>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#004E47] shrink-0" />
            256-bit Razorpay encrypted checkout • Instant GST invoice
          </p>
        </div>
      </div>
    </div>
  );
}
