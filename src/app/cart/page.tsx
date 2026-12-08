"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Trash2,
  Bookmark,
  AlertTriangle,
  Tag,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import { COUPONS } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import { formatPaise, getUpgradeTankPlan, tText } from "@/lib/format";

export default function CartPage() {
  const {
    lang,
    products,
    cart,
    savedForLater,
    cartSummary,
    appliedCouponCode,
    addToCart,
    updateCartQty,
    removeFromCart,
    saveItemForLater,
    moveSavedToCart,
    removeSavedItem,
    applyCoupon,
    removeCoupon,
    showToast,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
  };

  const tankWarning = cartSummary.warnings.find((w) => w.startsWith("Tank size warning:"));
  const upgradeTankPlan = tankWarning ? getUpgradeTankPlan(cart, products) : null;

  const handleUpgradeCartTank = () => {
    if (!upgradeTankPlan) return;
    upgradeTankPlan.undersizedItems.forEach((item) => removeFromCart(item.productId, item.variantId));
    addToCart(upgradeTankPlan.upgradeProduct.id, upgradeTankPlan.upgradeVariant.id, 1);
    showToast(`Switched to ${upgradeTankPlan.upgradeVariant.label}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123E46]">
            {lang === "te" ? "మీ షాపింగ్ కార్ట్" : "Your Shopping Cart"}
          </h1>
          <p className="text-sm text-slate-500">
            {cartSummary.itemCount} item(s) • Prices &amp; live batch availability checked in real time
          </p>
        </div>
        <Link href="/shop" className="text-sm font-semibold text-[#004E47] hover:underline">
          ← Continue Shopping
        </Link>
      </div>

      {/* Cart Warnings (PDF Page 6: Price/stock changed, min order, tank size warning) */}
      {cartSummary.warnings.length > 0 && (
        <div role="alert" className="rounded-2xl bg-light-tertiary-container border border-light-tertiary/30 p-4 space-y-2.5 text-light-on-tertiary-container">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-light-tertiary shrink-0" />
            <span>Important Cart Checks</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
            {cartSummary.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          {upgradeTankPlan && (
            <button
              type="button"
              onClick={handleUpgradeCartTank}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-tertiary hover:bg-[#123E46] text-white font-label text-xs font-semibold transition-colors cursor-pointer"
            >
              Switch to {upgradeTankPlan.upgradeVariant.tankLitresIncluded}L Starter Kit ({upgradeTankPlan.upgradeVariant.label})
            </button>
          )}
        </div>
      )}

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#BEC9C6] p-12 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <h2 className="text-xl font-bold text-[#123E46]">Your cart is empty</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Browse quarantine-cleared freshwater &amp; marine fish, aquatic plants, and rimless starter kits.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#004E47] text-white font-bold px-6 py-3 rounded-xl"
          >
            Browse Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              const variant = prod?.variants.find((v) => v.id === item.variantId);
              if (!prod || !variant) return null;

              const lineTotal = variant.pricePaise * item.quantity;
              const lineSavings = Math.max(0, (variant.mrpPaise - variant.pricePaise) * item.quantity);

              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="bg-white rounded-2xl border border-[#BEC9C6] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
                >
                  <Link
                    href={`/product/${prod.slug}`}
                    className="w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-[#F0F6F5] shrink-0"
                  >
                    <img
                      src={prod.images[0]}
                      alt={tText(prod.name, lang)}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link href={`/product/${prod.slug}`}>
                          <h3 className="font-bold text-[#123E46] hover:text-[#004E47]">
                            {tText(prod.name, lang)}
                          </h3>
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {variant.label} • SKU {variant.sku}
                          {prod.flags.isLiveAnimal ? " • Live-Arrival Protected" : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-[#123E46] text-base">
                          {formatPaise(lineTotal)}
                        </p>
                        {lineSavings > 0 && (
                          <p className="text-xs text-emerald-700 font-semibold">
                            You save {formatPaise(lineSavings)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8F1EF]">
                      <div className="inline-flex items-center border border-[#BEC9C6] rounded-xl bg-[#F7FBFA]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                          className="px-3 py-1.5 font-bold text-[#123E46] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-3 text-sm font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                          className="px-3 py-1.5 font-bold text-[#123E46] cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => saveItemForLater(item.productId, item.variantId)}
                          className="inline-flex items-center gap-1 text-[#004E47] hover:underline cursor-pointer"
                        >
                          <Bookmark className="w-3.5 h-3.5" /> Save for later
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          className="inline-flex items-center gap-1 text-rose-600 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary & Coupon Box */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#BEC9C6] p-6 space-y-5 sticky top-32 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#123E46]">Order Summary</h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-[#004E47]" /> Apply Coupon
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="SEALAND10 or NEWFISH15"
                  className="flex-1 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm uppercase"
                />
                <button
                  type="submit"
                  className="bg-[#123E46] hover:bg-[#004E47] text-white text-xs font-bold px-4 rounded-xl cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {appliedCouponCode && (
                <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-800 px-3 py-2 rounded-xl">
                  <span>Applied: <strong>{appliedCouponCode}</strong> ({COUPONS[appliedCouponCode]?.label})</span>
                  <button type="button" onClick={removeCoupon} className="underline font-bold cursor-pointer">
                    Remove
                  </button>
                </div>
              )}
              {couponFeedback && !appliedCouponCode && (
                <p className={`text-xs ${couponFeedback.ok ? "text-emerald-700" : "text-rose-600"}`}>
                  {couponFeedback.message}
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#E8F1EF] pt-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (Selling Price)</span>
                <span className="font-semibold text-[#123E46]">
                  {formatPaise(cartSummary.subtotalPaise)}
                </span>
              </div>
              {cartSummary.mrpTotalPaise > cartSummary.subtotalPaise && (
                <div className="flex justify-between text-emerald-700 text-xs font-semibold">
                  <span>Catalog MRP Savings</span>
                  <span>−{formatPaise(cartSummary.mrpTotalPaise - cartSummary.subtotalPaise)}</span>
                </div>
              )}
              {cartSummary.discountPaise > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon Discount ({appliedCouponCode})</span>
                  <span>−{formatPaise(cartSummary.discountPaise)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Estimated GST (by HSN)</span>
                <span className="font-semibold text-[#123E46]">{formatPaise(cartSummary.gstPaise)}</span>
              </div>
              {cartSummary.packingChargePaise > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Live Fish Oxygen &amp; Insulated Box</span>
                  <span className="font-semibold text-[#123E46]">
                    {formatPaise(cartSummary.packingChargePaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-[#123E46] pt-3 border-t border-[#BEC9C6]">
                <span>Total Payable</span>
                <span>{formatPaise(cartSummary.totalPaise)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#004E47] hover:bg-[#123E46] text-white font-bold py-3.5 rounded-xl transition shadow-md"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              Stock is reserved for 15 minutes during checkout so no one else buys your batch.
            </p>
          </div>
        </div>
      )}

      {/* Save for Later Section */}
      {savedForLater.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="text-lg font-extrabold text-[#123E46]">
            Saved for Later ({savedForLater.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedForLater.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              const variant = prod?.variants.find((v) => v.id === item.variantId);
              if (!prod || !variant) return null;
              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="bg-white rounded-2xl border border-[#BEC9C6] p-4 flex items-center gap-3"
                >
                  <img
                    src={prod.images[0]}
                    alt={tText(prod.name, lang)}
                    className="w-16 h-16 rounded-xl object-cover bg-[#F0F6F5]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-[#123E46] truncate">
                      {tText(prod.name, lang)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {variant.label} • {formatPaise(variant.pricePaise)}
                    </p>
                    <div className="flex gap-3 mt-2 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => moveSavedToCart(item.productId, item.variantId)}
                        className="text-[#004E47] hover:underline cursor-pointer"
                      >
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSavedItem(item.productId, item.variantId)}
                        className="text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
