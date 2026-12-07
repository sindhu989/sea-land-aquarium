"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type {
  CartItem,
  CategoryItem,
  CategorySlug,
  CustomerAddress,
  CustomerOrder,
  DoaClaim,
  Language,
  MediaLibraryItem,
  PaymentMethod,
  Product,
  ReturnRequest,
  TankProfile,
  WishlistGroup,
} from "@/types/aquarium";
import { CATEGORIES as INITIAL_CATEGORIES } from "@/data/categories";
import { COUPONS, PRODUCTS as INITIAL_PRODUCTS } from "@/data/products";

interface UserProfile {
  isLoggedIn: boolean;
  name: string;
  phone: string;
  email: string;
}

interface StoreContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;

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
  submitReturnRequest: (orderId: string, req: Omit<ReturnRequest, "id" | "submittedAt" | "status">) => void;
  reorderToCart: (orderId: string) => void;

  products: Product[];
  categories: CategoryItem[];
  mediaLibrary: MediaLibraryItem[];
  upsertProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  updateProductImage: (productId: string, imageUrl: string) => void;
  updateCategoryImage: (slug: CategorySlug, imageUrl: string) => void;
  addCategory: (cat: CategoryItem) => void;
  addMediaItem: (item: { name: string; url: string; categoryHint?: string }) => MediaLibraryItem;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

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
    address: INITIAL_ADDRESSES[0],
    items: [
      {
        productId: "prod-betta-halfmoon",
        variantId: "var-betta-m",
        name: { en: "Sapphire Coral Halfmoon Betta (Male)", te: "నీలపు-పగడపు హాఫ్‌మూన్ బెట్టా (మగ)" },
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
        name: { en: "ColorBoost Spirulina & Krill Micro-Pellets", te: "కలర్‌బూస్ట్ స్పిరులినా & క్రిల్ చేపల ఆహారం" },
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
    address: INITIAL_ADDRESSES[1],
    orderNote: "Please include wall-bracket manual inside box.",
    items: [
      {
        productId: "prod-wrgb-led",
        variantId: "var-led-45",
        name: { en: "LumenScaper WRGB Smart Planted LED", te: "ల్యూమెన్‌స్కేపర్ WRGB ప్లాంటెడ్ LED లైట్" },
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
    address: INITIAL_ADDRESSES[0],
    items: [
      {
        productId: "prod-neon-tetra",
        variantId: "var-neon-6",
        name: { en: "Neon Tetra School (Pack of 6)", te: "నియాన్ టెట్రా గుంపు (6 చేపలు)" },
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
        name: { en: "Neon Tetra School (2 DOA)", te: "నియాన్ టెట్రా గుంపు" },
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
        name: { en: "Fire Red Cherry Shrimp (1 DOA)", te: "ఫైర్ రెడ్ చెర్రీ రొయ్యలు" },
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
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>("en");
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
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedLang = window.localStorage.getItem("sla_lang");
        if (savedLang === "en" || savedLang === "te") setLang(savedLang);
        const savedSearch = window.localStorage.getItem("sla_recent_searches");
        if (savedSearch) setRecentSearches(JSON.parse(savedSearch));
        const savedProducts = window.localStorage.getItem("sla_products_v1");
        if (savedProducts) {
          const parsed = JSON.parse(savedProducts);
          if (Array.isArray(parsed) && parsed.length > 0) setProducts(parsed);
        }
        const savedCats = window.localStorage.getItem("sla_categories_v1");
        if (savedCats) {
          const parsed = JSON.parse(savedCats);
          if (Array.isArray(parsed) && parsed.length > 0) setCategories(parsed);
        }
        const savedMedia = window.localStorage.getItem("sla_media_v1");
        if (savedMedia) {
          const parsed = JSON.parse(savedMedia);
          if (Array.isArray(parsed) && parsed.length > 0) setMediaLibrary(parsed);
        }
        const savedOrders = window.localStorage.getItem("sla_orders_v1");
        if (savedOrders) {
          const parsed = JSON.parse(savedOrders);
          if (Array.isArray(parsed) && parsed.length > 0) setOrders(parsed);
        }
      } catch {
        // ignore localStorage read errors
      }
    }, 0);

    const onStorage = (e: StorageEvent) => {
      try {
        if (e.key === "sla_products_v1" && e.newValue) {
          setProducts(JSON.parse(e.newValue));
        } else if (e.key === "sla_categories_v1" && e.newValue) {
          setCategories(JSON.parse(e.newValue));
        } else if (e.key === "sla_media_v1" && e.newValue) {
          setMediaLibrary(JSON.parse(e.newValue));
        } else if (e.key === "sla_orders_v1" && e.newValue) {
          setOrders(JSON.parse(e.newValue));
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

  const handleSetLang = (next: Language) => {
    setLang(next);
    try {
      window.localStorage.setItem("sla_lang", next);
    } catch {
      // ignore
    }
  };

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
    showToast(`${prod.name[lang]} (${variant.label}) added to cart`);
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
        warnings.push(`Price updated for ${prod.name.en} since added to cart.`);
      }
      if (variant.stock <= 3) {
        warnings.push(`Low batch stock: Only ${variant.stock} left for ${prod.name.en} (${variant.label}).`);
      }
    }

    // Tank size compatibility check (PDF Page 6: "fish needs a bigger tank than the one in the cart")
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
            `Tank size warning: ${prod.name.en} requires at least ${prod.species.minTankLitres}L, which is larger than ${sourceLabel}.`
          );
        }
      }
    }

    if (hasLiveAnimal && subtotalPaise < 49900) {
      warnings.push("Minimum order of ₹499 is recommended for live-fish insulated oxygen box dispatch.");
    }

    let discountPaise = 0;
    if (appliedCouponCode && COUPONS[appliedCouponCode]) {
      const c = COUPONS[appliedCouponCode];
      if (subtotalPaise >= c.minOrderPaise) {
        discountPaise = Math.min(Math.round((subtotalPaise * c.percentOff) / 100), c.maxDiscountPaise);
      }
    }

    // Compute GST per product line proportionally after discount
    const discountRatio = subtotalPaise > 0 ? (subtotalPaise - discountPaise) / subtotalPaise : 1;
    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      if (!prod || !variant) continue;
      const lineAfterDisc = variant.pricePaise * item.quantity * discountRatio;
      gstPaise += Math.round((lineAfterDisc * prod.gstRatePercent) / 100);
    }

    const packingChargePaise = hasLiveAnimal ? 8500 : 0;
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
  }, [cart, appliedCouponCode, myAquariums, products]);

  const applyCoupon = (code: string) => {
    const normalized = code.trim().toUpperCase();
    const coupon = COUPONS[normalized];
    if (!coupon) {
      return { ok: false, message: "Invalid coupon. Try SEALAND10 or NEWFISH15." };
    }
    if (cartSummary.subtotalPaise < coupon.minOrderPaise) {
      return {
        ok: false,
        message: `Add ₹${Math.ceil((coupon.minOrderPaise - cartSummary.subtotalPaise) / 100)} more to use ${normalized}.`,
      };
    }
    setAppliedCouponCode(normalized);
    showToast(`Coupon ${normalized} applied!`);
    return { ok: true, message: `Applied ${coupon.label}` };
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
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Returned",
              returnRequest: {
                ...req,
                id: `RET-${Math.floor(100 + Math.random() * 900)}`,
                submittedAt: shortTime,
                status: "Requested",
              },
              statusHistory: [...o.statusHistory, { status: "Returned", at: shortTime, by: "Customer" }],
            }
          : o
      )
    );
    showToast(`Return request submitted for ${orderId}`);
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

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang: handleSetLang,
        toggleLang: () => handleSetLang(lang === "en" ? "te" : "en"),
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
        submitReturnRequest,
        reorderToCart,
        products,
        categories,
        mediaLibrary,
        upsertProduct,
        deleteProduct,
        updateProductImage,
        updateCategoryImage,
        addCategory,
        addMediaItem,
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
