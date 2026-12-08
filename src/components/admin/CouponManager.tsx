"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Copy,
  FlaskConical,
  IndianRupee,
  Layers,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPaise } from "@/lib/format";
import type {
  CategorySlug,
  CouponDiscountType,
  CouponRule,
  CouponScopeType,
} from "@/types/aquarium";

interface CouponManagerProps {
  onAudit: (action: string) => void;
}

const EMPTY_COUPON_FORM = (): CouponRule => ({
  id: "",
  code: "",
  title: "",
  description: "",
  discountType: "percentage",
  discountValue: 15,
  maxDiscountRupees: 500,
  minOrderRupees: 999,
  scopeType: "all",
  categorySlugs: [],
  productIds: [],
  excludeLiveAnimals: false,
  firstOrderOnly: false,
  autoApply: false,
  usageLimit: 100,
  perCustomerLimit: 1,
  usedCount: 0,
  validFrom: new Date().toISOString().slice(0, 10),
  validUntil: "2027-12-31",
  active: true,
});

export function CouponManager({ onAudit }: CouponManagerProps) {
  const {
    coupons,
    categories,
    products,
    upsertCoupon,
    deleteCoupon,
    toggleCouponActive,
    evaluateCoupon,
    showToast,
  } = useStore();

  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<"any" | CouponScopeType>("any");
  const [typeFilter, setTypeFilter] = useState<"all" | CouponDiscountType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CouponRule>(EMPTY_COUPON_FORM);
  const [productPickerQuery, setProductPickerQuery] = useState("");

  // Rule simulator state
  const [simCode, setSimCode] = useState(coupons[0]?.code ?? "SEALAND10");
  const [simProductIds, setSimProductIds] = useState<string[]>(
    products[0] ? [products[0].id] : []
  );
  const [simFirstOrder, setSimFirstOrder] = useState(false);

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coupons.filter((c) => {
      if (scopeFilter !== "any" && c.scopeType !== scopeFilter) return false;
      if (typeFilter !== "all" && c.discountType !== typeFilter) return false;
      if (statusFilter === "active" && !c.active) return false;
      if (statusFilter === "paused" && c.active) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    });
  }, [coupons, search, scopeFilter, typeFilter, statusFilter]);

  const activeCount = coupons.filter((c) => c.active).length;
  const scopedCount = coupons.filter((c) => c.scopeType !== "all").length;
  const totalUsed = coupons.reduce((s, c) => s + c.usedCount, 0);
  const autoApplyCount = coupons.filter((c) => c.autoApply && c.active).length;

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_COUPON_FORM());
    setProductPickerQuery("");
    setModalOpen(true);
  };

  const openEditModal = (coupon: CouponRule) => {
    setEditingId(coupon.id);
    setForm({
      ...coupon,
      categorySlugs: [...coupon.categorySlugs],
      productIds: [...coupon.productIds],
    });
    setProductPickerQuery("");
    setModalOpen(true);
  };

  const handleDuplicate = (coupon: CouponRule) => {
    const copy: CouponRule = {
      ...coupon,
      id: `cpn-${Date.now()}`,
      code: `${coupon.code}_COPY`,
      title: `${coupon.title} (Copy)`,
      usedCount: 0,
      active: false,
      categorySlugs: [...coupon.categorySlugs],
      productIds: [...coupon.productIds],
    };
    upsertCoupon(copy);
    onAudit(`Duplicated coupon ${coupon.code} as ${copy.code}`);
    showToast(`Duplicated as ${copy.code}`);
  };

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = form.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!cleanCode) {
      showToast("Please enter a valid coupon code");
      return;
    }
    if (form.scopeType === "categories" && form.categorySlugs.length === 0) {
      showToast("Select at least one category for category-scoped coupons");
      return;
    }
    if (form.scopeType === "products" && form.productIds.length === 0) {
      showToast("Select at least one product for product-scoped coupons");
      return;
    }

    const payload: CouponRule = {
      ...form,
      id: editingId ?? `cpn-${Date.now()}`,
      code: cleanCode,
      title: form.title.trim() || `${cleanCode} Store Offer`,
      description: form.description.trim() || `Applies ${cleanCode} discount rules.`,
      categorySlugs: form.scopeType === "categories" ? form.categorySlugs : [],
      productIds: form.scopeType === "products" ? form.productIds : [],
    };
    upsertCoupon(payload);
    onAudit(`${editingId ? "Updated" : "Created"} coupon ${payload.code} (${payload.scopeType} scope)`);
    showToast(`${editingId ? "Updated" : "Published"} coupon ${payload.code}`);
    setModalOpen(false);
  };

  const handleDelete = (coupon: CouponRule) => {
    deleteCoupon(coupon.id);
    onAudit(`Deleted coupon ${coupon.code}`);
    showToast(`Deleted coupon ${coupon.code}`);
  };

  const toggleCategorySlug = (slug: CategorySlug) => {
    setForm((prev) => ({
      ...prev,
      categorySlugs: prev.categorySlugs.includes(slug)
        ? prev.categorySlugs.filter((s) => s !== slug)
        : [...prev.categorySlugs, slug],
    }));
  };

  const toggleProductId = (productId: string) => {
    setForm((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(productId)
        ? prev.productIds.filter((id) => id !== productId)
        : [...prev.productIds, productId],
    }));
  };

  const simItems = useMemo(() => {
    return simProductIds
      .map((id) => {
        const prod = products.find((p) => p.id === id);
        if (!prod || !prod.variants[0]) return null;
        return { product: prod, lineTotalPaise: prod.variants[0].pricePaise };
      })
      .filter((x): x is { product: (typeof products)[number]; lineTotalPaise: number } => Boolean(x));
  }, [simProductIds, products]);

  const simSubtotalPaise = simItems.reduce((s, x) => s + x.lineTotalPaise, 0);
  const simResult = useMemo(
    () => evaluateCoupon(simCode, simItems, simFirstOrder),
    [evaluateCoupon, simCode, simItems, simFirstOrder]
  );

  const pickerProducts = useMemo(() => {
    const q = productPickerQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }, [products, productPickerQuery]);

  return (
    <div className="space-y-[24px]">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-[#64748B]">Active Coupons</p>
            <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {activeCount} / {coupons.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-[#64748B]">Category &amp; Product Rules</p>
            <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {scopedCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#D1FAE5] text-[#15966B] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#15966B]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-[#64748B]">Total Redemptions</p>
            <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {totalUsed}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#2864F0] flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#3B82F6]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-[#64748B]">Auto-Apply Offers</p>
            <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
              {autoApplyCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#FEF3C7] text-[#E99A27] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E99A27]" />
        </div>
      </div>

      {/* Filter & Actions Toolbar */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-[14px] flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[180px] xl:max-w-[260px]">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search code, title, or rule..."
            className="w-full h-[38px] rounded-[20px] border border-[#CBD5E1] bg-white pl-9 pr-3.5 text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2864F0] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value as "any" | CouponScopeType)}
            className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
          >
            <option value="any">All Scopes</option>
            <option value="all">Storewide (All)</option>
            <option value="categories">Category-Specific</option>
            <option value="products">Product-Specific</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | CouponDiscountType)}
            className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
          >
            <option value="all">All Discount Types</option>
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat Amount (₹)</option>
            <option value="free_shipping">Free Live Packing</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "paused")}
            className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="paused">Paused Only</option>
          </select>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-primary text-white text-[12.5px] font-semibold cursor-pointer transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Coupon</span>
          </button>
        </div>
      </div>

      {/* Coupons Table */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Coupon Rules &amp; Storefront Discounts ({filteredCoupons.length})
            </h2>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Changes sync live with cart and checkout validation across category, product, and storewide rules.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
              <tr className="h-[46px] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                <th className="pl-4 pr-2.5">Code &amp; Rule</th>
                <th className="px-2.5">Discount</th>
                <th className="px-2.5">Scope</th>
                <th className="px-2.5">Constraints &amp; Usage</th>
                <th className="px-2.5">Status</th>
                <th className="pl-2.5 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredCoupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[13px] text-[#64748B]">
                    No coupons match the active filters.
                  </td>
                </tr>
              ) : (
                filteredCoupons.map((c) => {
                  const scopeNames =
                    c.scopeType === "categories"
                      ? c.categorySlugs
                          .map((slug) => categories.find((cat) => cat.slug === slug)?.name ?? slug)
                          .slice(0, 3)
                      : c.scopeType === "products"
                      ? c.productIds
                          .map((id) => products.find((p) => p.id === id)?.name ?? id)
                          .slice(0, 2)
                      : [];
                  const extraScopeCount =
                    c.scopeType === "categories"
                      ? Math.max(0, c.categorySlugs.length - 3)
                      : c.scopeType === "products"
                      ? Math.max(0, c.productIds.length - 2)
                      : 0;

                  return (
                    <tr key={c.id} className="bg-white hover:bg-[#F8FAFD] transition-colors align-top">
                      <td className="pl-4 pr-2.5 py-3.5 max-w-[230px]">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="font-mono text-[12px] font-bold text-[#2864F0] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-[6px]">
                            {c.code}
                          </span>
                          {c.autoApply && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10.5px] font-semibold">
                              Auto
                            </span>
                          )}
                          {c.firstOrderOnly && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#E0E7FF] text-[#3730A3] text-[10.5px] font-semibold">
                              1st Order
                            </span>
                          )}
                          {c.excludeLiveAnimals && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-[10.5px] font-semibold">
                              No Live
                            </span>
                          )}
                        </div>
                        <p className="text-[12.5px] font-semibold text-[#0F172A] mt-1 leading-snug">{c.title}</p>
                        <p className="text-[11.5px] text-[#64748B] mt-0.5 line-clamp-2">{c.description}</p>
                      </td>

                      <td className="px-2.5 py-3.5 whitespace-nowrap">
                        <p className="font-mono text-[12.5px] font-bold text-[#0F172A]">
                          {c.discountType === "percentage"
                            ? `${c.discountValue}% OFF`
                            : c.discountType === "flat"
                            ? `₹${c.discountValue} OFF`
                            : "Free Packing"}
                        </p>
                        {c.discountType === "percentage" && c.maxDiscountRupees > 0 && (
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            Cap ₹{c.maxDiscountRupees.toLocaleString("en-IN")}
                          </p>
                        )}
                      </td>

                      <td className="px-2.5 py-3.5 max-w-[175px]">
                        {c.scopeType === "all" ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[11.5px] font-semibold">
                            Storewide
                          </span>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-block text-[10.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                              {c.scopeType === "categories" ? "Categories:" : "Products:"}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {scopeNames.map((name) => (
                                <span
                                  key={name}
                                  className="px-1.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1E40AF] text-[10.5px] font-medium truncate max-w-[155px]"
                                  title={name}
                                >
                                  {name}
                                </span>
                              ))}
                              {extraScopeCount > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10.5px] font-semibold">
                                  +{extraScopeCount} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="px-2.5 py-3.5 text-[11.5px] text-[#64748B]">
                        <p className="font-semibold text-[#0F172A]">
                          Min ₹{c.minOrderRupees.toLocaleString("en-IN")} •{" "}
                          <span className="font-mono">
                            {c.usedCount}/{c.usageLimit > 0 ? c.usageLimit : "∞"}
                          </span>
                        </p>
                        <p className="mt-0.5">
                          {c.validFrom} → {c.validUntil}
                        </p>
                        <p className="mt-0.5">Max {c.perCustomerLimit}/user</p>
                      </td>

                      <td className="px-2.5 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            toggleCouponActive(c.id);
                            onAudit(`${c.active ? "Paused" : "Activated"} coupon ${c.code}`);
                          }}
                          className={`px-2 py-0.5 rounded-full text-[11.5px] font-semibold cursor-pointer transition-colors ${
                            c.active
                              ? "bg-[#D1FAE5] text-[#065F46] hover:bg-[#A7F3D0]"
                              : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
                          }`}
                        >
                          {c.active ? "Active" : "Paused"}
                        </button>
                      </td>

                      <td className="pl-2.5 pr-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            className="inline-flex items-center justify-center h-[30px] w-[30px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] cursor-pointer transition-colors"
                            title="Edit coupon"
                            aria-label={`Edit ${c.code}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(c)}
                            className="inline-flex items-center justify-center h-[30px] w-[30px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#475569] hover:text-[#2864F0] cursor-pointer transition-colors"
                            title="Duplicate coupon"
                            aria-label={`Duplicate ${c.code}`}
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c)}
                            className="inline-flex items-center justify-center h-[30px] w-[30px] rounded-[8px] border border-[#E2E8F0] bg-white hover:border-[#FECACA] hover:bg-[#FEE2E2] text-[#E54848] cursor-pointer transition-colors"
                            title="Delete coupon"
                            aria-label={`Delete ${c.code}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Coupon Logic Simulator */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Coupon Rule Simulator
              </h3>
              <p className="text-[12px] text-[#64748B]">
                Test category, product, livestock exclusion, and minimum order rules against sample cart items.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={simFirstOrder}
              onChange={(e) => setSimFirstOrder(e.target.checked)}
              className="accent-[#2864F0]"
            />
            Simulate First-Time Buyer
          </label>
        </div>

        <div className="grid md:grid-cols-3 gap-4 items-start">
          <div className="space-y-2">
            <label className="block text-[12px] font-semibold text-[#0F172A]">Select Coupon Code</label>
            <select
              value={simCode}
              onChange={(e) => setSimCode(e.target.value)}
              className="w-full py-[8px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
            >
              {coupons.map((c) => (
                <option key={c.id} value={c.code}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-[12px] font-semibold text-[#0F172A]">
              Simulated Cart Items ({simItems.length})
            </label>
            <div className="max-h-32 overflow-y-auto rounded-[9px] border border-[#E2E8F0] bg-white p-2 space-y-1">
              {products.slice(0, 8).map((p) => {
                const checked = simProductIds.includes(p.id);
                return (
                  <label
                    key={p.id}
                    className="flex items-center justify-between gap-2 px-2 py-1 rounded hover:bg-[#F8FAFC] text-[12px] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSimProductIds((prev) =>
                            prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                          )
                        }
                        className="accent-[#2864F0]"
                      />
                      <span className="truncate text-[#0F172A]">{p.name}</span>
                    </span>
                    <span className="font-mono text-[#64748B] shrink-0">
                      {formatPaise(p.variants[0]?.pricePaise ?? 0)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-[12px] border p-4 space-y-2 ${
              simResult.valid
                ? "bg-[#EFF6FF] border-[#BFDBFE]"
                : "bg-[#FEF2F2] border-[#FECACA]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold uppercase tracking-wide text-[#0F172A]">
                Evaluation Result
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  simResult.valid
                    ? "bg-[#2864F0] text-white"
                    : "bg-[#E54848] text-white"
                }`}
              >
                {simResult.valid ? "Eligible" : "Ineligible"}
              </span>
            </div>
            <p className="text-[12px] text-[#1E293B]">{simResult.reason}</p>
            <div className="pt-2 border-t border-black/10 grid grid-cols-2 gap-2 text-[12px]">
              <div>
                <span className="text-[#64748B] block">Cart Subtotal</span>
                <span className="font-mono font-bold text-[#0F172A]">
                  {formatPaise(simSubtotalPaise)}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Discount</span>
                <span className="font-mono font-bold text-[#2864F0]">
                  {simResult.freePacking
                    ? "Free Packing (₹85)"
                    : `-${formatPaise(simResult.discountPaise)}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Coupon Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-2xl rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  {editingId ? `Edit Coupon — ${form.code}` : "Create Storefront Coupon"}
                </h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Configure discount type, category/product scope, and eligibility rules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close coupon modal"
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCoupon} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Coupon Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                    placeholder="e.g. PLANTED20"
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-mono uppercase text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Rule Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. 20% off Aquatic Plants"
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Shown in admin ledger & checkout feedback"
                  className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Discount Type
                  </label>
                  <select
                    value={form.discountType}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, discountType: e.target.value as CouponDiscountType }))
                    }
                    className="w-full py-[10px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                    <option value="free_shipping">Free Live Packing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    {form.discountType === "percentage" ? "Percent (%)" : "Amount (₹)"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={form.discountType === "free_shipping"}
                    value={form.discountType === "free_shipping" ? 85 : form.discountValue}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, discountValue: Math.max(0, Number(e.target.value) || 0) }))
                    }
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] disabled:bg-[#F3F5F9] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Max Cap (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={form.discountType !== "percentage"}
                    value={form.maxDiscountRupees}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        maxDiscountRupees: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] disabled:bg-[#F3F5F9] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Min Cart (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.minOrderRupees}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        minOrderRupees: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              </div>

              {/* Scope Selection */}
              <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFD] p-4 space-y-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[#0F172A]">
                  Applicability Scope
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "all", label: "All Storewide" },
                      { id: "categories", label: "By Category" },
                      { id: "products", label: "By Product" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, scopeType: opt.id }))}
                      className={`h-[36px] rounded-[9px] text-[12px] font-semibold cursor-pointer transition-colors ${
                        form.scopeType === opt.id
                          ? "bg-[#2864F0] text-white"
                          : "bg-white border border-[#CBD5E1] text-[#0F172A]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {form.scopeType === "categories" && (
                  <div className="space-y-2">
                    <p className="text-[12px] text-[#64748B]">
                      Select eligible categories ({form.categorySlugs.length} selected):
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                      {categories.map((cat) => {
                        const selected = form.categorySlugs.includes(cat.slug);
                        return (
                          <label
                            key={cat.slug}
                            className={`flex items-center gap-2 px-2.5 py-2 rounded-[8px] border text-[12px] cursor-pointer ${
                              selected
                                ? "bg-[#EFF6FF] border-[#2864F0] text-[#1E40AF] font-semibold"
                                : "bg-white border-[#E2E8F0] text-[#0F172A]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleCategorySlug(cat.slug)}
                              className="accent-[#2864F0]"
                            />
                            <span className="truncate">{cat.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {form.scopeType === "products" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[#64748B]">
                        Select eligible products ({form.productIds.length} selected):
                      </span>
                      <input
                        type="text"
                        value={productPickerQuery}
                        onChange={(e) => setProductPickerQuery(e.target.value)}
                        placeholder="Filter products..."
                        className="h-[32px] rounded-[8px] border border-[#CBD5E1] bg-white px-2.5 text-[12px] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div className="max-h-44 overflow-y-auto space-y-1 bg-white rounded-[9px] border border-[#E2E8F0] p-2">
                      {pickerProducts.map((p) => {
                        const selected = form.productIds.includes(p.id);
                        return (
                          <label
                            key={p.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[7px] hover:bg-[#F3F5F9] text-[12px] cursor-pointer"
                          >
                            <span className="flex items-center gap-2 truncate">
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => toggleProductId(p.id)}
                                className="accent-[#2864F0]"
                              />
                              <span className="truncate font-medium text-[#0F172A]">{p.name}</span>
                            </span>
                            <span className="text-[11px] text-[#64748B] shrink-0">{p.category}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Dates & Limits */}
              <div className="grid sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Valid From
                  </label>
                  <input
                    type="date"
                    value={form.validFrom}
                    onChange={(e) => setForm((f) => ({ ...f, validFrom: e.target.value }))}
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-2.5 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Valid Until
                  </label>
                  <input
                    type="date"
                    value={form.validUntil}
                    onChange={(e) => setForm((f) => ({ ...f, validUntil: e.target.value }))}
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-2.5 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Total Usage Cap
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.usageLimit}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, usageLimit: Math.max(0, Number(e.target.value) || 0) }))
                    }
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Per Customer
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.perCustomerLimit}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        perCustomerLimit: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              </div>

              {/* Rule Toggles */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {[
                  { key: "excludeLiveAnimals", label: "Exclude Live Fish & Shrimp" },
                  { key: "firstOrderOnly", label: "First Order Customers Only" },
                  { key: "autoApply", label: "Auto-Apply When Minimum Met" },
                  { key: "active", label: "Publish Immediately (Active)" },
                ].map((chk) => {
                  const val = form[chk.key as keyof CouponRule] as boolean;
                  return (
                    <label
                      key={chk.key}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] font-semibold text-[#0F172A] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, [chk.key]: e.target.checked }))
                        }
                        className="accent-[#2864F0]"
                      />
                      <span>{chk.label}</span>
                    </label>
                  );
                })}
              </div>
              </div>

              <div className="px-6 py-4 flex justify-end gap-2.5 border-t border-[#E2E8F0] bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingId ? "Save Coupon Changes" : "Publish Coupon"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
