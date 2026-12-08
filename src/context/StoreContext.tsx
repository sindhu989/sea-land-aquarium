"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  CartItem,
  CategoryItem,
  CategorySlug,
  CouponRule,
  CustomerAddress,
  CustomerOrder,
  DoaClaim,
  MediaLibraryItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ReturnRequest,
  TankProfile,
  WishlistGroup,
} from "@/types/aquarium";
import { CATEGORIES as INITIAL_CATEGORIES } from "@/data/categories";
import { PRODUCTS as INITIAL_PRODUCTS } from "@/data/products";

interface UserProfile {
  isLoggedIn: boolean;
  name: string;
  phone: string;
  email: string;
}

export interface CouponEvalResult {
  valid: boolean;
  discountPaise: number;
  freePacking: boolean;
  eligibleSubtotalPaise: number;
  reason: string;
}

interface StoreContextValue {
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;

  cart: CartItem[];
  savedForLater: CartItem[];
  appliedCouponCode: string | null;
  addToCart: (productId: string, variantId: string, qty?: number) => void;
  updateCartQty: (productId: string, variantId: string, qty: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  saveItemForLater: (productId: string, variantId: string) => void;
  moveSavedToCart: (productId: string, variantId: string) => void;
  removeSavedItem: (productId: string, variantId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  clearCart: () => void;
  evaluateCoupon: (
    code: string,
    customItems?: { product: Product; lineTotalPaise: number }[],
    isFirstOrder?: boolean
  ) => CouponEvalResult;

  cartSummary: {
    itemCount: number;
    subtotalPaise: number;
    mrpTotalPaise: number;
    discountPaise: number;
    gstPaise: number;
    packingChargePaise: number;
    totalPaise: number;
    hasLiveAnimal: boolean;
    warnings: string[];
  };

  profile: UserProfile;
  loginWithOtp: (phone: string, name?: string) => void;
  logout: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;

  addresses: CustomerAddress[];
  addAddress: (addr: Omit<CustomerAddress, "id">) => void;
  setDefaultAddress: (id: string) => void;
  removeAddress: (id: string) => void;

  myAquariums: TankProfile[];
  addAquarium: (tank: Omit<TankProfile, "id">) => void;
  removeAquarium: (id: string) => void;

  wishlists: WishlistGroup[];
  createWishlist: (name: string) => void;
  toggleWishlistItem: (wishlistId: string, productId: string) => void;

  orders: CustomerOrder[];
  placeOrder: (params: {
    addressId: string;
    paymentMethod: PaymentMethod;
    orderNote?: string;
  }) => CustomerOrder | null;
  cancelOrder: (orderId: string) => boolean;
  submitDoaClaim: (orderId: string, claim: Omit<DoaClaim, "id" | "submittedAt" | "status">) => void;
  approveDoaClaim: (orderId: string, supplierFault?: boolean) => void;
  markOrderPacked: (orderId: string) => void;
  createAdminOrder: (order: CustomerOrder) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  deleteOrder: (orderId: string) => void;
  upsertDoaClaim: (orderId: string, claim: DoaClaim) => void;
  updateDoaClaimStatus: (
    orderId: string,
    status: DoaClaim["status"],
    resolution?: DoaClaim["resolution"],
    notes?: string,
    supplierFaultTagged?: boolean
  ) => void;
  toggleDoaSupplierFault: (orderId: string) => void;
  deleteDoaClaim: (orderId: string) => void;
  submitReturnRequest: (orderId: string, req: Omit<ReturnRequest, "id" | "submittedAt" | "status">) => void;
  upsertReturnRequest: (orderId: string, req: ReturnRequest) => void;
  updateReturnRequestStatus: (
    orderId: string,
    status: ReturnRequest["status"],
    adminNotes?: string
  ) => void;
  deleteReturnRequest: (orderId: string) => void;
  reorderToCart: (orderId: string) => void;

  products: Product[];
  categories: CategoryItem[];
  mediaLibrary: MediaLibraryItem[];
  coupons: CouponRule[];
  upsertProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  updateProductImage: (productId: string, imageUrl: string) => void;
  updateCategoryImage: (slug: CategorySlug, imageUrl: string) => void;
  addCategory: (cat: CategoryItem) => void;
  upsertCategory: (cat: CategoryItem, originalSlug?: CategorySlug) => void;
  deleteCategory: (slug: CategorySlug) => void;
  addMediaItem: (item: { name: string; url: string; categoryHint?: string }) => MediaLibraryItem;
  updateMediaItem: (id: string, patch: { name?: string; categoryHint?: string; url?: string }) => void;
  deleteMediaItem: (id: string) => void;
  upsertCoupon: (coupon: CouponRule) => void;
  deleteCoupon: (id: string) => void;
  toggleCouponActive: (id: string) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const INITIAL_COUPONS: CouponRule[] = [
  {
    id: "cpn-sealand10",
    code: "SEALAND10",
    title: "Storewide 10% Aquarist Welcome",
    description: "10% off up to ₹500 on orders above ₹500 across all categories.",
    discountType: "percentage",
    discountValue: 10,
    maxDiscountRupees: 500,
    minOrderRupees: 500,
    scopeType: "all",
    categorySlugs: [],
    productIds: [],
    excludeLiveAnimals: false,
    firstOrderOnly: false,
    autoApply: false,
    usageLimit: 500,
    perCustomerLimit: 2,
    usedCount: 112,
    validFrom: "2026-01-01",
    validUntil: "2027-12-31",
    active: true,
  },
  {
    id: "cpn-newfish15",
    code: "NEWFISH15",
    title: "First Order 15% Livestock & Gear",
    description: "15% off up to ₹750 for first-time customers on carts ₹999+.",
    discountType: "percentage",
    discountValue: 15,
    maxDiscountRupees: 750,
    minOrderRupees: 999,
    scopeType: "all",
    categorySlugs: [],
    productIds: [],
    excludeLiveAnimals: false,
    firstOrderOnly: true,
    autoApply: false,
    usageLimit: 250,
    perCustomerLimit: 1,
    usedCount: 49,
    validFrom: "2026-01-01",
    validUntil: "2027-12-31",
    active: true,
  },
  {
    id: "cpn-aquascape15",
    code: "AQUASCAPE15",
    title: "15% Off Plants, Lighting & Hardscape",
    description: "Category-scoped discount on Aquatic Plants, Lighting, and Substrate & Decor.",
    discountType: "percentage",
    discountValue: 15,
    maxDiscountRupees: 1000,
    minOrderRupees: 1500,
    scopeType: "categories",
    categorySlugs: ["aquatic-plants", "lighting", "substrate-decor"],
    productIds: [],
    excludeLiveAnimals: true,
    firstOrderOnly: false,
    autoApply: false,
    usageLimit: 200,
    perCustomerLimit: 3,
    usedCount: 68,
    validFrom: "2026-06-01",
    validUntil: "2027-06-30",
    active: true,
  },
  {
    id: "cpn-starter500",
    code: "STARTER500",
    title: "Flat ₹500 Off Nano Starter Kits",
    description: "Product-specific flat discount on Planted Nano 45L Rimless Starter Kits.",
    discountType: "flat",
    discountValue: 500,
    maxDiscountRupees: 500,
    minOrderRupees: 2500,
    scopeType: "products",
    categorySlugs: [],
    productIds: ["prod-rimless-starter-kit"],
    excludeLiveAnimals: false,
    firstOrderOnly: false,
    autoApply: false,
    usageLimit: 100,
    perCustomerLimit: 1,
    usedCount: 42,
    validFrom: "2026-06-01",
    validUntil: "2027-06-30",
    active: true,
  },
  {
    id: "cpn-freeoxygen",
    code: "FREEOXYGEN",
    title: "Free Insulated Live Oxygen Packing",
    description: "Waives ₹85 insulated live-arrival oxygen box fee on orders ₹1,200+.",
    discountType: "free_shipping",
    discountValue: 85,
    maxDiscountRupees: 85,
    minOrderRupees: 1200,
    scopeType: "all",
    categorySlugs: [],
    productIds: [],
    excludeLiveAnimals: false,
    firstOrderOnly: false,
    autoApply: true,
    usageLimit: 0,
    perCustomerLimit: 5,
    usedCount: 119,
    validFrom: "2026-01-01",
    validUntil: "2027-12-31",
    active: true,
  },
];

const INITIAL_MEDIA_LIBRARY: MediaLibraryItem[] = [
  { id: "media-hero", name: "Planted Aquascape Hero", url: "/images/hero-aquascape.jpg", categoryHint: "Aquascaping", addedAt: "2026-04-01" },
  { id: "media-betta", name: "Halfmoon Betta Showcase", url: "/images/betta-fish.jpg", categoryHint: "Freshwater Fish", addedAt: "2026-04-01" },
  { id: "media-neon", name: "Neon Tetra School", url: "/images/neon-tetra.svg", categoryHint: "Freshwater Fish", addedAt: "2026-04-01" },
  { id: "media-discus", name: "Discus Trophy Specimen", url: "/images/discus-fish.svg", categoryHint: "Freshwater Fish", addedAt: "2026-04-01" },
  { id: "media-marine", name: "Marine Clowns & Tangs", url: "/images/cat-marine.svg", categoryHint: "Marine Fish", addedAt: "2026-04-01" },
  { id: "media-corals", name: "Reef Corals & Anemones", url: "/images/cat-corals.svg", categoryHint: "Corals", addedAt: "2026-04-01" },
  { id: "media-shrimp", name: "Red Cherry Shrimp Colony", url: "/images/cat-shrimp.svg", categoryHint: "Shrimp & Snails", addedAt: "2026-04-01" },
  { id: "media-plants", name: "Live Aquatic Plants", url: "/images/cat-plants.svg", categoryHint: "Aquatic Plants", addedAt: "2026-04-01" },
  { id: "media-tanks", name: "Rimless Glass Aquariums", url: "/images/cat-tanks.svg", categoryHint: "Aquariums & Tanks", addedAt: "2026-04-01" },
  { id: "media-filters", name: "Canister & HOB Filters", url: "/images/cat-filters.svg", categoryHint: "Filters & Pumps", addedAt: "2026-04-01" },
  { id: "media-lighting", name: "WRGB LED Lighting", url: "/images/cat-lighting.svg", categoryHint: "Lighting", addedAt: "2026-04-01" },
  { id: "media-heaters", name: "Heaters & Chillers", url: "/images/cat-heaters.svg", categoryHint: "Heaters", addedAt: "2026-04-01" },
  { id: "media-co2", name: "CO2 Kits & Diffusers", url: "/images/cat-co2.svg", categoryHint: "Air Pumps & CO2", addedAt: "2026-04-01" },
  { id: "media-substrate", name: "Soil, Sand & Driftwood", url: "/images/cat-substrate.svg", categoryHint: "Substrate & Decor", addedAt: "2026-04-01" },
  { id: "media-food", name: "Premium Fish Nutrition", url: "/images/cat-food.svg", categoryHint: "Fish Food", addedAt: "2026-04-01" },
  { id: "media-medicine", name: "Water Conditioners & Meds", url: "/images/cat-medicine.svg", categoryHint: "Water Care", addedAt: "2026-04-01" },
  { id: "media-testkit", name: "Master Water Test Kits", url: "/images/cat-testkit.svg", categoryHint: "Test Kits", addedAt: "2026-04-01" },
  { id: "media-pond", name: "Koi & Pond Supplies", url: "/images/cat-pond.svg", categoryHint: "Pond Supplies", addedAt: "2026-04-01" },
  { id: "media-cleaning", name: "Scapers & Cleaning Tools", url: "/images/cat-cleaning.svg", categoryHint: "Cleaning Tools", addedAt: "2026-04-01" },
  { id: "media-services", name: "Custom Tank Services", url: "/images/cat-services.svg", categoryHint: "Services", addedAt: "2026-04-01" },
];

const StoreContext = createContext<StoreContextValue | null>(null);

const INITIAL_ADDRESSES: CustomerAddress[] = [
  {
    id: "addr-1",
    label: "Home",
    fullName: "Karthik Rao",
    phone: "+91 98490 22334",
    line1: "Flat 402, Samudra Enclave, Jubilee Hills Road No. 36",
    line2: "Near Peddamma Temple",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500033",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Studio",
    fullName: "Karthik Rao",
    phone: "+91 98490 22334",
    line1: "Plot 18, Madhapur Hi-Tech Layout",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500081",
    isDefault: false,
  },
];

const INITIAL_TANKS: TankProfile[] = [
  {
    id: "tank-1",
    name: "Living Room Nano Scape",
    litres: 30,
    waterType: "Planted",
    setupDate: "2026-08-14",
    equipment: "350 L/hr HOB Filter, 14W WRGB LED, 50W Heater",
    currentLivestock: "1 Halfmoon Betta, 2 Nerite Snails",
  },
];

const INITIAL_WISHLISTS: WishlistGroup[] = [
  {
    id: "wl-1",
    name: "Planted Tank Upgrade",
    productIds: ["prod-neon-tetra", "prod-anubias-nana", "prod-wrgb-led"],
  },
  {
    id: "wl-2",
    name: "Dream Marine Reef",
    productIds: ["prod-ocellaris-clownfish", "prod-zoanthid-coral"],
  },
];

const INITIAL_ORDERS: CustomerOrder[] = [
  {
    id: "SLA-1041",
    invoiceNumber: "SLA/2026-27/000141",
    createdAt: "2026-12-06T10:15:00+05:30",
    status: "Delivered",
    hasLiveAnimal: true,
    paymentMethod: "UPI",
    customerEmail: "karthik.rao@example.in",
    address: INITIAL_ADDRESSES[0],
    items: [
      {
        productId: "prod-betta-halfmoon",
        variantId: "var-betta-m",
        name: "Sapphire Coral Halfmoon Betta (Male)",
        variantLabel: "Medium (2.2 in)",
        sku: "SLA-FWBETTA-001-M",
        quantity: 1,
        unitPricePaise: 59900,
        isLiveAnimal: true,
        isMedicine: false,
        image: "/images/betta-fish.jpg",
      },
      {
        productId: "prod-fish-food-pellets",
        variantId: "var-food-50",
        name: "ColorBoost Spirulina & Krill Micro-Pellets",
        variantLabel: "50g Pack",
        sku: "SLA-FD50-014-1",
        quantity: 1,
        unitPricePaise: 18900,
        isLiveAnimal: false,
        isMedicine: false,
        image: "/images/cat-food.svg",
      },
    ],
    subtotalPaise: 78800,
    discountPaise: 0,
    gstPaise: 0,
    packingChargePaise: 8500,
    totalPaise: 87300,
    statusHistory: [
      { status: "Placed", at: "2026-12-06 10:15", by: "Customer" },
      { status: "Confirmed", at: "2026-12-06 10:16", by: "Razorpay UPI" },
      { status: "In packing", at: "2026-12-06 13:40", by: "Packer (Mahesh)" },
      { status: "Packed", at: "2026-12-06 14:05", by: "Packer (Mahesh)" },
      { status: "Shipped", at: "2026-12-06 16:00", by: "Delivery Plan" },
      { status: "Delivered", at: "2026-12-07 09:30", by: "Delivery Plan" },
    ],
  },
  {
    id: "SLA-1042",
    invoiceNumber: "SLA/2026-27/000142",
    createdAt: "2026-12-07T11:20:00+05:30",
    status: "Confirmed",
    hasLiveAnimal: false,
    paymentMethod: "Card (Razorpay)",
    customerEmail: "karthik.rao@example.in",
    appliedCouponCode: "SEALAND10",
    address: INITIAL_ADDRESSES[1],
    orderNote: "Please include wall-bracket manual inside box.",
    items: [
      {
        productId: "prod-wrgb-led",
        variantId: "var-led-45",
        name: "LumenScaper WRGB Smart Planted LED",
        variantLabel: "45 cm (24W)",
        sku: "SLA-LED45-010-1",
        quantity: 1,
        unitPricePaise: 279900,
        isLiveAnimal: false,
        isMedicine: false,
        image: "/images/cat-lighting.svg",
      },
    ],
    subtotalPaise: 279900,
    discountPaise: 27990,
    gstPaise: 45344,
    packingChargePaise: 0,
    totalPaise: 297254,
    statusHistory: [
      { status: "Placed", at: "2026-12-07 11:20", by: "Customer" },
      { status: "Confirmed", at: "2026-12-07 11:21", by: "Razorpay Card" },
    ],
  },
  {
    id: "SLA-1043",
    invoiceNumber: "SLA/2026-27/000143",
    createdAt: "2026-12-07T15:10:00+05:30",
    status: "In packing",
    hasLiveAnimal: true,
    paymentMethod: "UPI",
    customerEmail: "karthik.rao@example.in",
    address: INITIAL_ADDRESSES[0],
    items: [
      {
        productId: "prod-neon-tetra",
        variantId: "var-neon-6",
        name: "Neon Tetra School (Pack of 6)",
        variantLabel: "Pack of 6",
        sku: "SLA-FWNEON-002-6",
        quantity: 2,
        unitPricePaise: 39000,
        isLiveAnimal: true,
        isMedicine: false,
        image: "/images/neon-tetra.svg",
      },
    ],
    subtotalPaise: 78000,
    discountPaise: 0,
    gstPaise: 0,
    packingChargePaise: 8500,
    totalPaise: 86500,
    statusHistory: [
      { status: "Placed", at: "2026-12-07 15:10", by: "Customer" },
      { status: "Confirmed", at: "2026-12-07 15:11", by: "Razorpay UPI" },
      { status: "In packing", at: "2026-12-07 16:05", by: "Packer (Mahesh)" },
    ],
  },
  {
    id: "SLA-1039",
    invoiceNumber: "SLA/2026-27/000139",
    createdAt: "2026-12-05T09:40:00+05:30",
    status: "DOA claimed",
    hasLiveAnimal: true,
    paymentMethod: "UPI",
    address: INITIAL_ADDRESSES[0],
    items: [
      {
        productId: "prod-neon-tetra",
        variantId: "var-neon-6",
        name: "Neon Tetra School (2 DOA)",
        variantLabel: "Pack of 6",
        sku: "SLA-FWNEON-002-6",
        quantity: 1,
        unitPricePaise: 39000,
        isLiveAnimal: true,
        isMedicine: false,
        image: "/images/neon-tetra.svg",
      },
    ],
    subtotalPaise: 39000,
    discountPaise: 0,
    gstPaise: 0,
    packingChargePaise: 8500,
    totalPaise: 47500,
    statusHistory: [
      { status: "Placed", at: "2026-12-05 09:40", by: "Customer" },
      { status: "Delivered", at: "2026-12-06 10:12", by: "Delivery Plan" },
      { status: "DOA claimed", at: "2026-12-06 11:30", by: "Customer" },
    ],
    doaClaim: {
      id: "DOA-104",
      submittedAt: "2026-12-06 11:30",
      resolution: "Refund",
      status: "Under Review",
      notes: "Delay in transit; unboxing video verified within 2 hours of delivery.",
      mediaName: "unbox-SLA-1039.mp4",
      claimAmountPaise: 14000,
    },
  },
  {
    id: "SLA-1040",
    invoiceNumber: "SLA/2026-27/000140",
    createdAt: "2026-12-05T14:20:00+05:30",
    status: "DOA claimed",
    hasLiveAnimal: true,
    paymentMethod: "UPI",
    address: INITIAL_ADDRESSES[1],
    items: [
      {
        productId: "prod-red-cherry-shrimp",
        variantId: "var-rcs-10",
        name: "Fire Red Cherry Shrimp (1 DOA)",
        variantLabel: "Colony of 10",
        sku: "SLA-FWRCS-005-10",
        quantity: 1,
        unitPricePaise: 59900,
        isLiveAnimal: true,
        isMedicine: false,
        image: "/images/cat-shrimp.svg",
      },
    ],
    subtotalPaise: 59900,
    discountPaise: 0,
    gstPaise: 0,
    packingChargePaise: 8500,
    totalPaise: 68400,
    statusHistory: [
      { status: "Placed", at: "2026-12-05 14:20", by: "Customer" },
      { status: "Delivered", at: "2026-12-06 16:40", by: "Delivery Plan" },
      { status: "DOA claimed", at: "2026-12-06 17:15", by: "Customer" },
    ],
    doaClaim: {
      id: "DOA-105",
      submittedAt: "2026-12-06 17:15",
      resolution: "Refund",
      status: "Under Review",
      notes: "Clear photo of sealed bag provided immediately on delivery.",
      mediaName: "doa-SLA-1040.jpg",
      claimAmountPaise: 10000,
    },
  },
  {
    id: "SLA-1038",
    invoiceNumber: "SLA/2026-27/000138",
    createdAt: "2026-12-04T16:45:00+05:30",
    status: "Returned",
    hasLiveAnimal: false,
    paymentMethod: "Card (Razorpay)",
    customerEmail: "priya.nair@aquastudio.in",
    address: {
      id: "addr-1038",
      label: "Studio",
      fullName: "Priya Nair",
      phone: "+91 98451 67210",
      line1: "No. 24, 12th Main Road, Indiranagar",
      line2: "Opposite HDFC Bank",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
      isDefault: false,
    },
    orderNote: "Need bracket mount compatible with 8mm glass.",
    items: [
      {
        productId: "prod-wrgb-led",
        variantId: "var-led-45",
        name: "LumenScaper WRGB Smart Planted LED",
        variantLabel: "45 cm (24W)",
        sku: "SLA-LED45-010-1",
        quantity: 1,
        unitPricePaise: 279900,
        isLiveAnimal: false,
        isMedicine: false,
        image: "/images/cat-lighting.svg",
      },
    ],
    subtotalPaise: 279900,
    discountPaise: 0,
    gstPaise: 50382,
    packingChargePaise: 0,
    totalPaise: 330282,
    statusHistory: [
      { status: "Placed", at: "2026-12-04 16:45", by: "Customer" },
      { status: "Delivered", at: "2026-12-05 14:20", by: "Courier Partner" },
      { status: "Returned", at: "2026-12-06 10:15", by: "Customer Return Portal" },
    ],
    returnRequest: {
      id: "RET-201",
      submittedAt: "2026-12-06 10:15",
      reason: "Light unit bracket does not fit 12mm custom rimless wall; unused box sealed.",
      status: "Requested",
      photoName: "return-led-box-SLA-1038.jpg",
      refundAmountPaise: 330282,
      adminNotes: "Awaiting pickup verification.",
    },
  },
  {
    id: "SLA-1037",
    invoiceNumber: "SLA/2026-27/000137",
    createdAt: "2026-12-03T12:10:00+05:30",
    status: "Returned",
    hasLiveAnimal: false,
    paymentMethod: "Net Banking",
    customerEmail: "rohan.deshmukh@gmail.com",
    address: {
      id: "addr-1037",
      label: "Home",
      fullName: "Rohan Deshmukh",
      phone: "+91 97650 33891",
      line1: "B-304, Pearl Gardens, Kothrud",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411038",
      isDefault: false,
    },
    items: [
      {
        productId: "prod-rimless-starter-kit",
        variantId: "var-kit-45l",
        name: "Sea Land 45L Ultra-Clear Rimless Starter Kit",
        variantLabel: "45L Standard Kit",
        sku: "SLA-KIT45-018-1",
        quantity: 1,
        unitPricePaise: 499900,
        isLiveAnimal: false,
        isMedicine: false,
        image: "/images/cat-tanks.svg",
      },
    ],
    subtotalPaise: 499900,
    discountPaise: 50000,
    gstPaise: 80982,
    packingChargePaise: 0,
    totalPaise: 530882,
    statusHistory: [
      { status: "Placed", at: "2026-12-03 12:10", by: "Customer" },
      { status: "Delivered", at: "2026-12-04 18:05", by: "Courier Partner" },
      { status: "Returned", at: "2026-12-05 09:50", by: "Customer Return Portal" },
    ],
    returnRequest: {
      id: "RET-202",
      submittedAt: "2026-12-05 09:50",
      reason: "Customer ordered 45L kit by mistake and wants upgrade to 60L rimless tank.",
      status: "Approved",
      photoName: "return-kit-SLA-1037.jpg",
      refundAmountPaise: 530882,
      adminNotes: "Pickup scheduled via BlueDart reverse logistics.",
    },
  },
];

const asText = (v: unknown): string =>
  typeof v === "string"
    ? v
    : v && typeof v === "object" && "en" in v
    ? String((v as { en: unknown }).en ?? "")
    : "";

const normalizeProducts = (items: Product[]): Product[] =>
  items.map((p) => ({
    ...p,
    name: asText(p.name),
    shortDesc: asText(p.shortDesc),
    longDesc: asText(p.longDesc),
    species: p.species ? { ...p.species, commonName: asText(p.species.commonName) } : undefined,
  }));

const normalizeCategories = (items: CategoryItem[]): CategoryItem[] =>
  items.map((c) => ({ ...c, name: asText(c.name), description: asText(c.description) }));

const normalizeOrders = (items: CustomerOrder[]): CustomerOrder[] =>
  items.map((o) => ({
    ...o,
    items: o.items.map((it) => ({ ...it, name: asText(it.name) })),
  }));

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "Halfmoon Betta",
    "Neon Tetra",
    "45L Starter Kit",
  ]);
  const [cart, setCart] = useState<CartItem[]>([
    {
      productId: "prod-neon-tetra",
      variantId: "var-neon-6",
      quantity: 1,
      unitPricePaiseAtAdd: 39000,
    },
    {
      productId: "prod-anubias-nana",
      variantId: "var-anubias-pot",
      quantity: 2,
      unitPricePaiseAtAdd: 29900,
    },
  ]);
  const [savedForLater, setSavedForLater] = useState<CartItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>({
    isLoggedIn: true,
    name: "Karthik Rao",
    phone: "+91 98490 22334",
    email: "karthik.rao@example.in",
  });
  const [addresses, setAddresses] = useState<CustomerAddress[]>(INITIAL_ADDRESSES);
  const [myAquariums, setMyAquariums] = useState<TankProfile[]>(INITIAL_TANKS);
  const [wishlists, setWishlists] = useState<WishlistGroup[]>(INITIAL_WISHLISTS);
  const [orders, setOrders] = useState<CustomerOrder[]>(INITIAL_ORDERS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [mediaLibrary, setMediaLibrary] = useState<MediaLibraryItem[]>(INITIAL_MEDIA_LIBRARY);
  const [coupons, setCoupons] = useState<CouponRule[]>(INITIAL_COUPONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.removeItem("sla_lang");
        const savedSearch = window.localStorage.getItem("sla_recent_searches");
        if (savedSearch) setRecentSearches(JSON.parse(savedSearch));
        const savedProducts = window.localStorage.getItem("sla_products_v1");
        if (savedProducts) {
          const parsed = JSON.parse(savedProducts);
          if (Array.isArray(parsed) && parsed.length > 0) setProducts(normalizeProducts(parsed));
        }
        const savedCats = window.localStorage.getItem("sla_categories_v1");
        if (savedCats) {
          const parsed = JSON.parse(savedCats);
          if (Array.isArray(parsed) && parsed.length > 0) setCategories(normalizeCategories(parsed));
        }
        const savedMedia = window.localStorage.getItem("sla_media_v1");
        if (savedMedia) {
          const parsed = JSON.parse(savedMedia);
          if (Array.isArray(parsed) && parsed.length > 0) setMediaLibrary(parsed);
        }
        const savedOrders = window.localStorage.getItem("sla_orders_v1");
        if (savedOrders) {
          const parsed = JSON.parse(savedOrders);
          if (Array.isArray(parsed) && parsed.length > 0) setOrders(normalizeOrders(parsed));
        }
        const savedCoupons = window.localStorage.getItem("sla_coupons_v1");
        if (savedCoupons) {
          const parsed = JSON.parse(savedCoupons);
          if (Array.isArray(parsed)) setCoupons(parsed);
        }
      } catch {
        // ignore localStorage read errors
      }
    }, 0);

    const onStorage = (e: StorageEvent) => {
      try {
        if (e.key === "sla_products_v1" && e.newValue) {
          setProducts(normalizeProducts(JSON.parse(e.newValue)));
        } else if (e.key === "sla_categories_v1" && e.newValue) {
          setCategories(normalizeCategories(JSON.parse(e.newValue)));
        } else if (e.key === "sla_media_v1" && e.newValue) {
          setMediaLibrary(JSON.parse(e.newValue));
        } else if (e.key === "sla_orders_v1" && e.newValue) {
          setOrders(normalizeOrders(JSON.parse(e.newValue)));
        } else if (e.key === "sla_coupons_v1" && e.newValue) {
          setCoupons(JSON.parse(e.newValue));
        }
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const addRecentSearch = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const next = [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
      try {
        window.localStorage.setItem("sla_recent_searches", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      window.localStorage.removeItem("sla_recent_searches");
    } catch {
      // ignore
    }
  };

  const addToCart = (productId: string, variantId: string, qty = 1) => {
    const prod = products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    if (!prod || !variant || variant.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.variantId === variantId);
      if (existing) {
        const nextQty = Math.min(variant.stock, existing.quantity + qty);
        return prev.map((i) =>
          i.productId === productId && i.variantId === variantId ? { ...i, quantity: nextQty } : i
        );
      }
      return [
        ...prev,
        {
          productId,
          variantId,
          quantity: Math.min(variant.stock, qty),
          unitPricePaiseAtAdd: variant.pricePaise,
        },
      ];
    });
    showToast(`${prod.name} (${variant.label}) added to cart`);
  };

  const updateCartQty = (productId: string, variantId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    const prod = products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    const maxStock = variant?.stock ?? qty;
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variantId === variantId
          ? { ...i, quantity: Math.min(qty, maxStock) }
          : i
      )
    );
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
  };

  const saveItemForLater = (productId: string, variantId: string) => {
    const item = cart.find((i) => i.productId === productId && i.variantId === variantId);
    if (!item) return;
    removeFromCart(productId, variantId);
    setSavedForLater((prev) => [
      ...prev.filter((i) => !(i.productId === productId && i.variantId === variantId)),
      item,
    ]);
    showToast("Saved for later");
  };

  const moveSavedToCart = (productId: string, variantId: string) => {
    const item = savedForLater.find((i) => i.productId === productId && i.variantId === variantId);
    if (!item) return;
    setSavedForLater((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
    addToCart(item.productId, item.variantId, item.quantity);
  };

  const removeSavedItem = (productId: string, variantId: string) => {
    setSavedForLater((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
  };

  const evaluateCoupon = useCallback((
    code: string,
    customItems?: { product: Product; lineTotalPaise: number }[],
    isFirstOrder?: boolean
  ): CouponEvalResult => {
    const normalized = code.trim().toUpperCase();
    const coupon = coupons.find((c) => c.code.toUpperCase() === normalized);
    if (!coupon) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason: "Coupon code not found.",
      };
    }
    if (!coupon.active) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason: `Coupon ${coupon.code} is currently paused.`,
      };
    }
    const today = new Date().toISOString().slice(0, 10);
    if (coupon.validFrom && today < coupon.validFrom) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason: `Coupon ${coupon.code} starts on ${coupon.validFrom}.`,
      };
    }
    if (coupon.validUntil && today > coupon.validUntil) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason: `Coupon ${coupon.code} expired on ${coupon.validUntil}.`,
      };
    }
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason: `Coupon ${coupon.code} has reached its redemption limit.`,
      };
    }

    const effectiveFirstOrder = isFirstOrder ?? orders.length === 0;
    if (coupon.firstOrderOnly && !effectiveFirstOrder) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason: `Coupon ${coupon.code} is valid only on first orders.`,
      };
    }

    const lineEntries =
      customItems ??
      cart
        .map((item) => {
          const prod = products.find((p) => p.id === item.productId);
          const variant = prod?.variants.find((v) => v.id === item.variantId);
          if (!prod || !variant) return null;
          return { product: prod, lineTotalPaise: variant.pricePaise * item.quantity };
        })
        .filter((x): x is { product: Product; lineTotalPaise: number } => Boolean(x));

    const totalCartPaise = lineEntries.reduce((s, x) => s + x.lineTotalPaise, 0);
    const minOrderPaise = coupon.minOrderRupees * 100;
    if (totalCartPaise < minOrderPaise) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason: `Add ₹${Math.ceil((minOrderPaise - totalCartPaise) / 100)} more to reach the ₹${coupon.minOrderRupees} minimum order.`,
      };
    }

    const eligibleLines = lineEntries.filter(({ product }) => {
      if (coupon.excludeLiveAnimals && product.flags.isLiveAnimal) return false;
      if (coupon.scopeType === "categories") {
        return coupon.categorySlugs.includes(product.category);
      }
      if (coupon.scopeType === "products") {
        return coupon.productIds.includes(product.id);
      }
      return true;
    });

    const eligibleSubtotalPaise = eligibleLines.reduce((s, x) => s + x.lineTotalPaise, 0);
    if (eligibleSubtotalPaise <= 0) {
      return {
        valid: false,
        discountPaise: 0,
        freePacking: false,
        eligibleSubtotalPaise: 0,
        reason:
          coupon.scopeType === "categories"
            ? `No items in cart match eligible categories (${coupon.categorySlugs.join(", ")}).`
            : coupon.scopeType === "products"
            ? "No eligible products in cart for this coupon."
            : "No eligible non-livestock items in cart for this coupon.",
      };
    }

    if (coupon.discountType === "free_shipping") {
      return {
        valid: true,
        discountPaise: 0,
        freePacking: true,
        eligibleSubtotalPaise,
        reason: `${coupon.title} applied — live packing fee waived`,
      };
    }

    let discountPaise = 0;
    if (coupon.discountType === "percentage") {
      discountPaise = Math.round((eligibleSubtotalPaise * coupon.discountValue) / 100);
      if (coupon.maxDiscountRupees > 0) {
        discountPaise = Math.min(discountPaise, coupon.maxDiscountRupees * 100);
      }
    } else if (coupon.discountType === "flat") {
      discountPaise = Math.min(eligibleSubtotalPaise, coupon.discountValue * 100);
    }

    return {
      valid: true,
      discountPaise,
      freePacking: false,
      eligibleSubtotalPaise,
      reason: `${coupon.title} applied (-₹${Math.round(discountPaise / 100)})`,
    };
  }, [coupons, orders.length, cart, products]);

  const cartSummary = useMemo(() => {
    let itemCount = 0;
    let subtotalPaise = 0;
    let mrpTotalPaise = 0;
    let gstPaise = 0;
    let hasLiveAnimal = false;
    const warnings: string[] = [];

    let largestTankInCartLitres = 0;
    const largestSavedTankLitres = myAquariums.reduce((max, t) => Math.max(max, t.litres), 0);

    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      if (!prod || !variant) continue;

      itemCount += item.quantity;
      const lineTotal = variant.pricePaise * item.quantity;
      subtotalPaise += lineTotal;
      mrpTotalPaise += variant.mrpPaise * item.quantity;

      if (prod.flags.isLiveAnimal) hasLiveAnimal = true;
      if (variant.tankLitresIncluded && variant.tankLitresIncluded > largestTankInCartLitres) {
        largestTankInCartLitres = variant.tankLitresIncluded;
      }

      if (item.unitPricePaiseAtAdd !== variant.pricePaise) {
        warnings.push(`Price updated for ${prod.name} since added to cart.`);
      }
      if (variant.stock <= 3) {
        warnings.push(`Low batch stock: Only ${variant.stock} left for ${prod.name} (${variant.label}).`);
      }
    }

    const referenceTankLitres = largestTankInCartLitres > 0 ? largestTankInCartLitres : largestSavedTankLitres;
    if (referenceTankLitres > 0) {
      for (const item of cart) {
        const prod = products.find((p) => p.id === item.productId);
        if (prod?.species && prod.species.minTankLitres > referenceTankLitres) {
          const sourceLabel =
            largestTankInCartLitres > 0
              ? `the ${largestTankInCartLitres}L tank in your cart`
              : `your saved ${largestSavedTankLitres}L tank in MyAquariums`;
          warnings.push(
            `Tank size warning: ${prod.name} requires at least ${prod.species.minTankLitres}L, which is larger than ${sourceLabel}.`
          );
        }
      }
    }

    if (hasLiveAnimal && subtotalPaise < 49900) {
      warnings.push("Minimum order of ₹499 is recommended for live-fish insulated oxygen box dispatch.");
    }

    let discountPaise = 0;
    let freePacking = false;
    const activeCode =
      appliedCouponCode ??
      coupons.find((c) => c.active && c.autoApply && subtotalPaise >= c.minOrderRupees * 100)?.code ??
      null;
    if (activeCode) {
      const res = evaluateCoupon(activeCode);
      if (res.valid) {
        discountPaise = res.discountPaise;
        freePacking = res.freePacking;
      }
    }

    const discountRatio = subtotalPaise > 0 ? (subtotalPaise - discountPaise) / subtotalPaise : 1;
    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      if (!prod || !variant) continue;
      const lineAfterDisc = variant.pricePaise * item.quantity * discountRatio;
      gstPaise += Math.round((lineAfterDisc * prod.gstRatePercent) / 100);
    }

    const packingChargePaise = hasLiveAnimal && !freePacking ? 8500 : 0;
    const totalPaise = Math.max(0, subtotalPaise - discountPaise + gstPaise + packingChargePaise);

    return {
      itemCount,
      subtotalPaise,
      mrpTotalPaise,
      discountPaise,
      gstPaise,
      packingChargePaise,
      totalPaise,
      hasLiveAnimal,
      warnings,
    };
  }, [cart, appliedCouponCode, myAquariums, products, coupons, evaluateCoupon]);

  const applyCoupon = (code: string) => {
    const normalized = code.trim().toUpperCase();
    const res = evaluateCoupon(normalized);
    if (!res.valid) {
      return { ok: false, message: res.reason };
    }
    setAppliedCouponCode(normalized);
    showToast(`Coupon ${normalized} applied!`);
    return { ok: true, message: res.reason };
  };

  const removeCoupon = () => setAppliedCouponCode(null);
  const clearCart = () => {
    setCart([]);
    setAppliedCouponCode(null);
  };

  const loginWithOtp = (phone: string, name?: string) => {
    setProfile((prev) => ({
      ...prev,
      isLoggedIn: true,
      phone,
      name: name?.trim() ? name.trim() : prev.name,
    }));
    showToast("Signed in via OTP");
  };

  const logout = () => {
    setProfile((prev) => ({ ...prev, isLoggedIn: false }));
    showToast("Signed out");
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    showToast("Profile updated");
  };

  const addAddress = (addr: Omit<CustomerAddress, "id">) => {
    const id = `addr-${Date.now()}`;
    setAddresses((prev) => {
      const resetPrev = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [...resetPrev, { ...addr, id }];
    });
    showToast("Address saved");
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const removeAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const addAquarium = (tank: Omit<TankProfile, "id">) => {
    setMyAquariums((prev) => [...prev, { ...tank, id: `tank-${Date.now()}` }]);
    showToast("Aquarium saved to MyAquariums");
  };

  const removeAquarium = (id: string) => {
    setMyAquariums((prev) => prev.filter((t) => t.id !== id));
  };

  const createWishlist = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setWishlists((prev) => [...prev, { id: `wl-${Date.now()}`, name: trimmed, productIds: [] }]);
    showToast(`Created wishlist "${trimmed}"`);
  };

  const toggleWishlistItem = (wishlistId: string, productId: string) => {
    setWishlists((prev) =>
      prev.map((wl) => {
        if (wl.id !== wishlistId) return wl;
        const exists = wl.productIds.includes(productId);
        return {
          ...wl,
          productIds: exists ? wl.productIds.filter((id) => id !== productId) : [...wl.productIds, productId],
        };
      })
    );
    showToast("Wishlist updated");
  };

  const placeOrder = ({
    addressId,
    paymentMethod,
    orderNote,
  }: {
    addressId: string;
    paymentMethod: PaymentMethod;
    orderNote?: string;
  }): CustomerOrder | null => {
    const address = addresses.find((a) => a.id === addressId) ?? addresses[0];
    if (!address || cart.length === 0) return null;

    const items = cart
      .map((c) => {
        const prod = products.find((p) => p.id === c.productId);
        const variant = prod?.variants.find((v) => v.id === c.variantId);
        if (!prod || !variant) return null;
        return {
          productId: prod.id,
          variantId: variant.id,
          name: prod.name,
          variantLabel: variant.label,
          sku: variant.sku,
          quantity: c.quantity,
          unitPricePaise: variant.pricePaise,
          isLiveAnimal: prod.flags.isLiveAnimal,
          isMedicine: prod.category === "water-care-medicines",
          image: prod.images[0],
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const nextSeq = 1043 + orders.length;
    const nowStr = new Date().toISOString();
    const shortTime = nowStr.slice(0, 16).replace("T", " ");

    const newOrder: CustomerOrder = {
      id: `SLA-${nextSeq}`,
      invoiceNumber: `SLA/2026-27/000${nextSeq - 900}`,
      createdAt: nowStr,
      status: "Confirmed",
      hasLiveAnimal: cartSummary.hasLiveAnimal,
      paymentMethod,
      customerEmail: profile.email || "customer@sealand.in",
      appliedCouponCode: appliedCouponCode || undefined,
      address,
      orderNote,
      items,
      subtotalPaise: cartSummary.subtotalPaise,
      discountPaise: cartSummary.discountPaise,
      gstPaise: cartSummary.gstPaise,
      packingChargePaise: cartSummary.packingChargePaise,
      totalPaise: cartSummary.totalPaise,
      statusHistory: [
        { status: "Placed", at: shortTime, by: "Customer" },
        { status: "Confirmed", at: shortTime, by: paymentMethod === "Cash on Delivery" ? "COD Accepted" : paymentMethod },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    showToast(`Order ${newOrder.id} confirmed!`);
    return newOrder;
  };

  const cancelOrder = (orderId: string): boolean => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return false;
    // PDF Page 19: No cancellation after livestock is bagged/packed
    if (["In packing", "Packed", "Shipped", "Delivered", "Cancelled"].includes(target.status)) {
      showToast("Cannot cancel after packing has started.");
      return false;
    }
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Cancelled",
              statusHistory: [...o.statusHistory, { status: "Cancelled", at: shortTime, by: "Customer" }],
            }
          : o
      )
    );
    showToast(`Order ${orderId} cancelled`);
    return true;
  };

  const submitDoaClaim = (
    orderId: string,
    claim: Omit<DoaClaim, "id" | "submittedAt" | "status">
  ) => {
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "DOA claimed",
              doaClaim: {
                ...claim,
                id: `DOA-${Math.floor(100 + Math.random() * 900)}`,
                submittedAt: shortTime,
                status: "Under Review",
              },
              statusHistory: [...o.statusHistory, { status: "DOA claimed", at: shortTime, by: "Customer" }],
            }
          : o
      )
    );
    showToast(`DOA Claim submitted for ${orderId}`);
  };

  const markOrderPacked = (orderId: string) => {
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Packed",
              statusHistory: [
                ...o.statusHistory,
                { status: "Packed", at: shortTime, by: "Oxygen Packing Station" },
              ],
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
    showToast(`Order ${orderId} marked as Oxygen Packed`);
  };

  const approveDoaClaim = (orderId: string, supplierFault = false) => {
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId && o.doaClaim
          ? {
              ...o,
              doaClaim: {
                ...o.doaClaim,
                status: "Approved",
                resolution: "Refund",
                supplierFaultTagged: supplierFault || o.doaClaim.supplierFaultTagged,
              },
              statusHistory: [
                ...o.statusHistory,
                { status: "DOA claimed", at: shortTime, by: "Refund Approved by Admin" },
              ],
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
    showToast(`Refund approved for ${orderId}`);
  };

  const submitReturnRequest = (
    orderId: string,
    req: Omit<ReturnRequest, "id" | "submittedAt" | "status">
  ) => {
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Returned",
              returnRequest: {
                ...req,
                id: `RET-${Math.floor(100 + Math.random() * 900)}`,
                submittedAt: shortTime,
                status: "Requested",
                refundAmountPaise: o.totalPaise,
              },
              statusHistory: [...o.statusHistory, { status: "Returned", at: shortTime, by: "Customer" }],
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
    showToast(`Return request submitted for ${orderId}`);
  };

  const upsertReturnRequest = (orderId: string, req: ReturnRequest) => {
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Returned",
              returnRequest: req,
              statusHistory: o.returnRequest
                ? o.statusHistory
                : [...o.statusHistory, { status: "Returned", at: shortTime, by: "Admin Return Portal" }],
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const updateReturnRequestStatus = (
    orderId: string,
    status: ReturnRequest["status"],
    adminNotes?: string
  ) => {
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId && o.returnRequest
          ? {
              ...o,
              returnRequest: {
                ...o.returnRequest,
                status,
                adminNotes: adminNotes !== undefined ? adminNotes : o.returnRequest.adminNotes,
              },
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const deleteReturnRequest = (orderId: string) => {
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) => {
        if (o.id !== orderId) return o;
        const rest = { ...o };
        delete rest.returnRequest;
        return rest;
      });
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const reorderToCart = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    order.items.forEach((item) => addToCart(item.productId, item.variantId, item.quantity));
    showToast(`Items from ${orderId} added to cart`);
  };

  const persistCatalogKey = (key: string, data: unknown) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  };

  const upsertProduct = (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      const next = exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
      persistCatalogKey("sla_products_v1", next);
      return next;
    });
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      persistCatalogKey("sla_products_v1", next);
      return next;
    });
  };

  const updateProductImage = (productId: string, imageUrl: string) => {
    setProducts((prev) => {
      const next = prev.map((p) =>
        p.id === productId
          ? { ...p, images: [imageUrl, ...p.images.filter((img) => img !== imageUrl)] }
          : p
      );
      persistCatalogKey("sla_products_v1", next);
      return next;
    });
  };

  const updateCategoryImage = (slug: CategorySlug, imageUrl: string) => {
    setCategories((prev) => {
      const next = prev.map((c) => (c.slug === slug ? { ...c, image: imageUrl } : c));
      persistCatalogKey("sla_categories_v1", next);
      return next;
    });
  };

  const addCategory = (cat: CategoryItem) => {
    setCategories((prev) => {
      if (prev.some((c) => c.slug === cat.slug)) return prev;
      const next = [...prev, cat];
      persistCatalogKey("sla_categories_v1", next);
      return next;
    });
  };

  const upsertCategory = (cat: CategoryItem, originalSlug?: CategorySlug) => {
    setCategories((prev) => {
      const targetSlug = originalSlug ?? cat.slug;
      const exists = prev.some((c) => c.slug === targetSlug);
      const next = exists
        ? prev.map((c) => (c.slug === targetSlug ? cat : c))
        : [...prev, cat];
      persistCatalogKey("sla_categories_v1", next);
      return next;
    });
  };

  const deleteCategory = (slug: CategorySlug) => {
    setCategories((prev) => {
      const next = prev.filter((c) => c.slug !== slug);
      persistCatalogKey("sla_categories_v1", next);
      return next;
    });
  };

  const addMediaItem = (item: { name: string; url: string; categoryHint?: string }) => {
    const newItem: MediaLibraryItem = {
      id: `media-${Date.now()}`,
      name: item.name,
      url: item.url,
      categoryHint: item.categoryHint ?? "Custom Upload",
      addedAt: new Date().toISOString().slice(0, 10),
    };
    setMediaLibrary((prev) => {
      const next = [newItem, ...prev];
      persistCatalogKey("sla_media_v1", next);
      return next;
    });
    return newItem;
  };

  const updateMediaItem = (
    id: string,
    patch: { name?: string; categoryHint?: string; url?: string }
  ) => {
    setMediaLibrary((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...patch } : m));
      persistCatalogKey("sla_media_v1", next);
      return next;
    });
  };

  const deleteMediaItem = (id: string) => {
    setMediaLibrary((prev) => {
      const next = prev.filter((m) => m.id !== id);
      persistCatalogKey("sla_media_v1", next);
      return next;
    });
  };

  const createAdminOrder = (order: CustomerOrder) => {
    setOrders((prev) => {
      const next = [order, ...prev];
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, note?: string) => {
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              orderNote: note !== undefined ? note : o.orderNote,
              statusHistory: [
                ...o.statusHistory,
                { status, at: shortTime, by: "Admin Update" },
              ],
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => {
      const next = prev.filter((o) => o.id !== orderId);
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const upsertDoaClaim = (orderId: string, claim: DoaClaim) => {
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "DOA claimed",
              doaClaim: claim,
              statusHistory: [
                ...o.statusHistory,
                { status: "DOA claimed", at: shortTime, by: "Admin DOA Update" },
              ],
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const updateDoaClaimStatus = (
    orderId: string,
    status: DoaClaim["status"],
    resolution?: DoaClaim["resolution"],
    notes?: string,
    supplierFaultTagged?: boolean
  ) => {
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId && o.doaClaim
          ? {
              ...o,
              doaClaim: {
                ...o.doaClaim,
                status,
                resolution: resolution ?? o.doaClaim.resolution,
                notes: notes ?? o.doaClaim.notes,
                supplierFaultTagged:
                  supplierFaultTagged !== undefined
                    ? supplierFaultTagged
                    : o.doaClaim.supplierFaultTagged,
              },
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const toggleDoaSupplierFault = (orderId: string) => {
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) =>
        o.id === orderId && o.doaClaim
          ? {
              ...o,
              doaClaim: {
                ...o.doaClaim,
                supplierFaultTagged: !o.doaClaim.supplierFaultTagged,
              },
            }
          : o
      );
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const deleteDoaClaim = (orderId: string) => {
    setOrders((prev) => {
      const next: CustomerOrder[] = prev.map((o) => {
        if (o.id !== orderId) return o;
        const rest = { ...o };
        delete rest.doaClaim;
        return rest;
      });
      persistCatalogKey("sla_orders_v1", next);
      return next;
    });
  };

  const upsertCoupon = (coupon: CouponRule) => {
    setCoupons((prev) => {
      const exists = prev.some((c) => c.id === coupon.id);
      const next = exists
        ? prev.map((c) => (c.id === coupon.id ? coupon : c))
        : [coupon, ...prev];
      persistCatalogKey("sla_coupons_v1", next);
      return next;
    });
  };

  const deleteCoupon = (id: string) => {
    setCoupons((prev) => {
      const next = prev.filter((c) => c.id !== id);
      persistCatalogKey("sla_coupons_v1", next);
      return next;
    });
  };

  const toggleCouponActive = (id: string) => {
    setCoupons((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c));
      persistCatalogKey("sla_coupons_v1", next);
      return next;
    });
  };

  return (
    <StoreContext.Provider
      value={{
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
        cart,
        savedForLater,
        appliedCouponCode,
        addToCart,
        updateCartQty,
        removeFromCart,
        saveItemForLater,
        moveSavedToCart,
        removeSavedItem,
        applyCoupon,
        removeCoupon,
        clearCart,
        evaluateCoupon,
        cartSummary,
        profile,
        loginWithOtp,
        logout,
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
        placeOrder,
        cancelOrder,
        submitDoaClaim,
        approveDoaClaim,
        markOrderPacked,
        createAdminOrder,
        updateOrderStatus,
        deleteOrder,
        upsertDoaClaim,
        updateDoaClaimStatus,
        toggleDoaSupplierFault,
        deleteDoaClaim,
        submitReturnRequest,
        upsertReturnRequest,
        updateReturnRequestStatus,
        deleteReturnRequest,
        reorderToCart,
        products,
        categories,
        mediaLibrary,
        coupons,
        upsertProduct,
        deleteProduct,
        updateProductImage,
        updateCategoryImage,
        addCategory,
        upsertCategory,
        deleteCategory,
        addMediaItem,
        updateMediaItem,
        deleteMediaItem,
        upsertCoupon,
        deleteCoupon,
        toggleCouponActive,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
