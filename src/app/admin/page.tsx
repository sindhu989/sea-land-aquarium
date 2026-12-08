"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Fish,
  Boxes,
  ClipboardCheck,
  IndianRupee,
  Settings,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Camera,
  Printer,
  Images,
  FolderKanban,
  UploadCloud,
  Pencil,
  Trash2,
  ImagePlus,
  X,
  Plus,
  Check,
  ExternalLink,
  Menu,
  RotateCcw,
  Tag,
  BarChart3,
  Eye,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Calendar,
  FileText,
  Palette,
  Truck,
  BellRing,
  Globe2,
  Volume2,
  VolumeX,
  Zap,
  Copy,
  HeartPulse,
} from "lucide-react";
import {
  INITIAL_AUDIT_LOG,
  INITIAL_STOCK_MOVEMENTS,
} from "@/data/adminMock";
import { useStore } from "@/context/StoreContext";
import { formatPaise } from "@/lib/format";
import { CouponManager } from "@/components/admin/CouponManager";
import { DeliveryOperationsManager } from "@/components/admin/DeliveryOperationsManager";
import { ContentCmsManager } from "@/components/admin/ContentCmsManager";
import { SpeciesCompatibilityManager } from "@/components/admin/SpeciesCompatibilityManager";
import { LivestockQuarantineManager } from "@/components/admin/LivestockQuarantineManager";
import { SuppliersAndPosPanel } from "@/components/admin/SuppliersAndPosPanel";
import { ExpensesPnlPanel } from "@/components/admin/ExpensesPnlPanel";
import { OrderPackingStation } from "@/components/admin/OrderPackingStation";
import { PayoutsExtraPanels, StoreCreditWalletPanel } from "@/components/admin/FinanceSubPanels";
import type {
  CategoryGroup,
  CategoryItem,
  CategorySlug,
  CustomerOrder,
  MediaLibraryItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ReturnRequest,
} from "@/types/aquarium";

type AdminMenu =
  | "dashboard"
  | "products"
  | "categories"
  | "species"
  | "media"
  | "quarantine"
  | "inventory"
  | "orders"
  | "delivery"
  | "doa"
  | "finance"
  | "analytics"
  | "coupons"
  | "cms"
  | "colors"
  | "settings";

const ADMIN_COLOR_PRESETS = [
  { name: "Royal Blue", hex: "#2864F0", desc: "Default primary theme" },
  { name: "Sky Cyan", hex: "#0284C7", desc: "Crisp reef cyan" },
  { name: "Ocean Teal", hex: "#0D9488", desc: "Aquascape teal" },
  { name: "Emerald Green", hex: "#059669", desc: "Planted tank green" },
  { name: "Forest Green", hex: "#16A34A", desc: "Vibrant leaf green" },
  { name: "Olive Lime", hex: "#65A30D", desc: "Bright moss accent" },
  { name: "Amber Gold", hex: "#D97706", desc: "Warm golden coral" },
  { name: "Burnt Orange", hex: "#EA580C", desc: "Clownfish orange" },
  { name: "Crimson Red", hex: "#DC2626", desc: "Ruby coral red" },
  { name: "Rose Pink", hex: "#E11D48", desc: "Betta crimson rose" },
  { name: "Magenta Pink", hex: "#DB2777", desc: "Vibrant reef pink" },
  { name: "Orchid Purple", hex: "#9333EA", desc: "Rich violet purple" },
  { name: "Electric Violet", hex: "#7C3AED", desc: "Modern SaaS violet" },
  { name: "Deep Indigo", hex: "#4F46E5", desc: "Midnight indigo" },
  { name: "Graphite Slate", hex: "#334155", desc: "Minimal monochrome slate" },
] as const;

const ADMIN_COLOR_STORAGE_KEY = "sla_admin_accent_color_v1";
const ADMIN_COLOR_EVENT = "sla-admin-color-change";

function readAdminColorSnapshot(): string {
  try {
    const saved = window.localStorage.getItem(ADMIN_COLOR_STORAGE_KEY);
    if (saved && /^#[0-9A-Fa-f]{6}$/.test(saved)) {
      return saved.toUpperCase();
    }
  } catch {
    // ignore storage errors
  }
  return "#2864F0";
}

function subscribeAdminColor(onStoreChange: () => void): () => void {
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(ADMIN_COLOR_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(ADMIN_COLOR_EVENT, handler);
  };
}

function persistAdminColor(hex: string) {
  try {
    window.localStorage.setItem(ADMIN_COLOR_STORAGE_KEY, hex);
    window.dispatchEvent(new Event(ADMIN_COLOR_EVENT));
  } catch {
    // ignore storage errors
  }
}

function nextClientId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

function nextShortSuffix(): string {
  return Date.now().toString().slice(-4);
}

function nextRandomInt(min: number, span: number): number {
  return Math.floor(min + Math.random() * span);
}

function exportCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getAvailabilityMeta(totalStock: number) {
  if (totalStock <= 0) {
    return {
      label: "Out of Stock",
      pillClass: "bg-[#FEE2E2] text-[#E54848] border border-[#FECACA]",
      dotClass: "bg-[#E54848]",
    };
  }
  if (totalStock <= 4) {
    return {
      label: "Low Stock",
      pillClass: "bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]",
      dotClass: "bg-[#E99A27]",
    };
  }
  return {
    label: "In Stock",
    pillClass: "bg-[#EFF6FF] text-[#2864F0] border border-[#BFDBFE]",
    dotClass: "bg-[#2864F0]",
  };
}

interface ImageTargetState {
  kind: "product" | "category" | "upload";
  id: string;
  title: string;
  currentImage?: string;
}

interface ProductFormState {
  editingId: string | null;
  name: string;
  brand: string;
  category: CategorySlug;
  availability: "In Stock" | "Low Stock" | "Out of Stock";
  stock: number;
  priceRupees: number;
  mrpRupees: number;
  spec: string;
  longDesc: string;
  gstRatePercent: number;
  sku: string;
  imageUrl: string;
  isLiveAnimal: boolean;
}

interface GstInvoiceRow {
  id: string;
  customer: string;
  taxable: number;
  gst: number;
  total: number;
  status: "Pending Review" | "Verified";
}

interface PayoutRow {
  id: string;
  date: string;
  gross: number;
  fee: number;
  net: number;
  status: "Pending Recon" | "Reconciled";
}

interface CreditNoteRow {
  id: string;
  order: string;
  reason: string;
  amount: number;
  status: "Approved" | "Settled";
}

const VIEW_TITLES: Record<AdminMenu, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Daily revenue, packing queue, coupon performance, and low-stock monitoring.",
  },
  products: {
    title: "Products & Images",
    subtitle: "Full CRUD for Sea Land Aquarium catalog items, pricing, stock, and product imagery.",
  },
  categories: {
    title: "Categories",
    subtitle: "Create, edit, and organize storefront categories and cover photography.",
  },
  species: {
    title: "Species & Compatibility",
    subtitle: "Manage scientific species care records, wildlife legality, and pairwise compatibility rules.",
  },
  media: {
    title: "Media Library",
    subtitle: "Upload, edit, and manage storefront photos across products and categories.",
  },
  quarantine: {
    title: "Livestock & Quarantine",
    subtitle: "Track 14-day quarantine batches, vat locations, mortality logs, and clearance approvals.",
  },
  inventory: {
    title: "Inventory Management",
    subtitle: "Search all listed products, select any variant SKU, and update stock quantities.",
  },
  orders: {
    title: "Orders & Packing",
    subtitle: "Click any order to view complete A-to-Z customer, email, address, payment, and item details.",
  },
  delivery: {
    title: "Delivery & Live-Arrival Ops",
    subtitle: "Dispatch chilled vans & express routes, verify 70% medical O2 packing, and monitor 48-hour live-arrival health.",
  },
  doa: {
    title: "Claims & Returns",
    subtitle: "Review, approve, reject, or resolve customer return order requests.",
  },
  finance: {
    title: "GST & Financial Management",
    subtitle: "Full ledger CRUD for GST invoices, Razorpay settlements, and DOA credit notes.",
  },
  analytics: {
    title: "Analytics & Reports",
    subtitle: "Monitor category revenue, transit DOA telemetry, and storefront conversion.",
  },
  coupons: {
    title: "Coupon Management",
    subtitle: "Create and test category, product, and storewide coupon discount rules.",
  },
  cms: {
    title: "Content & Bilingual CMS",
    subtitle: "Edit home banner headlines in English & Telugu and manage guides & SEO slugs.",
  },
  colors: {
    title: "Colors UI",
    subtitle: "Choose any preset or custom brand color to instantly re-theme the entire Admin Panel.",
  },
  settings: {
    title: "Settings & Audit",
    subtitle: "Manage store configuration, feature switches, and admin audit logs.",
  },
};

export default function AdminDashboardPage() {
  const {
    products,
    categories,
    mediaLibrary,
    coupons,
    upsertProduct,
    deleteProduct,
    updateProductImage,
    updateCategoryImage,
    upsertCategory,
    deleteCategory,
    addMediaItem,
    updateMediaItem,
    deleteMediaItem,
    orders,
    createAdminOrder,
    updateOrderStatus,
    deleteOrder,
    markOrderPacked,
    approveDoaClaim,
    updateDoaClaimStatus,
    toggleDoaSupplierFault,
    upsertReturnRequest,
    updateReturnRequestStatus,
    deleteReturnRequest,
    toastMessage,
    showToast,
  } = useStore();

  const [activeMenu, setActiveMenu] = useState<AdminMenu>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Admin Colors UI Theme State (synced via useSyncExternalStore + localStorage)
  const accentColor = useSyncExternalStore(
    subscribeAdminColor,
    readAdminColorSnapshot,
    () => "#2864F0"
  );
  const [hexDraft, setHexDraft] = useState<string | null>(null);

  useEffect(() => {
    const shell = document.querySelector(".admin-shell") as HTMLElement | null;
    if (shell) {
      shell.style.setProperty("--admin-primary", accentColor);
    }
  }, [accentColor]);

  const applyAdminColor = (hex: string, label?: string) => {
    const normalized = hex.trim().startsWith("#") ? hex.trim().toUpperCase() : `#${hex.trim().toUpperCase()}`;
    if (!/^#[0-9A-F]{6}$/.test(normalized)) {
      showToast("Enter a valid 6-digit hex color (e.g. #0D9488)");
      return;
    }
    persistAdminColor(normalized);
    setHexDraft(null);
    const presetName = label ?? ADMIN_COLOR_PRESETS.find((c) => c.hex === normalized)?.name ?? normalized;
    addAudit(`Changed Admin Panel UI color to ${presetName} (${normalized})`);
    showToast(`Admin UI color updated to ${presetName}`);
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all");

  const [movements, setMovements] = useState(INITIAL_STOCK_MOVEMENTS);
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG);

  // Inventory Management state
  const [invSubTab, setInvSubTab] = useState<"stock" | "suppliers" | "pos" | "adjustments">("stock");
  const [stockFilter, setStockFilter] = useState<"all" | "healthy" | "low" | "out">("all");
  const [invCategoryFilter, setInvCategoryFilter] = useState<string>("all");
  const [invSearch, setInvSearch] = useState("");
  const [selectedSkuKey, setSelectedSkuKey] = useState<string>(
    products[0]?.variants[0] ? `${products[0].id}::${products[0].variants[0].id}` : ""
  );
  const [quickStockQty, setQuickStockQty] = useState<number>(products[0]?.variants[0]?.stock ?? 0);
  const [quickStockNote, setQuickStockNote] = useState("Inventory stock count updated by Admin");

  // Finance & GST Ledger state
  const [finTab, setFinTab] = useState<"gst" | "payouts" | "refunds" | "expenses">("gst");
  const [codDeposited, setCodDeposited] = useState(false);
  const [gstInvoices, setGstInvoices] = useState<GstInvoiceRow[]>([
    { id: "INV-26-1042", customer: "Arjun Menon • Kerala", taxable: 8490, gst: 1528, total: 10018, status: "Pending Review" },
    { id: "INV-26-1041", customer: "Priya Nair • Karnataka", taxable: 4250, gst: 510, total: 4760, status: "Pending Review" },
    { id: "INV-26-1040", customer: "Rohan Verma • Maharashtra", taxable: 2680, gst: 0, total: 2680, status: "Verified" },
    { id: "INV-26-1039", customer: "Ananya Iyer • Tamil Nadu", taxable: 12400, gst: 2232, total: 14632, status: "Verified" },
  ]);
  const [payouts, setPayouts] = useState<PayoutRow[]>([
    { id: "SET-9084", date: "07 Dec 2026", gross: 142600, fee: 2852, net: 139748, status: "Pending Recon" },
    { id: "SET-9083", date: "05 Dec 2026", gross: 168400, fee: 3368, net: 165032, status: "Reconciled" },
    { id: "SET-9082", date: "03 Dec 2026", gross: 130010, fee: 2600, net: 127410, status: "Reconciled" },
  ]);
  const [doaCreditNotes, setDoaCreditNotes] = useState<CreditNoteRow[]>([
    { id: "CN-2026-019", order: "ORD-8841 • DOA-104", reason: "3 Cardinal Tetras DOA in transit", amount: 960, status: "Approved" },
    { id: "CN-2026-018", order: "ORD-8829 • DOA-103", reason: "Crystal Red Shrimp oxygen bag leak", amount: 1490, status: "Settled" },
    { id: "CN-2026-017", order: "ORD-8812 • DOA-102", reason: "Anubias tissue cup transit damage", amount: 1000, status: "Settled" },
  ]);

  // Product Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState<ProductFormState>({
    editingId: null,
    name: "",
    brand: "Sea Land Farm",
    category: "freshwater-fish",
    availability: "In Stock",
    stock: 15,
    priceRupees: 450,
    mrpRupees: 550,
    spec: "",
    longDesc: "",
    gstRatePercent: 0,
    sku: "",
    imageUrl: "/images/hero-aquascape.jpg",
    isLiveAnimal: false,
  });

  // Image / Media Modal State
  const [imageModalTarget, setImageModalTarget] = useState<ImageTargetState | null>(null);
  const [pendingUploadName, setPendingUploadName] = useState("");
  const [pendingUploadUrl, setPendingUploadUrl] = useState("");
  const [pendingUploadCategoryHint, setPendingUploadCategoryHint] = useState("Storefront");
  const [mediaSearch, setMediaSearch] = useState("");
  const [editingMedia, setEditingMedia] = useState<MediaLibraryItem | null>(null);
  const [mediaEditName, setMediaEditName] = useState("");
  const [mediaEditHint, setMediaEditHint] = useState("");
  const [mediaEditUrl, setMediaEditUrl] = useState("");

  // Category CRUD State
  const [categorySearch, setCategorySearch] = useState("");
  const [categoryGroupFilter, setCategoryGroupFilter] = useState<"all" | CategoryGroup>("all");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCatSlug, setEditingCatSlug] = useState<CategorySlug | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryGroup, setNewCategoryGroup] = useState<CategoryGroup>("equipment");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const [newCategoryImage, setNewCategoryImage] = useState("/images/cat-tanks.svg");

  // Stock & Movement CRUD Modal State
  const [stockEditTarget, setStockEditTarget] = useState<{
    productId: string;
    variantId: string;
    sku: string;
    productName: string;
    currentStock: number;
  } | null>(null);
  const [stockEditQty, setStockEditQty] = useState(0);
  const [stockEditNote, setStockEditNote] = useState("Warehouse cycle count adjustment");

  // Orders CRUD & A-to-Z Details State
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"all" | OrderStatus>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<CustomerOrder | null>(null);
  const [orderDraftName, setOrderDraftName] = useState("Anirudh Sharma");
  const [orderDraftEmail, setOrderDraftEmail] = useState("anirudh.sharma@example.in");
  const [orderDraftCity, setOrderDraftCity] = useState("Hyderabad");
  const [orderDraftState, setOrderDraftState] = useState("Telangana");
  const [orderDraftPincode, setOrderDraftPincode] = useState("500033");
  const [orderDraftLine1, setOrderDraftLine1] = useState("Plot 42, Road No. 12, Banjara Hills");
  const [orderDraftPhone, setOrderDraftPhone] = useState("+91 98490 55443");
  const [orderDraftPayment, setOrderDraftPayment] = useState<PaymentMethod>("UPI");
  const [orderDraftProductId, setOrderDraftProductId] = useState(products[0]?.id ?? "");
  const [orderDraftQty, setOrderDraftQty] = useState(1);
  const [orderDraftStatus, setOrderDraftStatus] = useState<OrderStatus>("Confirmed");
  const [orderDraftNote, setOrderDraftNote] = useState("");

  // Active order loaded in the inline Packing Station
  const [stationOrderId, setStationOrderId] = useState<string>(orders[0]?.id ?? "");

  // Claims & Returns (Return Order Requests) State
  const [returnSearch, setReturnSearch] = useState("");
  const [returnStatusFilter, setReturnStatusFilter] = useState<"all" | ReturnRequest["status"]>("all");
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnTargetOrderId, setReturnTargetOrderId] = useState("");
  const [returnEditMode, setReturnEditMode] = useState(false);
  const [returnStatus, setReturnStatus] = useState<ReturnRequest["status"]>("Requested");
  const [returnReason, setReturnReason] = useState("");
  const [returnRefundRupees, setReturnRefundRupees] = useState(500);
  const [returnPhotoName, setReturnPhotoName] = useState("return-package-photo.jpg");
  const [returnAdminNotes, setReturnAdminNotes] = useState("");

  // Finance CRUD Modal State
  const [finModalKind, setFinModalKind] = useState<null | "invoice" | "payout" | "credit">(null);
  const [finEditId, setFinEditId] = useState<string | null>(null);
  const [finFieldA, setFinFieldA] = useState("");
  const [finFieldB, setFinFieldB] = useState("");
  const [finNumA, setFinNumA] = useState(0);
  const [finNumB, setFinNumB] = useState(0);
  const [finStatusField, setFinStatusField] = useState("");

  // Feature Switches & Store Config + Audit CRUD
  const [featureSwitches, setFeatureSwitches] = useState<Record<string, boolean>>({
    p2SmartSearch: true,
    p2DealsOfDay: false,
    p2CompatibilityChecker: true,
    p2TankBuilder: true,
    p2WalletLoyalty: false,
    p2PurchaseOrders: true,
  });
  const [customSwitchMeta, setCustomSwitchMeta] = useState<
    { key: string; label: string; desc: string }[]
  >([
    { key: "p2SmartSearch", label: "Smart Search Suggestions", desc: "Instant species & SKU autocomplete in storefront search" },
    { key: "p2DealsOfDay", label: "Deals of the Day Banner", desc: "Daily discounted livestock and dry-goods highlight strip" },
    { key: "p2CompatibilityChecker", label: "Tank Compatibility Checker", desc: "Validate fish, shrimp & tank size compatibility on product pages" },
    { key: "p2TankBuilder", label: "Custom Tank Builder", desc: "Guided rimless tank, filter, light & substrate configurator" },
    { key: "p2WalletLoyalty", label: "Wallet & Loyalty Rewards", desc: "Aquarist points and DOA instant store-credit wallet" },
    { key: "p2PurchaseOrders", label: "Supplier Purchase Orders", desc: "Automated reorder alerts & supplier intake PO workflows" },
  ]);
  const [newSwitchLabel, setNewSwitchLabel] = useState("");
  const [newSwitchDesc, setNewSwitchDesc] = useState("");
  const [storeConfig, setStoreConfig] = useState({
    storeName: "Sea Land Aquarium",
    supportEmail: "admin@sealand.in",
    supportPhone: "+91 40 4812 9000",
    gstin: "36AABCS1429M1Z5",
    invoiceSeries: "SLA-2026-",
    razorpayKeyId: "rzp_live_98••••••42",
  });
  const [settingsTab, setSettingsTab] = useState<"switches" | "config" | "audit">("switches");
  const [auditNoteInput, setAuditNoteInput] = useState("");
  const [auditSearch, setAuditSearch] = useState("");
  const [orderSoundEnabled, setOrderSoundEnabled] = useState(true);
  const [liveAlertSeq, setLiveAlertSeq] = useState(4821);
  const [liveAlertOrderText, setLiveAlertOrderText] = useState(
    "New Order #SLA-2026-4821 arrived (₹2,140 • 10x Cardinal Tetra + Filter) — awaiting packing."
  );

  // Analytics & Reports state
  const [anaTab, setAnaTab] = useState<"sales" | "livestock" | "funnel">("sales");
  const [anaPeriod, setAnaPeriod] = useState<"7d" | "30d" | "90d">("30d");

  const currentMenu: AdminMenu = activeMenu;

  const addAudit = (action: string) => {
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    setAuditLog((prev) => [
      { id: `al-${Date.now()}`, at: now, actor: "Admin", action },
      ...prev,
    ]);
  };

  const ANALYTICS_PERIOD_DATA = {
    "7d": {
      rev: "₹1,28,450",
      conv: "3.65%",
      aov: "₹2,520",
      cats: [
        { name: "Livestock & Shrimp", amount: 52400, pct: 84 },
        { name: "Tanks & Filters", amount: 44800, pct: 68 },
        { name: "Aquatic Plants", amount: 19250, pct: 34 },
        { name: "Fish Food & Care", amount: 12000, pct: 22 },
      ],
    },
    "30d": {
      rev: "₹4,86,420",
      conv: "3.42%",
      aov: "₹2,410",
      cats: [
        { name: "Livestock & Shrimp", amount: 192400, pct: 84 },
        { name: "Tanks & Filters", amount: 173000, pct: 75 },
        { name: "Aquatic Plants", amount: 72520, pct: 34 },
        { name: "Fish Food & Care", amount: 48500, pct: 25 },
      ],
    },
    "90d": {
      rev: "₹14,12,900",
      conv: "3.28%",
      aov: "₹2,380",
      cats: [
        { name: "Livestock & Shrimp", amount: 564000, pct: 85 },
        { name: "Tanks & Filters", amount: 498200, pct: 75 },
        { name: "Aquatic Plants", amount: 210700, pct: 35 },
        { name: "Fish Food & Care", amount: 140000, pct: 24 },
      ],
    },
  } as const;

  const ANALYTICS_TOP_SKUS = [
    { name: "Planted Nano Starter Kit", cat: "Starter Kits", units: 42, rev: 159180, margin: "31%" },
    { name: "Neon Tetra School (Pack of 6)", cat: "Freshwater Fish", units: 96, rev: 91200, margin: "44%" },
    { name: "BioFlow Canister Filter 800L/h", cat: "Filters & Pumps", units: 21, rev: 94479, margin: "28%" },
    { name: "Fire Red Cherry Shrimp (5-Pack)", cat: "Shrimp & Snails", units: 58, rev: 69020, margin: "46%" },
  ];

  const activePeriodStats = ANALYTICS_PERIOD_DATA[anaPeriod];

  const handleScheduleDigest = () => {
    addAudit("Scheduled Weekly Monday 9:00 AM analytics digest for owner@sealand.in");
    showToast("Weekly Monday 9:00 AM digest scheduled for owner@sealand.in");
  };

  // KPI metrics
  const inStockCount = useMemo(
    () => products.filter((p) => p.variants.reduce((s, v) => s + v.stock, 0) > 4).length,
    [products]
  );
  const lowOrOutCount = useMemo(
    () => products.filter((p) => p.variants.reduce((s, v) => s + v.stock, 0) <= 4).length,
    [products]
  );
  const lowStockVariants = useMemo(() => {
    return products.flatMap((p) =>
      p.variants.filter((v) => v.stock <= 4).map((v) => ({ product: p, variant: v }))
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
      if (availabilityFilter === "in_stock" && totalStock <= 4) return false;
      if (availabilityFilter === "low_stock" && (totalStock <= 0 || totalStock > 4)) return false;
      if (availabilityFilter === "out_of_stock" && totalStock > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    });
  }, [products, searchTerm, categoryFilter, availabilityFilter]);

  const openAddProductModal = () => {
    const defaultCat = categories[0]?.slug ?? "freshwater-fish";
    const isLive = ["freshwater-fish", "marine-fish", "shrimp-snails", "corals-invertebrates"].includes(defaultCat);
    setProductForm({
      editingId: null,
      name: "",
      brand: "Sea Land Farm",
      category: defaultCat,
      availability: "In Stock",
      stock: 15,
      priceRupees: 450,
      mrpRupees: 550,
      spec: "",
      longDesc: "",
      gstRatePercent: isLive ? 0 : 18,
      sku: `SLA-${Math.floor(1000 + Math.random() * 9000)}`,
      imageUrl: mediaLibrary[0]?.url ?? "/images/hero-aquascape.jpg",
      isLiveAnimal: isLive,
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
    const availability: "In Stock" | "Low Stock" | "Out of Stock" =
      totalStock <= 0 ? "Out of Stock" : totalStock <= 4 ? "Low Stock" : "In Stock";
    setProductForm({
      editingId: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      availability,
      stock: totalStock,
      priceRupees: Math.round(p.variants[0].pricePaise / 100),
      mrpRupees: Math.round(p.variants[0].mrpPaise / 100),
      spec: p.shortDesc,
      longDesc: p.longDesc,
      gstRatePercent: p.gstRatePercent,
      sku: p.variants[0].sku,
      imageUrl: p.images[0] ?? "/images/hero-aquascape.jpg",
      isLiveAnimal: p.flags.isLiveAnimal,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      showToast("Please enter a product name");
      return;
    }

    const existing = productForm.editingId
      ? products.find((p) => p.id === productForm.editingId)
      : undefined;

    const resolvedStock =
      productForm.availability === "Out of Stock"
        ? 0
        : productForm.availability === "Low Stock"
        ? Math.min(Math.max(productForm.stock, 1), 4)
        : Math.max(productForm.stock, 5);

    const pricePaise = Math.max(100, Math.round(productForm.priceRupees * 100));
    const mrpPaise = Math.max(pricePaise, Math.round(productForm.mrpRupees * 100));
    const liveCategories = ["freshwater-fish", "marine-fish", "corals-invertebrates", "shrimp-snails"];
    const isLive = productForm.isLiveAnimal || liveCategories.includes(productForm.category);

    const productPayload: Product = existing
      ? {
          ...existing,
          name: productForm.name.trim(),
          shortDesc: productForm.spec.trim() || existing.shortDesc,
          longDesc: productForm.longDesc.trim() || existing.longDesc,
          gstRatePercent: productForm.gstRatePercent,
          brand: productForm.brand.trim() || existing.brand,
          category: productForm.category,
          flags: { ...existing.flags, isLiveAnimal: isLive },
          images: [productForm.imageUrl, ...existing.images.filter((img) => img !== productForm.imageUrl)],
          variants: existing.variants.map((v, idx) =>
            idx === 0
              ? {
                  ...v,
                  sku: productForm.sku.trim() || v.sku,
                  pricePaise,
                  mrpPaise,
                  stock: resolvedStock,
                }
              : v
          ),
        }
      : {
          id: nextClientId("prod"),
          slug: `${slugify(productForm.name)}-${nextShortSuffix()}`,
          name: productForm.name.trim(),
          shortDesc: productForm.spec.trim() || "Premium Sea Land Aquarium selection",
          longDesc:
            productForm.longDesc.trim() ||
            `${productForm.name.trim()} — curated by Sea Land Aquarium for thriving freshwater and reef setups.`,
          category: productForm.category,
          brand: productForm.brand.trim() || "Sea Land Store",
          taxClassHsn: isLive ? "030111" : "842121",
          gstRatePercent: productForm.gstRatePercent,
          status: "Active",
          flags: {
            isLiveAnimal: isLive,
            isPerishable: isLive,
            hasWarranty: !isLive,
            isFreshArrival: true,
          },
          images: [productForm.imageUrl],
          variants: [
            {
              id: nextClientId("var"),
              label: "Standard Unit",
              sku: productForm.sku.trim() || `SLA-${nextShortSuffix()}`,
              mrpPaise,
              pricePaise,
              stock: resolvedStock,
            },
          ],
          tags: [productForm.category, productForm.brand.toLowerCase()],
          rating: 4.9,
          reviewCount: 1,
          reviews: [],
        };

    upsertProduct(productPayload);
    addAudit(
      existing
        ? `Updated product "${productPayload.name}" (₹${productForm.priceRupees}, stock ${resolvedStock})`
        : `Created new product "${productPayload.name}" in ${productForm.category}`
    );
    showToast(existing ? `Saved changes to ${productPayload.name}` : `Added ${productPayload.name} to catalog`);
    setProductModalOpen(false);
  };

  const [bulkPriceOpen, setBulkPriceOpen] = useState(false);
  const [bulkPricePct, setBulkPricePct] = useState(5);
  const [bulkPriceTarget, setBulkPriceTarget] = useState<"filtered" | "all">("filtered");
  const handleDuplicateProduct = (p: Product) => {
    const copyId = nextClientId("prod");
    const copySuffix = nextShortSuffix();
    upsertProduct({
      ...p,
      id: copyId,
      slug: `${p.slug}-${copySuffix}`,
      name: `${p.name} (Copy)`,
      variants: p.variants.map((v) => ({
        ...v,
        id: nextClientId("var"),
        sku: `${v.sku}-CPY`,
      })),
    });
    addAudit(`Duplicated product "${p.name}" as "${p.name} (Copy)"`);
    showToast(`Duplicated "${p.name}"`);
  };

  const handleApplyBulkPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const factor = 1 + bulkPricePct / 100;
    const targets = bulkPriceTarget === "all" ? products : filteredProducts;
    targets.forEach((p) => {
      upsertProduct({
        ...p,
        variants: p.variants.map((v) => ({
          ...v,
          pricePaise: Math.max(100, Math.round((v.pricePaise * factor) / 100) * 100),
        })),
      });
    });
    addAudit(`Applied ${bulkPricePct > 0 ? `+${bulkPricePct}%` : `${bulkPricePct}%`} bulk price update to ${targets.length} products`);
    showToast(`Updated prices by ${bulkPricePct > 0 ? `+${bulkPricePct}%` : `${bulkPricePct}%`} for ${targets.length} products`);
    setBulkPriceOpen(false);
  };

  const handleDeleteProduct = (p: Product) => {
    deleteProduct(p.id);
    addAudit(`Removed product "${p.name}" (${p.variants[0]?.sku ?? p.id}) from catalog`);
    showToast(`Deleted "${p.name}"`);
  };

  const handleQuickStockDelta = (p: Product, delta: number) => {
    const v0 = p.variants[0];
    if (!v0) return;
    const nextStock = Math.max(0, v0.stock + delta);
    const updated: Product = {
      ...p,
      variants: p.variants.map((v, idx) => (idx === 0 ? { ...v, stock: nextStock } : v)),
    };
    upsertProduct(updated);
    addAudit(`Adjusted stock for "${p.name}" (${v0.sku}) by ${delta > 0 ? `+${delta}` : delta} -> ${nextStock}`);
    showToast(`${p.name}: stock ${nextStock}`);
  };

  const openImageModal = (target: ImageTargetState) => {
    setImageModalTarget(target);
    setPendingUploadName("");
    setPendingUploadUrl("");
    setPendingUploadCategoryHint(target.kind === "category" ? "Category Cover" : "Product Photo");
  };

  const handleFileUploadRead = (
    file: File | undefined,
    onLoaded: (dataUrl: string, fileName: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onLoaded(reader.result, file.name.replace(/\.[^.]+$/, ""));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyImageChoice = (imageUrl: string, labelName?: string) => {
    if (!imageModalTarget) return;

    if (
      imageUrl.startsWith("data:") ||
      !mediaLibrary.some((m) => m.url === imageUrl)
    ) {
      addMediaItem({
        name: labelName || pendingUploadName || `${imageModalTarget.title} Photo`,
        url: imageUrl,
        categoryHint: pendingUploadCategoryHint,
      });
    }

    if (imageModalTarget.kind === "product") {
      updateProductImage(imageModalTarget.id, imageUrl);
      addAudit(`Assigned new photo to product "${imageModalTarget.title}"`);
      showToast(`Updated image for ${imageModalTarget.title}`);
    } else if (imageModalTarget.kind === "category") {
      updateCategoryImage(imageModalTarget.id as CategorySlug, imageUrl);
      addAudit(`Updated cover image for category "${imageModalTarget.title}"`);
      showToast(`Updated cover image for ${imageModalTarget.title}`);
    } else {
      addAudit(`Uploaded photo "${labelName || pendingUploadName || "Store Photo"}" to Media Library`);
      showToast("Photo added to Media Library");
    }

    setImageModalTarget(null);
  };

  // Media Library CRUD handlers
  const filteredMedia = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    if (!q) return mediaLibrary;
    return mediaLibrary.filter(
      (m) => m.name.toLowerCase().includes(q) || (m.categoryHint ?? "").toLowerCase().includes(q)
    );
  }, [mediaLibrary, mediaSearch]);

  const openEditMediaModal = (m: MediaLibraryItem) => {
    setEditingMedia(m);
    setMediaEditName(m.name);
    setMediaEditHint(m.categoryHint ?? "");
    setMediaEditUrl(m.url);
  };

  const handleSaveMediaEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMedia || !mediaEditName.trim()) return;
    updateMediaItem(editingMedia.id, {
      name: mediaEditName.trim(),
      categoryHint: mediaEditHint.trim() || "Storefront",
      url: mediaEditUrl.trim() || editingMedia.url,
    });
    addAudit(`Updated media asset "${mediaEditName.trim()}"`);
    showToast(`Updated "${mediaEditName.trim()}"`);
    setEditingMedia(null);
  };

  const handleDeleteMedia = (m: MediaLibraryItem) => {
    deleteMediaItem(m.id);
    addAudit(`Deleted media asset "${m.name}"`);
    showToast(`Deleted "${m.name}"`);
  };

  // Category CRUD handlers
  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    return categories.filter((c) => {
      if (categoryGroupFilter !== "all" && c.group !== categoryGroupFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q)
      );
    });
  }, [categories, categorySearch, categoryGroupFilter]);

  const openAddCategoryModal = () => {
    setEditingCatSlug(null);
    setNewCategoryName("");
    setNewCategoryGroup("equipment");
    setNewCategoryDesc("");
    setNewCategoryImage(mediaLibrary[0]?.url ?? "/images/cat-tanks.svg");
    setCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: CategoryItem) => {
    setEditingCatSlug(cat.slug);
    setNewCategoryName(cat.name);
    setNewCategoryGroup(cat.group);
    setNewCategoryDesc(cat.description);
    setNewCategoryImage(cat.image);
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      showToast("Please enter a category name");
      return;
    }
    const slug = editingCatSlug ?? (slugify(newCategoryName) || nextClientId("cat"));
    const cat: CategoryItem = {
      slug,
      group: newCategoryGroup,
      name: newCategoryName.trim(),
      description:
        newCategoryDesc.trim() || `Curated ${newCategoryName.trim()} supplies and accessories.`,
      image: newCategoryImage,
      accentColor: "#2864F0",
    };
    upsertCategory(cat, editingCatSlug ?? undefined);
    addAudit(`${editingCatSlug ? "Updated" : "Created"} storefront category "${cat.name}"`);
    showToast(`Category "${cat.name}" ${editingCatSlug ? "updated" : "created"}`);
    setCategoryModalOpen(false);
    setEditingCatSlug(null);
  };

  const handleDeleteCategory = (cat: CategoryItem) => {
    deleteCategory(cat.slug);
    addAudit(`Deleted category "${cat.name}"`);
    showToast(`Deleted category "${cat.name}"`);
  };

  // Stock & Inventory CRUD handlers
  const handleRestockVariant = (productId: string, variantId: string, sku: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const updated: Product = {
      ...prod,
      variants: prod.variants.map((v) =>
        v.id === variantId ? { ...v, stock: v.stock + 10 } : v
      ),
    };
    upsertProduct(updated);
    setMovements((prev) => [
      {
        id: `sm-${Date.now()}`,
        date: new Date().toISOString().slice(0, 16).replace("T", " "),
        sku,
        type: "Purchase",
        qty: 10,
        by: "Admin",
        note: "Quick +10 warehouse restock",
      },
      ...prev,
    ]);
    addAudit(`Restocked +10 units for ${sku} (${prod.name})`);
    showToast(`Added +10 units to ${sku}`);
  };

  const openEditStockModal = (
    productId: string,
    variantId: string,
    sku: string,
    productName: string,
    currentStock: number
  ) => {
    setStockEditTarget({ productId, variantId, sku, productName, currentStock });
    setStockEditQty(currentStock);
    setStockEditNote("Warehouse stock count adjustment");
  };

  const handleSaveStockEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockEditTarget) return;
    const prod = products.find((p) => p.id === stockEditTarget.productId);
    if (!prod) return;
    const resolvedQty = Math.max(0, stockEditQty);
    const delta = resolvedQty - stockEditTarget.currentStock;
    upsertProduct({
      ...prod,
      variants: prod.variants.map((v) =>
        v.id === stockEditTarget.variantId ? { ...v, stock: resolvedQty } : v
      ),
    });
    if (delta !== 0) {
      setMovements((prev) => [
        {
          id: `sm-${Date.now()}`,
          date: new Date().toISOString().slice(0, 16).replace("T", " "),
          sku: stockEditTarget.sku,
          type: delta > 0 ? "Restock Adjustment" : "Manual Deduction",
          qty: delta,
          by: "Admin",
          note: stockEditNote.trim() || "Stock updated by Admin",
        },
        ...prev,
      ]);
    }
    addAudit(`Updated SKU ${stockEditTarget.sku} stock to ${resolvedQty}`);
    showToast(`Updated ${stockEditTarget.sku} stock to ${resolvedQty}`);
    setStockEditTarget(null);
  };

  const handleDeleteMovement = (id: string) => {
    setMovements((prev) => prev.filter((m) => m.id !== id));
    addAudit(`Removed stock movement entry ${id}`);
    showToast("Stock movement removed");
  };

  const handleSelectSkuForUpdate = (skuKey: string) => {
    setSelectedSkuKey(skuKey);
    const [pId, vId] = skuKey.split("::");
    const prod = products.find((p) => p.id === pId);
    const variant = prod?.variants.find((v) => v.id === vId);
    if (variant) {
      setQuickStockQty(variant.stock);
    }
  };

  const applyVariantStockUpdate = (
    productId: string,
    variantId: string,
    nextStock: number,
    noteText = "Warehouse stock count updated by Admin"
  ) => {
    const prod = products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    if (!prod || !variant) return;
    const resolvedQty = Math.max(0, Math.round(nextStock));
    const delta = resolvedQty - variant.stock;
    upsertProduct({
      ...prod,
      variants: prod.variants.map((v) =>
        v.id === variantId ? { ...v, stock: resolvedQty } : v
      ),
    });
    if (delta !== 0) {
      setMovements((prev) => [
        {
          id: `sm-${Date.now()}`,
          date: new Date().toISOString().slice(0, 16).replace("T", " "),
          sku: variant.sku,
          type: delta > 0 ? "Restock Adjustment" : "Manual Deduction",
          qty: delta,
          by: "Admin",
          note: noteText.trim() || "Stock updated by Admin",
        },
        ...prev,
      ]);
    }
    addAudit(`Updated SKU ${variant.sku} (${prod.name}) stock to ${resolvedQty}`);
    showToast(`Updated ${variant.sku} stock to ${resolvedQty}`);
  };

  const handleQuickSelectStockSave = (e: React.FormEvent) => {
    e.preventDefault();
    const [pId, vId] = selectedSkuKey.split("::");
    if (!pId || !vId) {
      showToast("Select a product SKU first");
      return;
    }
    applyVariantStockUpdate(pId, vId, quickStockQty, quickStockNote);
  };

  // Order CRUD handlers
  const openCreateOrderModal = () => {
    setEditingOrder(null);
    setOrderDraftName("Anirudh Sharma");
    setOrderDraftEmail("anirudh.sharma@example.in");
    setOrderDraftCity("Hyderabad");
    setOrderDraftState("Telangana");
    setOrderDraftPincode("500033");
    setOrderDraftLine1("Plot 42, Road No. 12, Banjara Hills");
    setOrderDraftPhone("+91 98490 55443");
    setOrderDraftPayment("UPI");
    setOrderDraftProductId(products[0]?.id ?? "");
    setOrderDraftQty(1);
    setOrderDraftStatus("Confirmed");
    setOrderDraftNote("");
    setOrderModalOpen(true);
  };

  const openEditOrderModal = (o: CustomerOrder) => {
    setEditingOrder(o);
    setOrderDraftStatus(o.status);
    setOrderDraftNote(o.orderNote ?? "");
    setOrderModalOpen(true);
  };

  const handleSaveOrderModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOrder) {
      updateOrderStatus(editingOrder.id, orderDraftStatus, orderDraftNote);
      addAudit(`Updated order #${editingOrder.id} -> ${orderDraftStatus}`);
      showToast(`Order #${editingOrder.id} updated`);
      setOrderModalOpen(false);
      return;
    }

    const prod = products.find((p) => p.id === orderDraftProductId) ?? products[0];
    const variant = prod?.variants[0];
    if (!prod || !variant) return;
    const qty = Math.max(1, orderDraftQty);
    const subtotalPaise = variant.pricePaise * qty;
    const gstPaise = Math.round((subtotalPaise * prod.gstRatePercent) / 100);
    const packingChargePaise = prod.flags.isLiveAnimal ? 8500 : 0;
    const orderId = `SLA-${nextRandomInt(1045, 8900)}`;
    const nowIso = new Date().toISOString();
    const shortTime = nowIso.slice(0, 16).replace("T", " ");

    const newOrder: CustomerOrder = {
      id: orderId,
      invoiceNumber: `SLA/2026-27/00${nextRandomInt(150, 800)}`,
      createdAt: nowIso,
      status: orderDraftStatus,
      hasLiveAnimal: prod.flags.isLiveAnimal,
      paymentMethod: orderDraftPayment,
      customerEmail: orderDraftEmail.trim() || "customer@sealand.in",
      address: {
        id: nextClientId("addr"),
        label: "Admin Entry",
        fullName: orderDraftName.trim() || "Walk-in Customer",
        phone: orderDraftPhone.trim() || "+91 98490 00000",
        line1: orderDraftLine1.trim() || "Storefront Delivery Address",
        city: orderDraftCity.trim() || "Hyderabad",
        state: orderDraftState.trim() || "Telangana",
        pincode: orderDraftPincode.trim() || "500033",
        isDefault: false,
      },
      orderNote: orderDraftNote.trim() || undefined,
      items: [
        {
          productId: prod.id,
          variantId: variant.id,
          name: prod.name,
          variantLabel: variant.label,
          sku: variant.sku,
          quantity: qty,
          unitPricePaise: variant.pricePaise,
          isLiveAnimal: prod.flags.isLiveAnimal,
          isMedicine: false,
          image: prod.images[0] ?? "/images/hero-aquascape.jpg",
        },
      ],
      subtotalPaise,
      discountPaise: 0,
      gstPaise,
      packingChargePaise,
      totalPaise: subtotalPaise + gstPaise + packingChargePaise,
      statusHistory: [{ status: orderDraftStatus, at: shortTime, by: "Admin Manual Order" }],
    };
    createAdminOrder(newOrder);
    addAudit(`Created manual order #${orderId} for ${newOrder.address.fullName}`);
    showToast(`Created order #${orderId}`);
    setOrderModalOpen(false);
  };

  const handleDeleteOrder = (orderId: string) => {
    deleteOrder(orderId);
    if (selectedOrderId === orderId) setSelectedOrderId(null);
    addAudit(`Deleted order #${orderId}`);
    showToast(`Deleted order #${orderId}`);
  };

  // Return Order Request CRUD handlers
  const openCreateReturnModal = () => {
    const firstEligibleOrder = orders.find((o) => !o.returnRequest) ?? orders[0];
    setReturnEditMode(false);
    setReturnTargetOrderId(firstEligibleOrder?.id ?? "");
    setReturnStatus("Requested");
    setReturnReason("");
    setReturnRefundRupees(Math.round((firstEligibleOrder?.totalPaise ?? 50000) / 100));
    setReturnPhotoName("return-package-photo.jpg");
    setReturnAdminNotes("");
    setReturnModalOpen(true);
  };

  const openEditReturnModal = (o: CustomerOrder) => {
    if (!o.returnRequest) return;
    setReturnEditMode(true);
    setReturnTargetOrderId(o.id);
    setReturnStatus(o.returnRequest.status);
    setReturnReason(o.returnRequest.reason);
    setReturnRefundRupees(Math.round((o.returnRequest.refundAmountPaise ?? o.totalPaise) / 100));
    setReturnPhotoName(o.returnRequest.photoName);
    setReturnAdminNotes(o.returnRequest.adminNotes ?? "");
    setReturnModalOpen(true);
  };

  const handleSaveReturnModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTargetOrderId) {
      showToast("Select an order first");
      return;
    }
    const existingOrder = orders.find((o) => o.id === returnTargetOrderId);
    const shortTime = new Date().toISOString().slice(0, 16).replace("T", " ");
    const req: ReturnRequest = {
      id: existingOrder?.returnRequest?.id ?? `RET-${nextRandomInt(205, 790)}`,
      submittedAt: existingOrder?.returnRequest?.submittedAt ?? shortTime,
      reason: returnReason.trim() || "Customer requested return inspection.",
      status: returnStatus,
      photoName: returnPhotoName.trim() || "return-package-photo.jpg",
      refundAmountPaise: Math.max(0, Math.round(returnRefundRupees * 100)),
      adminNotes: returnAdminNotes.trim() || undefined,
    };
    upsertReturnRequest(returnTargetOrderId, req);
    addAudit(`${returnEditMode ? "Updated" : "Logged"} return request ${req.id} for #${returnTargetOrderId}`);
    showToast(`${returnEditMode ? "Updated" : "Created"} return request ${req.id}`);
    setReturnModalOpen(false);
  };

  const handleDeleteReturn = (orderId: string, returnId: string) => {
    deleteReturnRequest(orderId);
    addAudit(`Deleted return request ${returnId} on order #${orderId}`);
    showToast(`Deleted return request ${returnId}`);
  };

  // Finance CRUD handlers
  const openFinModal = (
    kind: "invoice" | "payout" | "credit",
    editId: string | null = null
  ) => {
    setFinModalKind(kind);
    setFinEditId(editId);
    if (kind === "invoice") {
      const existing = editId ? gstInvoices.find((i) => i.id === editId) : undefined;
      setFinFieldA(existing?.customer ?? "Vikram Reddy • Telangana");
      setFinNumA(existing?.taxable ?? 5000);
      setFinNumB(existing?.gst ?? 900);
      setFinStatusField(existing?.status ?? "Pending Review");
    } else if (kind === "payout") {
      const existing = editId ? payouts.find((p) => p.id === editId) : undefined;
      setFinFieldA(existing?.date ?? new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }));
      setFinNumA(existing?.gross ?? 95000);
      setFinNumB(existing?.fee ?? 1900);
      setFinStatusField(existing?.status ?? "Pending Recon");
    } else {
      const existing = editId ? doaCreditNotes.find((c) => c.id === editId) : undefined;
      setFinFieldA(existing?.order ?? "ORD-8850 • DOA-108");
      setFinFieldB(existing?.reason ?? "Transit oxygen leak adjustment");
      setFinNumA(existing?.amount ?? 750);
      setFinStatusField(existing?.status ?? "Approved");
    }
  };

  const handleSaveFinRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (finModalKind === "invoice") {
      const id = finEditId ?? `INV-26-${1043 + gstInvoices.length}`;
      const row: GstInvoiceRow = {
        id,
        customer: finFieldA.trim() || "Walk-in Customer",
        taxable: Math.max(0, finNumA),
        gst: Math.max(0, finNumB),
        total: Math.max(0, finNumA) + Math.max(0, finNumB),
        status: (finStatusField as GstInvoiceRow["status"]) || "Pending Review",
      };
      setGstInvoices((prev) =>
        finEditId ? prev.map((x) => (x.id === finEditId ? row : x)) : [row, ...prev]
      );
      addAudit(`${finEditId ? "Updated" : "Created"} GST invoice ${id}`);
      showToast(`${finEditId ? "Updated" : "Added"} invoice ${id}`);
    } else if (finModalKind === "payout") {
      const id = finEditId ?? `SET-${9085 + payouts.length}`;
      const row: PayoutRow = {
        id,
        date: finFieldA.trim() || "08 Dec 2026",
        gross: Math.max(0, finNumA),
        fee: Math.max(0, finNumB),
        net: Math.max(0, finNumA - finNumB),
        status: (finStatusField as PayoutRow["status"]) || "Pending Recon",
      };
      setPayouts((prev) =>
        finEditId ? prev.map((x) => (x.id === finEditId ? row : x)) : [row, ...prev]
      );
      addAudit(`${finEditId ? "Updated" : "Added"} settlement payout ${id}`);
      showToast(`${finEditId ? "Updated" : "Added"} payout ${id}`);
    } else if (finModalKind === "credit") {
      const id = finEditId ?? `CN-2026-0${20 + doaCreditNotes.length}`;
      const row: CreditNoteRow = {
        id,
        order: finFieldA.trim() || "SLA-1042",
        reason: finFieldB.trim() || "Transit refund adjustment",
        amount: Math.max(0, finNumA),
        status: (finStatusField as CreditNoteRow["status"]) || "Approved",
      };
      setDoaCreditNotes((prev) =>
        finEditId ? prev.map((x) => (x.id === finEditId ? row : x)) : [row, ...prev]
      );
      addAudit(`${finEditId ? "Updated" : "Issued"} credit note ${id}`);
      showToast(`${finEditId ? "Updated" : "Issued"} credit note ${id}`);
    }
    setFinModalKind(null);
  };

  const handleDeleteFinRow = (kind: "invoice" | "payout" | "credit", id: string) => {
    if (kind === "invoice") setGstInvoices((prev) => prev.filter((x) => x.id !== id));
    if (kind === "payout") setPayouts((prev) => prev.filter((x) => x.id !== id));
    if (kind === "credit") setDoaCreditNotes((prev) => prev.filter((x) => x.id !== id));
    addAudit(`Deleted ${kind} record ${id}`);
    showToast(`Deleted ${id}`);
  };

  const allInventorySkus = useMemo(
    () =>
      products.flatMap((p) =>
        p.variants.map((v) => ({
          product: p,
          variant: v,
          catName: categories.find((c) => c.slug === p.category)?.name ?? p.category,
        }))
      ),
    [products, categories]
  );

  const handleVerifyInvoice = (invId: string) => {
    setGstInvoices((prev) =>
      prev.map((inv) => (inv.id === invId ? { ...inv, status: "Verified" } : inv))
    );
    addAudit(`Verified invoice ${invId} for GSTR-1 filing`);
    showToast(`${invId} verified for GSTR-1`);
  };

  const handleMarkGstrReady = () => {
    setGstInvoices((prev) => prev.map((inv) => ({ ...inv, status: "Verified" })));
    addAudit("Verified all December 2026 invoices for GSTR-1 filing");
    showToast("All December invoices verified for GSTR-1");
  };

  const handleReconcilePayout = (batchId: string) => {
    setPayouts((prev) =>
      prev.map((p) => (p.id === batchId ? { ...p, status: "Reconciled" } : p))
    );
    addAudit(`Reconciled Razorpay settlement batch ${batchId}`);
    showToast(`Settlement ${batchId} reconciled`);
  };

  const handleSettleCreditNote = (cnId: string) => {
    setDoaCreditNotes((prev) =>
      prev.map((c) => (c.id === cnId ? { ...c, status: "Settled" } : c))
    );
    addAudit(`Settled DOA credit note ${cnId}`);
    showToast(`Credit note ${cnId} settled`);
  };

  const pendingGstCount = gstInvoices.filter((i) => i.status === "Pending Review").length;
  const totalInventoryUnits = allInventorySkus.reduce((s, item) => s + item.variant.stock, 0);
  const returnOrders = orders.filter((o) => Boolean(o.returnRequest));
  const openReturnRequests = returnOrders.filter((o) => o.returnRequest?.status === "Requested").length;
  const doaOrders = orders.filter((o) => Boolean(o.doaClaim));
  const openDoaClaims = doaOrders.filter((o) => o.doaClaim?.status === "Under Review").length;
  const selectedOrderDetails = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );
  const ordersWaitingPacking = orders.filter(
    (o) => o.status === "Confirmed" || o.status === "In packing"
  ).length;
  const packedOrShippedCount = orders.filter((o) =>
    ["Packed", "Shipped", "Delivered"].includes(o.status)
  ).length;
  const todayRevenuePaise = orders.reduce((s, o) => s + o.totalPaise, 0);
  const activeCouponsCount = coupons.filter((c) => c.active).length;

  type SidebarSectionDef = {
    heading: string;
    items: {
      id: AdminMenu;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
    }[];
  };

  const sidebarSections: SidebarSectionDef[] = [
    {
      heading: "CATALOG & MEDIA",
      items: [
        { id: "products", label: "Products & Items", icon: Package, badge: products.length },
        { id: "categories", label: "Categories", icon: FolderKanban, badge: categories.length },
        { id: "species", label: "Species & Compatibility", icon: Fish },
        { id: "media", label: "Media Library", icon: Images, badge: mediaLibrary.length },
      ],
    },
    {
      heading: "STORE OPERATIONS",
      items: [
        { id: "quarantine", label: "Livestock & Quarantine", icon: HeartPulse },
        { id: "inventory", label: "Inventory Management", icon: Boxes, badge: lowStockVariants.length },
        { id: "orders", label: "Orders & Packing", icon: ClipboardCheck, badge: ordersWaitingPacking },
        { id: "delivery", label: "Delivery & Live Ops", icon: Truck },
        { id: "doa", label: "Claims & Returns", icon: RotateCcw, badge: openReturnRequests + openDoaClaims },
      ],
    },
    {
      heading: "FINANCE & ANALYTICS",
      items: [
        { id: "finance", label: "GST & Finance", icon: IndianRupee, badge: pendingGstCount },
        { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
      ],
    },
    {
      heading: "COUPONS & OFFERS",
      items: [
        { id: "coupons", label: "Coupon Management", icon: Tag, badge: activeCouponsCount },
      ],
    },
    {
      heading: "SYSTEM ADMINISTRATION",
      items: [
        { id: "cms", label: "Content & Bilingual CMS", icon: Globe2 },
        { id: "colors", label: "Colors UI", icon: Palette },
        { id: "settings", label: "Settings & Audit", icon: Settings },
      ],
    },
  ];

  const currentViewMeta = VIEW_TITLES[currentMenu];

  const renderNavButton = (item: SidebarSectionDef["items"][number]) => {
    const Icon = item.icon;
    const active = currentMenu === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          setActiveMenu(item.id);
          setSearchTerm("");
          setMobileNavOpen(false);
        }}
        className={`w-full min-h-[34px] py-1.5 flex items-center justify-between gap-2 px-2.5 rounded-[10px] text-[12.5px] font-medium transition-all cursor-pointer ${
          active
            ? "admin-nav-active text-white font-semibold"
            : "text-[#334155] hover:bg-[#EFF6FF] hover:text-[#2864F0] border border-transparent"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 text-left">
          <Icon
            className={`w-[16px] h-[16px] shrink-0 ${
              active ? "text-white" : "text-[#64748B]"
            }`}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {typeof item.badge === "number" && item.badge > 0 && (
          <span
            className={`text-[10.5px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums shrink-0 ${
              active
                ? "bg-white/20 text-white border border-white/30"
                : "bg-[#EFF6FF] text-[#2864F0]"
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full glossy-sidebar text-[#0F172A]">
      {/* Centered Top Logo */}
      <div className="px-3 py-2.5 flex flex-col items-center justify-center text-center gap-1 border-b border-[#E2E8F0] shrink-0 bg-white/90">
        <img
          src="/images/sea-land-logo.jpg"
          alt="Sea Land Aquariums"
          className="w-11 h-11 rounded-full object-cover border border-[#BFDBFE] bg-black shrink-0 shadow-[0_3px_10px_rgba(40,100,240,0.16)]"
        />
        <div className="min-w-0">
          <p className="font-bold text-[#0F172A] text-[13.5px] leading-tight truncate">
            Sea Land Admin
          </p>
          <p className="text-[11px] text-[#64748B] font-medium truncate">
            Operations &amp; Catalog
          </p>
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-[10px]">
        <div className="space-y-0.5">
          {renderNavButton({ id: "dashboard", label: "Dashboard", icon: LayoutDashboard })}
        </div>

        {sidebarSections.map((sec) => (
          <div key={sec.heading} className="space-y-[3px]">
            <p className="px-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B] mb-1 text-left">
              {sec.heading}
            </p>
            {sec.items.map(renderNavButton)}
          </div>
        ))}
      </div>

      {/* Bottom Profile Section */}
      <div className="mt-auto p-2.5 border-t border-[#E2E8F0] space-y-1.5 shrink-0 bg-white/95">
        <div className="flex items-center gap-2 px-1">
          <div className="w-7 h-7 rounded-full admin-nav-active text-white flex items-center justify-center text-[11px] font-bold shrink-0 shadow-xs">
            SA
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-[#0F172A] truncate">Store Admin</p>
            <p className="text-[11px] text-[#64748B] truncate">{storeConfig.supportEmail}</p>
          </div>
        </div>

        <Link
          href="/"
          className="glossy-btn-white flex items-center justify-center gap-1.5 w-full h-[34px] px-3 rounded-[9px] border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#2864F0]" />
          <span>View Live Store</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div
      style={{ "--admin-primary": accentColor } as React.CSSProperties}
      className="min-h-screen bg-transparent text-[#0F172A] flex flex-col lg:flex-row overflow-x-clip"
    >
      {/* Desktop Fixed 252px Glossy White Sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-[252px] lg:flex-col glossy-sidebar border-r border-[#E2E8F0] z-40">
        {renderSidebarNav()}
      </aside>

      {/* Tablet / Mobile Collapsible Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[2px]" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 w-[258px] glossy-sidebar border-r border-[#E2E8F0] h-full shadow-lg">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close admin menu"
              className="absolute top-3.5 right-3 z-20 w-8 h-8 rounded-full bg-white hover:bg-[#EFF6FF] border border-[#CBD5E1] text-[#0F172A] flex items-center justify-center cursor-pointer transition-colors shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[252px]">
        {/* Clean Sticky Glossy White Header (64px) — No Alerts ON / Upload Image / Add New Product buttons */}
        <header className="sticky top-0 z-30 glossy-header border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-[32px] h-[64px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-9 h-9 rounded-[9px] border border-[#CBD5E1] bg-white hover:bg-[#EFF6FF] flex items-center justify-center text-[#0F172A] cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] leading-none mb-0.5">
                <Link href="/" className="hover:text-[#2864F0] transition-colors">
                  Store
                </Link>
                <span>/</span>
                <span>Admin</span>
                <span>/</span>
                <span className="text-[#2864F0] font-semibold truncate">{currentViewMeta.title}</span>
              </div>
              <h1 className="text-[19px] sm:text-[24px] font-bold text-[#0F172A] leading-tight truncate">
                {currentViewMeta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveMenu("colors")}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#0F172A] text-[12px] font-semibold cursor-pointer transition-colors shadow-xs"
              title="Customize Admin UI Colors"
            >
              <span
                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <span className="hidden md:inline">Colors UI</span>
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#2864F0] text-[12px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#2864F0]" />
              {storeConfig.storeName} Console
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-[32px] lg:py-[28px] max-w-[1500px] w-full mx-auto space-y-[24px]">
          {/* Quick KPI Summary Strip for Catalog/Media/Categories views */}
          {(currentMenu === "products" || currentMenu === "media" || currentMenu === "categories") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#64748B]">Total Products</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {products.length}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
              </div>

              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#64748B]">In Stock</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {inStockCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#D1FAE5] text-[#15966B] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#15966B]" />
              </div>

              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#64748B]">Low / Out of Stock</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {lowOrOutCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#FEF3C7] text-[#E99A27] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E99A27]" />
              </div>

              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#64748B]">Media Library Photos</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {mediaLibrary.length}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#2864F0] flex items-center justify-center shrink-0">
                  <Images className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#3B82F6]" />
              </div>
            </div>
          )}

          {/* Operations KPI Summary Strip for Orders / DOA views */}
          {(currentMenu === "orders" || currentMenu === "doa") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#64748B] truncate">Total Orders</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {orders.length}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
              </div>

              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#64748B] truncate">Packed &amp; Dispatched</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {packedOrShippedCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#D1FAE5] text-[#15966B] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#15966B]" />
              </div>

              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#64748B] truncate">Awaiting Packing</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {ordersWaitingPacking}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#2864F0] flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#3B82F6]" />
              </div>

              <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#64748B] truncate">Return Requests</p>
                  <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                    {openReturnRequests}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#FEE2E2] text-[#E54848] flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E54848]" />
              </div>
            </div>
          )}

          {/* VIEW 1: PRODUCTS & IMAGE ASSIGNMENT TABLE */}
          {currentMenu === "products" && (
            <div className="space-y-[24px]">
              {/* Filter & Search + Products CRUD Toolbar */}
              <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-[14px] flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                  <div className="relative flex-1 min-w-[175px] xl:max-w-[240px]">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search name, SKU, spec..."
                      className="w-full h-[38px] rounded-[20px] border border-[#CBD5E1] bg-white pl-9 pr-3.5 text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2864F0] focus:outline-none"
                    />
                  </div>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                    aria-label="Filter products by category"
                  >
                    <option value="all">All Categories ({products.length})</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={availabilityFilter}
                    onChange={(e) => setAvailabilityFilter(e.target.value)}
                    className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                    aria-label="Filter products by availability"
                  >
                    <option value="all">All Availability</option>
                    <option value="in_stock">In Stock (&gt;4)</option>
                    <option value="low_stock">Low Stock (1-4)</option>
                    <option value="out_of_stock">Out of Stock (0)</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      openImageModal({
                        kind: "upload",
                        id: "media-library",
                        title: "Media Library",
                      })
                    }
                    className="inline-flex items-center gap-1.5 h-[36px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <UploadCloud className="w-4 h-4 text-[#2864F0]" />
                    <span>Upload Image</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        "sea-land-products.csv",
                        ["ID", "Name", "Category", "HSN", "Price (INR)", "Stock", "Image"],
                        filteredProducts.map((p) => [
                          p.id,
                          p.name,
                          p.category,
                          p.taxClassHsn,
                          p.variants[0].pricePaise / 100,
                          p.variants.reduce((s, v) => s + v.stock, 0),
                          p.images[0] ?? "",
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 h-[36px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 text-[#64748B]" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      addAudit("Imported catalogue CSV template verification (SKUs synced)");
                      showToast("CSV/XLSX catalog sync ready — all SKUs in paise validated");
                    }}
                    className="inline-flex items-center gap-1.5 h-[36px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <UploadCloud className="w-4 h-4 text-[#64748B]" />
                    <span>Import CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBulkPriceOpen(true)}
                    className="inline-flex items-center gap-1.5 h-[36px] px-3 rounded-[9px] glossy-btn-white border border-[#BFDBFE] bg-[#EFF6FF] text-[#2864F0] text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span>Bulk Price Update</span>
                  </button>

                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-primary text-white text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Product</span>
                  </button>
                </div>
              </div>

              {/* Enterprise Product Table */}
              <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
                  <h2 className="text-[16px] font-semibold text-[#0F172A]">
                    Products &amp; Image Assignment ({filteredProducts.length})
                  </h2>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] text-[#64748B]">
                      Full CRUD enabled: add, edit fields, swap imagery, quick-adjust stock, or delete
                    </span>
                    <span className="lg:hidden text-[11px] font-medium text-[#2864F0] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                      Scroll table →
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                      <tr className="h-[48px] text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] whitespace-nowrap">
                        <th className="px-4">Product &amp; Spec</th>
                        <th className="px-2.5">Category</th>
                        <th className="px-2.5">Price (₹)</th>
                        <th className="px-2.5">Stock &amp; Status</th>
                        <th className="px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-[13px] text-[#64748B]">
                            No products match your search or filter.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((p) => {
                          const cat = categories.find((c) => c.slug === p.category);
                          const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                          const avail = getAvailabilityMeta(totalStock);
                          return (
                            <tr key={p.id} className="h-[78px] bg-white hover:bg-[#F8FAFD] transition-colors">
                              <td className="px-4 py-3 max-w-[240px]">
                                <div className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openImageModal({
                                        kind: "product",
                                        id: p.id,
                                        title: p.name,
                                        currentImage: p.images[0],
                                      })
                                    }
                                    className="relative group w-[50px] h-[50px] rounded-[10px] overflow-hidden border border-[#E2E8F0] bg-[#F3F5F9] shrink-0 cursor-pointer"
                                    title="Click to change product image"
                                  >
                                    <img
                                      src={p.images[0]}
                                      alt={p.name}
                                      className="w-full h-full object-cover"
                                    />
                                    <span className="absolute inset-0 bg-[#2864F0]/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                      <Camera className="w-4 h-4" />
                                    </span>
                                  </button>
                                  <div className="min-w-0">
                                    <p
                                      className="text-[13.5px] font-semibold text-[#0F172A] leading-snug truncate"
                                      title={p.name}
                                    >
                                      {p.name}
                                    </p>
                                    <p className="text-[11.5px] text-[#64748B] truncate mt-0.5" title={p.shortDesc}>
                                      {p.shortDesc} •{" "}
                                      <span className="font-mono text-[#2864F0] font-medium">
                                        {p.variants[0]?.sku}
                                      </span>
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-2.5 py-3">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[11.5px] font-medium text-[#2864F0] whitespace-nowrap">
                                  {cat?.name ?? p.category}
                                </span>
                              </td>

                              <td className="px-2.5 py-3 text-[13.5px] font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                                {formatPaise(p.variants[0].pricePaise)}
                              </td>

                              <td className="px-2.5 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${avail.pillClass}`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full ${avail.dotClass}`} />
                                    <span>
                                      {avail.label} ({totalStock})
                                    </span>
                                  </span>
                                  <div className="inline-flex items-center rounded-[7px] border border-[#CBD5E1] bg-white overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={() => handleQuickStockDelta(p, -1)}
                                      className="w-6 h-6 text-[12px] font-bold text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2864F0] cursor-pointer"
                                      title="Decrease stock by 1"
                                    >
                                      -
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickStockDelta(p, 1)}
                                      className="w-6 h-6 text-[12px] font-bold text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2864F0] border-l border-[#CBD5E1] cursor-pointer"
                                      title="Increase stock by 1"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openImageModal({
                                        kind: "product",
                                        id: p.id,
                                        title: p.name,
                                        currentImage: p.images[0],
                                      })
                                    }
                                    className="inline-flex items-center gap-1 h-[32px] px-2.5 rounded-[8px] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#2864F0] text-[12px] font-semibold transition-colors cursor-pointer"
                                    title="Change image"
                                  >
                                    <ImagePlus className="w-3.5 h-3.5" />
                                    <span>Image</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => openEditProductModal(p)}
                                    className="inline-flex items-center gap-1 h-[32px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold transition-colors cursor-pointer"
                                    title="Edit product"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-[#2864F0]" />
                                    <span>Edit</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDuplicateProduct(p)}
                                    className="inline-flex items-center justify-center h-[32px] w-[32px] rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] hover:text-[#2864F0] text-[#475569] transition-colors cursor-pointer"
                                    title="Duplicate product"
                                    aria-label={`Duplicate ${p.name}`}
                                  >
                                    <Copy className="w-3.5 h-3.5" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProduct(p)}
                                    className="inline-flex items-center justify-center h-[32px] w-[32px] rounded-[8px] border border-[#E2E8F0] bg-white hover:border-[#FECACA] hover:bg-[#FEE2E2] text-[#E54848] transition-colors cursor-pointer"
                                    title="Delete product"
                                    aria-label={`Delete ${p.name}`}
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
              {bulkPriceOpen && (
                <div
                  className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
                  role="dialog"
                  aria-modal="true"
                >
                  <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-2xl w-full max-w-md overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
                      <div>
                        <h3 className="text-[15px] font-bold text-[#0F172A]">Bulk Price Update</h3>
                        <p className="text-[12px] text-[#64748B]">
                          Adjust SKU prices by percentage &amp; log directly to price audit history.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBulkPriceOpen(false)}
                        aria-label="Close bulk price modal"
                        className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white flex items-center justify-center text-[#475569] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <form onSubmit={handleApplyBulkPrice} className="p-5 space-y-4">
                      <div>
                        <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                          Target Products
                        </label>
                        <select
                          value={bulkPriceTarget}
                          onChange={(e) => setBulkPriceTarget(e.target.value as "filtered" | "all")}
                          className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] bg-white"
                        >
                          <option value="filtered">Filtered Products ({filteredProducts.length})</option>
                          <option value="all">Entire Catalog ({products.length})</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                          Percentage Adjustment (%)
                        </label>
                        <input
                          type="number"
                          min={-40}
                          max={100}
                          value={bulkPricePct}
                          onChange={(e) => setBulkPricePct(Number(e.target.value))}
                          className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 font-mono text-[13px]"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setBulkPriceOpen(false)}
                          className="h-[36px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[13px] font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                        >
                          Apply Price Update
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3B: SPECIES & COMPATIBILITY MATRIX */}
          {currentMenu === "species" && <SpeciesCompatibilityManager onAudit={addAudit} />}

          {/* VIEW 2: MEDIA LIBRARY (FULL CRUD) */}
          {currentMenu === "media" && (
            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#0F172A]">
                    Store Media Library ({filteredMedia.length} photos)
                  </h2>
                  <p className="text-[12px] text-[#64748B] mt-0.5">
                    Upload, rename, categorize, or remove media assets used across products and categories.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={mediaSearch}
                      onChange={(e) => setMediaSearch(e.target.value)}
                      placeholder="Filter media..."
                      className="h-[38px] rounded-[20px] border border-[#CBD5E1] bg-white pl-9 pr-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openImageModal({
                        kind: "upload",
                        id: "media-library",
                        title: "Media Library",
                      })
                    }
                    className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" /> Upload New Photo
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {filteredMedia.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-[13px] border border-[#E2E8F0] bg-white overflow-hidden flex flex-col hover:border-[#2864F0] transition-colors shadow-2xs"
                  >
                    <div className="aspect-square bg-[#F3F5F9] overflow-hidden relative">
                      <img
                        src={m.url}
                        alt={m.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="font-semibold text-[13px] text-[#0F172A] line-clamp-1">{m.name}</p>
                        <p className="text-[11px] font-medium text-[#2864F0] bg-[#EFF6FF] inline-block px-2 py-0.5 rounded-full mt-1">
                          {m.categoryHint}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof navigator !== "undefined" && navigator.clipboard && !m.url.startsWith("data:")) {
                              navigator.clipboard.writeText(m.url).catch(() => {});
                            }
                            showToast(`Copied "${m.name}" path`);
                          }}
                          className="flex-1 h-[32px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] cursor-pointer transition-colors"
                        >
                          Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditMediaModal(m)}
                          className="w-[32px] h-[32px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] flex items-center justify-center cursor-pointer"
                          title="Edit media details"
                          aria-label={`Edit ${m.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(m)}
                          className="w-[32px] h-[32px] rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                          title="Delete media asset"
                          aria-label={`Delete ${m.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 3: CATEGORY MANAGEMENT (FULL CRUD) */}
          {currentMenu === "categories" && (
            <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#0F172A]">
                    Storefront Categories ({filteredCategories.length})
                  </h2>
                  <p className="text-[12px] text-[#64748B] mt-0.5">
                    Create, edit, update cover imagery, or delete storefront departments.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Search categories..."
                      className="h-[38px] rounded-[20px] border border-[#CBD5E1] bg-white pl-9 pr-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                  </div>
                  <select
                    value={categoryGroupFilter}
                    onChange={(e) => setCategoryGroupFilter(e.target.value as "all" | CategoryGroup)}
                    className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Groups</option>
                    <option value="livestock">Livestock</option>
                    <option value="plant">Plant</option>
                    <option value="equipment">Equipment</option>
                    <option value="food">Food</option>
                    <option value="medicine">Medicine</option>
                    <option value="service">Service</option>
                  </select>
                  <button
                    type="button"
                    onClick={openAddCategoryModal}
                    className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Category
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCategories.map((c) => {
                  const count = products.filter((p) => p.category === c.slug).length;
                  return (
                    <div
                      key={c.slug}
                      className="rounded-[13px] border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-3 hover:border-[#2864F0] transition-colors shadow-2xs"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-[56px] h-[56px] rounded-[10px] overflow-hidden border border-[#E2E8F0] bg-[#F3F5F9] shrink-0">
                          <img
                            src={c.image}
                            alt={c.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-[14px] text-[#0F172A] truncate">{c.name}</p>
                            <span className="px-2 py-0.5 rounded-full bg-[#F3F5F9] text-[#475569] text-[11px] font-semibold capitalize shrink-0">
                              {c.group}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#64748B] line-clamp-2 mt-0.5">{c.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                        <span className="text-[12px] font-semibold text-[#2864F0] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                          {count} {count === 1 ? "item" : "items"}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              openImageModal({
                                kind: "category",
                                id: c.slug,
                                title: c.name,
                                currentImage: c.image,
                              })
                            }
                            className="inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[8px] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[12px] font-semibold text-[#2864F0] cursor-pointer"
                            title="Change cover image"
                          >
                            <Camera className="w-3.5 h-3.5" /> Photo
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditCategoryModal(c)}
                            className="inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] cursor-pointer"
                            title="Edit category"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#2864F0]" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(c)}
                            className="w-[30px] h-[30px] rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                            title="Delete category"
                            aria-label={`Delete ${c.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 4: DASHBOARD */}
          {currentMenu === "dashboard" && (
            <div className="space-y-[24px]">
              {/* Live New Order Alert Banner + Sound & Test Alert Controls */}
              <div className="glossy-card rounded-[13px] border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] to-white p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#2864F0] text-white flex items-center justify-center shrink-0">
                    <BellRing className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#2864F0]">
                      Live Order Stream • Just now
                    </p>
                    <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                      {liveAlertOrderText}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !orderSoundEnabled;
                      setOrderSoundEnabled(next);
                      showToast(next ? "New order chime enabled" : "New order chime muted");
                    }}
                    className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] cursor-pointer"
                  >
                    {orderSoundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 text-[#2864F0]" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-[#64748B]" />
                    )}
                    <span>Live Order Sound: {orderSoundEnabled ? "ON" : "MUTED"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const num = liveAlertSeq + 1;
                      setLiveAlertSeq(num);
                      setLiveAlertOrderText(
                        `New Order #SLA-2026-${num} arrived (₹1,680 • Halfmoon Betta + Plants) — awaiting packing.`
                      );
                      addAudit(`Triggered live order alert #SLA-2026-${num}`);
                      showToast(
                        `Live order alert triggered${orderSoundEnabled ? " with chime" : ""}`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-[9px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Test Live Alert</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                {[
                  { label: "Today's Revenue", val: formatPaise(todayRevenuePaise), sub: `${orders.length} total orders`, icon: IndianRupee, iconBg: "bg-[#EFF6FF] text-[#2864F0]", bar: "bg-[#2864F0]" },
                  { label: "Waiting for Packing", val: String(ordersWaitingPacking), sub: "Pick lists ready", icon: ClipboardCheck, iconBg: "bg-[#DBEAFE] text-[#2864F0]", bar: "bg-[#3B82F6]" },
                  { label: "Low-Stock SKUs", val: String(lowStockVariants.length), sub: "≤ 4 units left", icon: AlertTriangle, iconBg: "bg-[#FEF3C7] text-[#E99A27]", bar: "bg-[#E99A27]" },
                  { label: "Active Coupons / Returns", val: `${activeCouponsCount} / ${openReturnRequests}`, sub: `${activeCouponsCount} promos • ${openReturnRequests} return requests`, icon: Tag, iconBg: "bg-[#E0E7FF] text-[#2864F0]", bar: "bg-[#2864F0]" },
                ].map((c) => {
                  const Icon = c.icon;
                  return (
                    <div
                      key={c.label}
                      className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[#64748B] truncate">{c.label}</p>
                        <p className="text-[24px] xl:text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2 whitespace-nowrap">
                          {c.val}
                        </p>
                        <p className="text-[12px] text-[#64748B] mt-1.5 truncate">{c.sub}</p>
                      </div>
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${c.iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`absolute inset-x-0 bottom-0 h-[3px] ${c.bar}`} />
                    </div>
                  );
                })}
              </div>

              {/* Operational Health Pulse Row (Today's Livestock, DOA, Support & 30d Live Arrival) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Livestock Deaths Today", val: "1 fish", accent: "text-[#DC2626]" },
                  { label: "Open DOA Claims", val: `${openDoaClaims} claims`, accent: "text-[#D97706]" },
                  { label: "Open Support Tickets", val: "3 chats", accent: "text-[#2864F0]" },
                  { label: "30-Day Live Arrival", val: "99.2%", accent: "text-[#059669]" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="glossy-card rounded-[13px] border border-[#E2E8F0] px-4 py-3.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-[12.5px] font-medium text-[#64748B]">{stat.label}</span>
                    <span className={`font-mono text-[15px] font-bold tabular-nums ${stat.accent}`}>
                      {stat.val}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-3 h-full flex flex-col justify-between">
                  <h3 className="text-[16px] font-semibold text-[#0F172A]">Sales by Day (₹)</h3>
                  <div className="space-y-3 flex-1 flex flex-col justify-center">
                    {[
                      { day: "Mon", pct: 48, amt: "₹14,200" },
                      { day: "Tue", pct: 62, amt: "₹18,450" },
                      { day: "Wed", pct: 74, amt: "₹22,100" },
                      { day: "Thu", pct: 91, amt: "₹28,900" },
                    ].map((d) => (
                      <div key={d.day} className="space-y-1 text-[12px]">
                        <div className="flex justify-between font-semibold text-[#0F172A]">
                          <span>{d.day}</span>
                          <span className="tabular-nums">{d.amt}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#EEF2FF] overflow-hidden">
                          <div className="h-full bg-[#2864F0] rounded-full" style={{ width: `${d.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-3 h-full flex flex-col justify-between">
                  <h3 className="text-[16px] font-semibold text-[#0F172A]">Top Categories</h3>
                  <div className="space-y-3 text-[12px] flex-1 flex flex-col justify-center">
                    {[
                      { label: "Freshwater Fish", pct: 84 },
                      { label: "Filters & Pumps", pct: 68 },
                      { label: "Aquariums & Tanks", pct: 55 },
                      { label: "Aquatic Plants", pct: 49 },
                    ].map((cat) => (
                      <div key={cat.label} className="space-y-1">
                        <div className="flex justify-between gap-2 font-semibold text-[#0F172A]">
                          <span className="truncate">{cat.label}</span>
                          <span className="tabular-nums text-[#64748B] whitespace-nowrap shrink-0">{cat.pct}% share</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#EEF2FF] overflow-hidden">
                          <div className="h-full bg-[#3B82F6] rounded-full" style={{ width: `${cat.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-3 h-full flex flex-col justify-between">
                  <h3 className="text-[16px] font-semibold text-[#0F172A]">Top Species</h3>
                  <div className="space-y-2.5 text-[13px]">
                    {[
                      { name: "Neon Tetra", units: "184 sold" },
                      { name: "Halfmoon Betta", units: "67 sold" },
                      { name: "Red Cherry Shrimp", units: "145 sold" },
                      { name: "Ocellaris Clownfish", units: "29 sold" },
                    ].map((sp) => (
                      <div key={sp.name} className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[9px] bg-[#F8FAFD] border border-[#E2E8F0]">
                        <span className="font-semibold text-[#0F172A] truncate">{sp.name}</span>
                        <span className="text-[12px] font-semibold text-[#2864F0] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                          {sp.units}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 6: INVENTORY MANAGEMENT ONLY */}
          {currentMenu === "inventory" && (() => {
            const qInv = invSearch.trim().toLowerCase();
            const matchingInventorySkus = allInventorySkus.filter(({ product: p, variant: v, catName }) => {
              if (invCategoryFilter !== "all" && p.category !== invCategoryFilter) return false;
              if (stockFilter === "low" && (v.stock <= 0 || v.stock > 4)) return false;
              if (stockFilter === "out" && v.stock > 0) return false;
              if (stockFilter === "healthy" && v.stock <= 4) return false;
              if (!qInv) return true;
              return (
                p.name.toLowerCase().includes(qInv) ||
                v.sku.toLowerCase().includes(qInv) ||
                catName.toLowerCase().includes(qInv) ||
                p.brand.toLowerCase().includes(qInv)
              );
            });
            const activeSkuEntry =
              allInventorySkus.find((item) => `${item.product.id}::${item.variant.id}` === selectedSkuKey) ??
              matchingInventorySkus[0] ??
              allInventorySkus[0];

            return (
              <div className="space-y-[24px]">
                {/* Inventory KPI Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                  <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-medium text-[#64748B]">Listed Products</p>
                      <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                        {products.length}
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
                  </div>

                  <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-medium text-[#64748B]">Total Variant SKUs</p>
                      <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                        {allInventorySkus.length}
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#2864F0] flex items-center justify-center shrink-0">
                      <Boxes className="w-5 h-5" />
                    </div>
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#3B82F6]" />
                  </div>

                  <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-medium text-[#64748B]">Total Units On Hand</p>
                      <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                        {totalInventoryUnits}
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-full bg-[#D1FAE5] text-[#15966B] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#15966B]" />
                  </div>

                  <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-medium text-[#64748B]">Low / Out Stock SKUs</p>
                      <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                        {lowStockVariants.length}
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-full bg-[#FEE2E2] text-[#E54848] flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E54848]" />
                  </div>
                </div>

                {/* Inventory Sub-Tabs */}
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-2 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Inventory sections">
                  {[
                    { id: "stock" as const, label: "Stock Levels" },
                    { id: "suppliers" as const, label: "Suppliers (3)" },
                    { id: "pos" as const, label: "Purchase Orders" },
                    { id: "adjustments" as const, label: "Movements & Adjustments" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={invSubTab === tab.id}
                      onClick={() => setInvSubTab(tab.id)}
                      className={`h-[36px] px-3.5 rounded-[9px] text-[13px] font-semibold transition-colors cursor-pointer ${
                        invSubTab === tab.id
                          ? "glossy-btn-primary text-white shadow-xs"
                          : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2864F0]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {invSubTab !== "stock" && (
                  <SuppliersAndPosPanel
                    activeSubTab={invSubTab}
                    onAudit={addAudit}
                    onLogMovement={({ sku, type, qty, note }) => {
                      setMovements((prev) => [
                        {
                          id: nextClientId("sm"),
                          date: new Date().toISOString().slice(0, 16).replace("T", " "),
                          sku,
                          type,
                          qty,
                          by: "Admin / Ops",
                          note,
                        },
                        ...prev,
                      ]);
                    }}
                  />
                )}

                {invSubTab === "stock" && (
                <>
                {/* Search + Filter + Quick Select & Update Stock */}
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-4">
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 flex-1">
                      <div className="relative flex-1 min-w-[200px] xl:max-w-[300px]">
                        <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={invSearch}
                          onChange={(e) => setInvSearch(e.target.value)}
                          placeholder="Search all listed products or SKUs..."
                          className="w-full h-[38px] rounded-[20px] border border-[#CBD5E1] bg-white pl-9 pr-3.5 text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2864F0] focus:outline-none"
                        />
                      </div>

                      <select
                        value={invCategoryFilter}
                        onChange={(e) => setInvCategoryFilter(e.target.value)}
                        className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                        aria-label="Filter inventory by category"
                      >
                        <option value="all">All Categories</option>
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={stockFilter}
                        onChange={(e) => setStockFilter(e.target.value as "all" | "healthy" | "low" | "out")}
                        className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                        aria-label="Filter inventory by stock status"
                      >
                        <option value="all">All Stock Levels ({allInventorySkus.length})</option>
                        <option value="healthy">Healthy (&gt;4)</option>
                        <option value="low">Low Stock (1-4)</option>
                        <option value="out">Out of Stock (0)</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        exportCsv(
                          "inventory-stock-levels.csv",
                          ["SKU", "Product", "Variant", "Category", "On Hand", "Unit Price (INR)"],
                          matchingInventorySkus.map(({ product: p, variant: v, catName }) => [
                            v.sku,
                            p.name,
                            v.label,
                            catName,
                            v.stock,
                            v.pricePaise / 100,
                          ])
                        )
                      }
                      className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12.5px] font-semibold cursor-pointer transition-colors shrink-0"
                    >
                      <Download className="w-4 h-4 text-[#2864F0]" /> Export Stock CSV
                    </button>
                  </div>

                  {/* Select & Update Stock Form */}
                  <form
                    onSubmit={handleQuickSelectStockSave}
                    className="rounded-[12px] border border-[#DBEAFE] bg-[#EFF6FF]/60 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                  >
                    <div className="md:col-span-5">
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                        Select Product &amp; Variant to Update ({matchingInventorySkus.length} listed)
                      </label>
                      <select
                        value={
                          activeSkuEntry
                            ? `${activeSkuEntry.product.id}::${activeSkuEntry.variant.id}`
                            : selectedSkuKey
                        }
                        onChange={(e) => handleSelectSkuForUpdate(e.target.value)}
                        className="w-full py-[8px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                      >
                        {(matchingInventorySkus.length > 0 ? matchingInventorySkus : allInventorySkus).map(
                          ({ product: p, variant: v }) => (
                            <option key={`${p.id}::${v.id}`} value={`${p.id}::${v.id}`}>
                              {p.name} — {v.label} ({v.sku}) [Current: {v.stock}]
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                        New Stock Qty
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={quickStockQty}
                        onChange={(e) => setQuickStockQty(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono font-bold text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                        Update Note
                      </label>
                      <input
                        type="text"
                        value={quickStockNote}
                        onChange={(e) => setQuickStockNote(e.target.value)}
                        placeholder="Restock / audit count..."
                        className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12.5px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="submit"
                        className="w-full h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer transition-colors"
                      >
                        Update Stock
                      </button>
                    </div>
                  </form>
                </div>

                {/* All Listed Products Stock Table */}
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
                    <div>
                      <h2 className="text-[16px] font-semibold text-[#0F172A]">
                        All Listed Products Inventory ({matchingInventorySkus.length})
                      </h2>
                      <p className="text-[12px] text-[#64748B] mt-0.5">
                        Click &quot;Select &amp; Edit&quot; on any listed SKU or adjust stock counts directly.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[48px] text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] whitespace-nowrap">
                          <th className="pl-4 pr-2.5">Listed Product &amp; SKU</th>
                          <th className="px-2.5">Category</th>
                          <th className="px-2.5">Price</th>
                          <th className="px-2.5">On Hand</th>
                          <th className="px-2.5">Status</th>
                          <th className="pl-2.5 pr-4 text-right">Stock Controls</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {matchingInventorySkus.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-[13px] text-[#64748B]">
                              No listed products match your search or stock filter.
                            </td>
                          </tr>
                        ) : (
                          matchingInventorySkus.map(({ product: p, variant: v, catName }) => {
                            const skuKey = `${p.id}::${v.id}`;
                            const isSelected = selectedSkuKey === skuKey;
                            const avail = getAvailabilityMeta(v.stock);
                            return (
                              <tr
                                key={skuKey}
                                className={`h-[72px] transition-colors ${
                                  isSelected ? "bg-[#EFF6FF]/60" : "bg-white hover:bg-[#F8FAFD]"
                                }`}
                              >
                                <td className="pl-4 pr-2.5 py-3 max-w-[260px]">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={p.images[0]}
                                      alt={p.name}
                                      className="w-[46px] h-[46px] rounded-[10px] object-cover border border-[#E2E8F0] shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <p className="text-[13.5px] font-semibold text-[#0F172A] leading-snug truncate" title={p.name}>
                                        {p.name}
                                      </p>
                                      <p className="text-[11.5px] text-[#64748B] truncate">
                                        {v.label} • <span className="font-mono text-[#2864F0] font-medium">{v.sku}</span>
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-2.5 py-3">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[11.5px] font-medium text-[#2864F0] whitespace-nowrap">
                                    {catName}
                                  </span>
                                </td>
                                <td className="px-2.5 py-3 font-mono text-[13.5px] font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                                  {formatPaise(v.pricePaise)}
                                </td>
                                <td className="px-2.5 py-3 font-mono text-[14px] font-bold text-[#0F172A] tabular-nums">
                                  {v.stock}
                                </td>
                                <td className="px-2.5 py-3 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${avail.pillClass}`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full ${avail.dotClass}`} />
                                    <span>{avail.label}</span>
                                  </span>
                                </td>
                                <td className="pl-2.5 pr-4 py-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleSelectSkuForUpdate(skuKey)}
                                      className="h-[32px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[12px] font-semibold cursor-pointer transition-colors"
                                    >
                                      Select
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditStockModal(p.id, v.id, v.sku, p.name, v.stock)}
                                      className="h-[32px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer transition-colors"
                                    >
                                      Edit Qty
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRestockVariant(p.id, v.id, v.sku)}
                                      className="h-[32px] px-2.5 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer transition-colors"
                                    >
                                      +10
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
                </>
                )}

                {(invSubTab === "stock" || invSubTab === "adjustments") && (
                <>
                {/* Stock Movement Ledger */}
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
                    <h3 className="text-[16px] font-semibold text-[#0F172A]">
                      Stock Update Log ({movements.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        exportCsv(
                          "stock-movements.csv",
                          ["Date", "SKU", "Type", "Qty", "By", "Note"],
                          movements.map((m) => [m.date, m.sku, m.type, m.qty, m.by, m.note])
                        )
                      }
                      className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12.5px] font-semibold cursor-pointer transition-colors"
                    >
                      <Download className="w-4 h-4 text-[#2864F0]" /> Export Log CSV
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[46px] text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <th className="px-5">Time</th>
                          <th className="px-4">SKU</th>
                          <th className="px-4">Type</th>
                          <th className="px-4">Change</th>
                          <th className="px-4">Updated By</th>
                          <th className="px-4">Note</th>
                          <th className="px-5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {movements.map((m) => (
                          <tr key={m.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                            <td className="px-5 py-3 text-[12px] text-[#64748B] whitespace-nowrap">{m.date}</td>
                            <td className="px-4 py-3 font-mono text-[12.5px] font-semibold text-[#0F172A]">{m.sku}</td>
                            <td className="px-4 py-3 text-[12.5px] font-medium text-[#0F172A]">{m.type}</td>
                            <td className={`px-4 py-3 text-[13px] font-bold tabular-nums ${m.qty < 0 ? "text-[#E54848]" : "text-[#15966B]"}`}>
                              {m.qty > 0 ? `+${m.qty}` : m.qty}
                            </td>
                            <td className="px-4 py-3 text-[12.5px] font-medium text-[#0F172A]">{m.by}</td>
                            <td className="px-4 py-3 text-[12px] text-[#64748B]">{m.note}</td>
                            <td className="px-5 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteMovement(m.id)}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] cursor-pointer"
                                title="Delete movement record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                </>
                )}
              </div>
            );
          })()}

          {/* VIEW 7: ORDERS & OXYGEN PACKING STATION (FULL CRUD + A-TO-Z DETAILS) */}
          {currentMenu === "orders" && (
            <div className="space-y-[24px]">
              <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-[16px] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search order ID, customer, email, city..."
                      className="w-full h-[38px] rounded-[20px] border border-[#CBD5E1] bg-white pl-10 pr-4 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value as "all" | OrderStatus)}
                    className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-4 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Statuses</option>
                    {["Placed", "Confirmed", "In packing", "Packed", "Shipped", "Delivered", "Cancelled", "Returned"].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        "orders-full-report.csv",
                        ["Order ID", "Invoice", "Customer", "Email", "Phone", "Address", "City", "State", "PIN", "Payment", "Total (INR)", "Status"],
                        orders.map((o) => [
                          o.id,
                          o.invoiceNumber,
                          o.address.fullName,
                          o.customerEmail ?? "customer@sealand.in",
                          o.address.phone,
                          o.address.line1,
                          o.address.city,
                          o.address.state,
                          o.address.pincode,
                          o.paymentMethod,
                          o.totalPaise / 100,
                          o.status,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#2864F0]" /> Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast("Printed: LIVE FISH, THIS SIDE UP + Packing Slip")}
                    className="inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer transition-colors"
                  >
                    <Printer className="w-4 h-4 text-[#2864F0]" /> Print Label
                  </button>
                  <button
                    type="button"
                    onClick={openCreateOrderModal}
                    className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Create Order
                  </button>
                </div>
              </div>

              <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-white">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      Orders &amp; Oxygen Packing Queue ({orders.length})
                    </h2>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      Stock reserved at checkout • Reduced after payment • Invoice auto-created on Confirmed • Click a row or Open Station.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["all", "Confirmed", "In packing", "Packed", "Cancelled"] as const).map((pill) => (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => setOrderStatusFilter(pill)}
                        className={`h-[30px] px-3 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                          orderStatusFilter === pill
                            ? "glossy-btn-primary text-white"
                            : "bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A]"
                        }`}
                      >
                        {pill === "all" ? "All" : pill}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                      <tr className="h-[48px] text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] whitespace-nowrap">
                        <th className="pl-4 pr-2.5">Order ID</th>
                        <th className="px-2.5">Customer &amp; Contact</th>
                        <th className="px-2.5">Items</th>
                        <th className="px-2.5">Total (₹)</th>
                        <th className="px-2.5">Status</th>
                        <th className="pl-2.5 pr-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {orders
                        .filter((o) => {
                          if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) return false;
                          const q = orderSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            o.id.toLowerCase().includes(q) ||
                            o.address.fullName.toLowerCase().includes(q) ||
                            (o.customerEmail ?? "").toLowerCase().includes(q) ||
                            o.address.phone.toLowerCase().includes(q) ||
                            o.address.city.toLowerCase().includes(q)
                          );
                        })
                        .map((o) => {
                          const isWaitingPack = o.status === "Confirmed" || o.status === "In packing";
                          const isPackedOrDone = o.status === "Packed" || o.status === "Shipped" || o.status === "Delivered";
                          const statusPill = isWaitingPack
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : isPackedOrDone
                            ? "bg-[#EFF6FF] text-[#2864F0]"
                            : "bg-[#FEE2E2] text-[#E54848]";
                          const statusLabel = o.status === "Packed" ? "Oxygen Packed" : o.status;
                          return (
                            <tr
                              key={o.id}
                              onClick={() => setSelectedOrderId(o.id)}
                              className="bg-white hover:bg-[#EFF6FF]/60 transition-colors cursor-pointer"
                              title={`Click to view complete A-to-Z details for #${o.id}`}
                            >
                              <td className="pl-4 pr-2.5 py-3.5 font-mono text-[13px] font-bold text-[#2864F0] whitespace-nowrap">
                                #{o.id}
                              </td>
                              <td className="px-2.5 py-3.5">
                                <p className="text-[13px] font-semibold text-[#0F172A]">
                                  {o.address.fullName} • {o.address.city}
                                </p>
                                <p className="text-[11.5px] text-[#64748B]">
                                  {o.customerEmail ?? "customer@sealand.in"} • {o.address.phone}
                                </p>
                              </td>
                              <td className="px-2.5 py-3.5 text-[12px] text-[#64748B] max-w-[230px] truncate">
                                {o.items.map((it) => `${it.quantity}× ${it.name}`).join(", ")}
                              </td>
                              <td className="px-2.5 py-3.5 font-mono text-[13.5px] font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                                {formatPaise(o.totalPaise)}
                              </td>
                              <td className="px-2.5 py-3.5 whitespace-nowrap">
                                <span className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${statusPill}`}>
                                  {statusLabel}
                                </span>
                              </td>
                              <td
                                className="pl-2.5 pr-4 py-3.5 text-right whitespace-nowrap"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setStationOrderId(o.id);
                                      showToast(`Loaded #${o.id} in Packing Station`);
                                    }}
                                    className={`inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[8px] text-[12px] font-semibold cursor-pointer ${
                                      (stationOrderId || orders[0]?.id) === o.id
                                        ? "bg-[#EFF6FF] border border-[#93C5FD] text-[#2864F0]"
                                        : "glossy-btn-white border border-[#CBD5E1] text-[#0F172A]"
                                    }`}
                                    title="Load order into inline Packing Station"
                                  >
                                    <span>Open Station</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setStationOrderId(o.id);
                                      setSelectedOrderId(o.id);
                                    }}
                                    className="inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer"
                                    title="View complete order details"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-[#2864F0]" />
                                    <span>Details</span>
                                  </button>
                                  {isWaitingPack && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        markOrderPacked(o.id);
                                        addAudit(`Marked order #${o.id} as Oxygen Packed`);
                                      }}
                                      className="h-[30px] px-2.5 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer transition-colors"
                                    >
                                      Pack
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openEditOrderModal(o)}
                                    className="w-[30px] h-[30px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] flex items-center justify-center cursor-pointer"
                                    title="Edit order"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteOrder(o.id)}
                                    className="w-[30px] h-[30px] rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                                    title="Delete order"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              {orders.length > 0 && (
                <OrderPackingStation
                  activeOrder={orders.find((o) => o.id === stationOrderId) ?? orders[0]}
                  onAudit={addAudit}
                  onSelectOrderModal={(id) => setSelectedOrderId(id)}
                />
              )}
            </div>
          )}

          {/* VIEW 7B: CLAIMS & RETURNS — RETURN ORDER REQUESTS ONLY */}
          {currentMenu === "doa" && (() => {
            const qRet = returnSearch.trim().toLowerCase();
            const filteredReturnOrders = returnOrders.filter((o) => {
              const req = o.returnRequest!;
              if (returnStatusFilter !== "all" && req.status !== returnStatusFilter) return false;
              if (!qRet) return true;
              return (
                req.id.toLowerCase().includes(qRet) ||
                o.id.toLowerCase().includes(qRet) ||
                o.address.fullName.toLowerCase().includes(qRet) ||
                (o.customerEmail ?? "").toLowerCase().includes(qRet) ||
                req.reason.toLowerCase().includes(qRet) ||
                o.items.some((it) => it.name.toLowerCase().includes(qRet))
              );
            });

            return (
              <div className="space-y-[24px]">
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <div className="relative flex-1 min-w-[200px] max-w-sm">
                      <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={returnSearch}
                        onChange={(e) => setReturnSearch(e.target.value)}
                        placeholder="Search return ID, order ID, customer, item..."
                        className="w-full h-[38px] rounded-[20px] border border-[#CBD5E1] bg-white pl-10 pr-4 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <select
                      value={returnStatusFilter}
                      onChange={(e) => setReturnStatusFilter(e.target.value as "all" | ReturnRequest["status"])}
                      className="py-[8px] leading-[20px] rounded-[20px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Return Statuses ({returnOrders.length})</option>
                      <option value="Requested">Requested</option>
                      <option value="Approved">Approved</option>
                      <option value="Completed">Completed</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        exportCsv(
                          "return-order-requests.csv",
                          ["Return ID", "Order ID", "Customer", "Email", "Phone", "Reason", "Refund (INR)", "Status"],
                          filteredReturnOrders.map((o) => [
                            o.returnRequest?.id ?? "",
                            o.id,
                            o.address.fullName,
                            o.customerEmail ?? "",
                            o.address.phone,
                            o.returnRequest?.reason ?? "",
                            Math.round((o.returnRequest?.refundAmountPaise ?? o.totalPaise) / 100),
                            o.returnRequest?.status ?? "",
                          ])
                        )
                      }
                      className="inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#2864F0]" /> Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={openCreateReturnModal}
                      className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Log Return Request
                    </button>
                  </div>
                </div>

                {/* Category Return Policy Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { title: "Livestock DOA", rule: "Photo/video in 48h window • Supplier fault tag" },
                    { title: "Equipment", rule: "Warranty or return per policy" },
                    { title: "Food & Consumables", rule: "Sealed returns only" },
                    { title: "Medicines", rule: "Not returnable once opened" },
                  ].map((policy) => (
                    <div
                      key={policy.title}
                      className="glossy-card rounded-[11px] border border-[#E2E8F0] px-4 py-3 bg-[#F8FAFC]"
                    >
                      <span className="block text-[12.5px] font-bold text-[#0F172A]">{policy.title}</span>
                      <span className="text-[11.5px] text-[#64748B]">{policy.rule}</span>
                    </div>
                  ))}
                </div>

                {/* Live-Arrival DOA Claims Section */}
                {doaOrders.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-[16px] font-bold text-[#0F172A]">
                        Live-Arrival DOA Claims ({doaOrders.length})
                      </h2>
                      <span className="text-[12px] font-medium text-[#64748B]">
                        48-Hour Guarantee • Approve Store Credit, Replacement, or Refund
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {doaOrders.map((o) => {
                        const claim = o.doaClaim!;
                        const firstItem = o.items[0];
                        const isUnderReview = claim.status === "Under Review";
                        const isApproved = claim.status === "Approved";
                        return (
                          <article
                            key={`doa-${o.id}`}
                            className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col gap-4 justify-between"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={firstItem?.image ?? "/images/betta-fish.jpg"}
                                  alt={firstItem?.name ?? "DOA Livestock"}
                                  className="w-[54px] h-[54px] rounded-[10px] object-cover border border-[#E2E8F0] bg-[#F3F5F9] shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[11px] font-bold">
                                      DOA Claim
                                    </span>
                                    <span className="font-mono text-[12.5px] font-bold text-[#0F172A]">
                                      {claim.id}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedOrderId(o.id)}
                                      className="font-mono text-[12px] font-bold text-[#2864F0] hover:underline cursor-pointer"
                                    >
                                      Order #{o.id}
                                    </button>
                                    {claim.supplierFaultTagged && (
                                      <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#E54848] text-[10.5px] font-bold">
                                        Supplier Fault
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[12.5px] text-[#0F172A] font-semibold truncate mt-0.5">
                                    {o.address.fullName} ({o.address.city})
                                  </p>
                                  <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[#64748B] mt-0.5">
                                    <span>
                                      Media: {claim.mediaName} • {claim.submittedAt}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        toggleDoaSupplierFault(o.id);
                                        addAudit(
                                          `${claim.supplierFaultTagged ? "Cleared" : "Tagged"} Supplier Fault on ${claim.id}`
                                        );
                                        showToast(
                                          `${claim.id}: Supplier fault ${claim.supplierFaultTagged ? "cleared" : "tagged"}`
                                        );
                                      }}
                                      className="text-[#2864F0] font-semibold hover:underline cursor-pointer"
                                    >
                                      {claim.supplierFaultTagged ? "Clear Supplier Fault" : "Tag Supplier Fault"}
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <span className="font-mono font-bold text-[16px] text-[#0F172A] tabular-nums shrink-0">
                                {formatPaise(claim.claimAmountPaise ?? o.totalPaise)}
                              </span>
                            </div>

                            <div className="text-[12.5px] text-[#475569] space-y-1">
                              <p className="font-semibold text-[#0F172A]">
                                {firstItem?.name}
                              </p>
                              <p>{claim.notes}</p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                                  isApproved
                                    ? "bg-[#D1FAE5] text-[#065F46]"
                                    : claim.status === "Rejected"
                                    ? "bg-[#FEE2E2] text-[#E54848]"
                                    : "bg-[#FEF3C7] text-[#B45309]"
                                }`}
                              >
                                {isApproved ? `${claim.resolution} Approved` : claim.status}
                              </span>

                              {isUnderReview ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateDoaClaimStatus(
                                        o.id,
                                        "Rejected",
                                        claim.resolution,
                                        "Rejected per 48-hour DOA verification policy."
                                      );
                                      addAudit(`Rejected DOA claim ${claim.id} (Order #${o.id})`);
                                      showToast(`Rejected ${claim.id}`);
                                    }}
                                    className="h-[32px] px-2.5 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-[12px] font-semibold cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateDoaClaimStatus(o.id, "Approved", "Replacement", claim.notes);
                                      addAudit(`Dispatched replacement for ${claim.id} (Order #${o.id})`);
                                      showToast(`Replacement Approved for ${claim.id}`);
                                    }}
                                    className="h-[32px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer"
                                  >
                                    Replace
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateDoaClaimStatus(o.id, "Approved", "Store Credit", claim.notes);
                                      addAudit(`Issued Store Credit for ${claim.id} (Order #${o.id})`);
                                      showToast(`Store Credit Issued for ${claim.id}`);
                                    }}
                                    className="h-[32px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer"
                                  >
                                    Credit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      approveDoaClaim(o.id, Boolean(claim.supplierFaultTagged));
                                      addAudit(`Approved Refund + Credit Note for ${claim.id} (Order #${o.id})`);
                                      showToast(`Refund + Credit Note issued for ${claim.id}`);
                                    }}
                                    className="h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                                  >
                                    Refund
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span className="text-[12px] font-semibold text-[#059669]">
                                    Settled
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateDoaClaimStatus(o.id, "Under Review", claim.resolution, claim.notes);
                                      addAudit(`Re-opened DOA claim ${claim.id} for review`);
                                      showToast(`Re-opened ${claim.id} for review`);
                                    }}
                                    className="h-[28px] px-2.5 rounded-[7px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[11.5px] font-semibold cursor-pointer"
                                  >
                                    Re-open
                                  </button>
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredReturnOrders.length === 0 ? (
                  <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-10 text-center text-[13px] text-[#64748B]">
                    No return order requests match the selected filter. Click &quot;Log Return Request&quot; to record a new return order request.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredReturnOrders.map((o) => {
                      const req = o.returnRequest!;
                      const firstItem = o.items[0];
                      const refundPaise = req.refundAmountPaise ?? o.totalPaise;
                      const isApproved = req.status === "Approved";
                      const isCompleted = req.status === "Completed";
                      const isRejected = req.status === "Rejected";
                      return (
                        <article
                          key={o.id}
                          className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-col gap-4 justify-between"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={firstItem?.image ?? "/images/cat-tanks.svg"}
                                alt={firstItem?.name ?? "Return Item"}
                                className="w-[54px] h-[54px] rounded-[10px] object-cover border border-[#E2E8F0] bg-[#F3F5F9] shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="text-[14px] font-semibold text-[#0F172A]">
                                    {req.id}
                                  </h3>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedOrderId(o.id)}
                                    className="font-mono text-[12px] font-bold text-[#2864F0] hover:underline cursor-pointer"
                                    title="View complete order details"
                                  >
                                    Order #{o.id}
                                  </button>
                                </div>
                                <p className="text-[12px] text-[#0F172A] font-medium truncate">
                                  {o.address.fullName} • {o.address.city}
                                </p>
                                <p className="text-[11.5px] text-[#64748B] truncate">
                                  {o.customerEmail ?? "customer@sealand.in"} • {o.address.phone}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-mono font-bold text-[16px] text-[#0F172A] tabular-nums block">
                                {formatPaise(refundPaise)}
                              </span>
                              <span className="text-[11px] text-[#64748B]">{req.submittedAt}</span>
                            </div>
                          </div>

                          <div className="text-[13px] text-[#64748B] space-y-1.5">
                            <p className="font-semibold text-[#0F172A]">
                              {firstItem?.name}
                              {o.items.length > 1 ? ` +${o.items.length - 1} more` : ""}
                            </p>
                            <p className="text-[12.5px] text-[#334155]">
                              <span className="font-semibold">Return Reason:</span> {req.reason}
                            </p>
                            <p className="text-[12px] font-mono text-[#2864F0]">
                              Photo: {req.photoName}
                              {req.adminNotes ? ` • Note: ${req.adminNotes}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[12px] font-semibold ${
                                isCompleted
                                  ? "bg-[#D1FAE5] text-[#065F46]"
                                  : isApproved
                                  ? "bg-[#EFF6FF] text-[#2864F0]"
                                  : isRejected
                                  ? "bg-[#FEE2E2] text-[#E54848]"
                                  : "bg-[#FEF3C7] text-[#B45309]"
                              }`}
                            >
                              {req.status}
                            </span>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {req.status === "Requested" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateReturnRequestStatus(o.id, "Approved");
                                    addAudit(`Approved return request ${req.id} (Order #${o.id})`);
                                    showToast(`Approved ${req.id}`);
                                  }}
                                  className="h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer transition-colors"
                                >
                                  Approve Return
                                </button>
                              )}
                              {req.status === "Approved" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateReturnRequestStatus(o.id, "Completed");
                                    addAudit(`Completed return request ${req.id} (Order #${o.id})`);
                                    showToast(`Marked ${req.id} completed`);
                                  }}
                                  className="h-[32px] px-3 rounded-[8px] bg-[#15966B] hover:bg-[#107855] text-white text-[12px] font-semibold cursor-pointer transition-colors"
                                >
                                  Complete Return
                                </button>
                              )}
                              {!isRejected && !isCompleted && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateReturnRequestStatus(o.id, "Rejected");
                                    addAudit(`Rejected return request ${req.id}`);
                                    showToast(`Rejected ${req.id}`);
                                  }}
                                  className="h-[32px] px-2.5 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#64748B] text-[12px] font-semibold cursor-pointer"
                                >
                                  Reject
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedOrderId(o.id)}
                                className="w-[32px] h-[32px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] flex items-center justify-center cursor-pointer"
                                title="View full order details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditReturnModal(o)}
                                className="w-[32px] h-[32px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] flex items-center justify-center cursor-pointer"
                                title="Edit return request"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteReturn(o.id, req.id)}
                                className="w-[32px] h-[32px] rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                                title="Delete return request"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* VIEW 5B: LIVESTOCK & QUARANTINE */}
          {currentMenu === "quarantine" && <LivestockQuarantineManager onAudit={addAudit} />}

          {/* VIEW 7C: DELIVERY & LIVE-ARRIVAL OPERATIONS */}
          {currentMenu === "delivery" && <DeliveryOperationsManager onAudit={addAudit} />}

          {/* VIEW 8: GST & FINANCIAL LEDGER (FULL CRUD) */}
          {currentMenu === "finance" && (
            <div className="space-y-[24px]">
              {/* Financial KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#64748B] truncate">Gross Revenue</p>
                    <p className="text-[24px] xl:text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2 whitespace-nowrap">
                      ₹4,86,420
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
                </div>

                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#64748B] truncate">Net GST Payable</p>
                    <p className="text-[24px] xl:text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2 whitespace-nowrap">
                      ₹41,280
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#D1FAE5] text-[#15966B] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#15966B]" />
                </div>

                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#64748B] truncate">Razorpay Settled</p>
                    <p className="text-[24px] xl:text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2 whitespace-nowrap">
                      ₹4,32,190
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#2864F0] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#3B82F6]" />
                </div>

                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] h-full flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#64748B] truncate">DOA Credit Notes</p>
                    <p className="text-[24px] xl:text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2 whitespace-nowrap">
                      ₹3,450
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#FEF3C7] text-[#E99A27] flex items-center justify-center shrink-0">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E99A27]" />
                </div>
              </div>

              {/* Financial Sub-Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 glossy-card rounded-[13px] border border-[#E2E8F0] p-[16px]">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "gst", label: `GST & Tax Ledger (${gstInvoices.length})` },
                      { id: "payouts", label: `Payouts & Settlements (${payouts.length})` },
                      { id: "refunds", label: `DOA Refund Ledger (${doaCreditNotes.length})` },
                      { id: "expenses", label: "Expenses & P&L" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFinTab(t.id)}
                      className={`h-[38px] px-4 rounded-[9px] text-[13px] font-semibold transition-colors cursor-pointer ${
                        finTab === t.id
                          ? "glossy-btn-primary text-white"
                          : "glossy-btn-white border border-[#CBD5E1] text-[#0F172A]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {finTab === "gst" && (
                    <button
                      type="button"
                      onClick={handleMarkGstrReady}
                      className="inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[13px] font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Verify All
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        "gst-summary.csv",
                        ["HSN Code", "Category", "Tax Rate", "Taxable Value (INR)", "GST Collected (INR)"],
                        [
                          ["0301", "Live Fish & Plants", "0% Exempt", "192400", "0"],
                          ["2309", "Fish Food & Care", "12% GST", "84500", "10140"],
                          ["7013 / 8421", "Tanks & Filters", "18% GST", "173000", "31140"],
                        ]
                      )
                    }
                    className="inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#2864F0]" /> Export CSV
                  </button>
                  {finTab !== "expenses" && (
                    <button
                      type="button"
                      onClick={() =>
                        openFinModal(finTab === "gst" ? "invoice" : finTab === "payouts" ? "payout" : "credit")
                      }
                      className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {finTab === "gst"
                          ? "Add Invoice"
                          : finTab === "payouts"
                          ? "Add Payout"
                          : "Add Credit Note"}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* SUB-TAB 1: GST & TAX LEDGER */}
              {finTab === "gst" && (
                <div className="space-y-[24px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      HSN Tax Slab Summary
                    </h2>
                    <span className="text-[12px] font-mono text-[#64748B]">
                      December 2026 • GSTIN {storeConfig.gstin}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                    {[
                      {
                        hsn: "HSN 0301 • 0%",
                        badge: "Live Fish & Plants",
                        taxable: "₹1,92,400",
                        taxLabel: "CGST + SGST",
                        taxVal: "₹0",
                      },
                      {
                        hsn: "HSN 2309 • 12%",
                        badge: "Fish Food & Care",
                        taxable: "₹84,500",
                        taxLabel: "CGST + SGST (6%+6%)",
                        taxVal: "₹10,140",
                      },
                      {
                        hsn: "HSN 7013 / 8421 • 18%",
                        badge: "Tanks & Filters",
                        taxable: "₹1,73,000",
                        taxLabel: "CGST + SGST (9%+9%)",
                        taxVal: "₹31,140",
                      },
                    ].map((slab) => (
                      <article
                        key={slab.hsn}
                        className="glossy-card border border-[#E2E8F0] rounded-[13px] p-5 flex flex-col justify-between gap-3 h-full"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[12px] font-bold text-[#2864F0] whitespace-nowrap">{slab.hsn}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[12px] font-medium whitespace-nowrap shrink-0">
                            {slab.badge}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[12px] text-[#64748B]">Taxable Sales</span>
                          <span className="font-mono font-bold text-[18px] text-[#0F172A] tabular-nums">
                            {slab.taxable}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2 pt-2.5 border-t border-[#E2E8F0] text-[12px]">
                          <span className="text-[#64748B]">{slab.taxLabel}</span>
                          <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                            {slab.taxVal}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[54px] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <th className="px-5">Invoice ID</th>
                          <th className="px-4">Customer / State</th>
                          <th className="px-4">Taxable Value</th>
                          <th className="px-4">GST Amount</th>
                          <th className="px-4">Total</th>
                          <th className="px-4">Filing Status</th>
                          <th className="px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {gstInvoices.map((inv) => {
                          const isVerified = inv.status === "Verified";
                          return (
                            <tr key={inv.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                              <td className="px-5 py-4 font-mono text-[13px] font-bold text-[#0F172A]">{inv.id}</td>
                              <td className="px-4 py-4 text-[13px] font-medium text-[#0F172A]">{inv.customer}</td>
                              <td className="px-4 py-4 font-mono text-[13px] tabular-nums text-[#0F172A]">
                                ₹{inv.taxable.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-4 font-mono text-[13px] tabular-nums text-[#64748B]">
                                ₹{inv.gst.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-4 font-mono text-[14px] font-bold tabular-nums text-[#0F172A]">
                                ₹{inv.total.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${
                                    isVerified
                                      ? "bg-[#EFF6FF] text-[#2864F0]"
                                      : "bg-[#FEF3C7] text-[#B45309]"
                                  }`}
                                >
                                  {inv.status}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  {!isVerified && (
                                    <button
                                      type="button"
                                      onClick={() => handleVerifyInvoice(inv.id)}
                                      className="h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer transition-colors"
                                    >
                                      Verify
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openFinModal("invoice", inv.id)}
                                    className="w-[32px] h-[32px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] flex items-center justify-center cursor-pointer"
                                    title="Edit invoice"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFinRow("invoice", inv.id)}
                                    className="w-[32px] h-[32px] rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                                    title="Delete invoice"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: PAYOUTS & SETTLEMENTS */}
              {finTab === "payouts" && (
                <div className="space-y-5">
                  <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      Gateway Payouts &amp; Settlements
                    </h2>
                    <span className="text-[12px] text-[#64748B]">Razorpay • T+2 Settlement Cycle</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[54px] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <th className="px-5">Batch ID</th>
                          <th className="px-4">Date</th>
                          <th className="px-4">Gross Capture</th>
                          <th className="px-4">Gateway Fee</th>
                          <th className="px-4">Net Settled</th>
                          <th className="px-4">Status</th>
                          <th className="px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {payouts.map((p) => {
                          const isRecon = p.status === "Reconciled";
                          return (
                            <tr key={p.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                              <td className="px-5 py-4 font-mono text-[13px] font-bold text-[#0F172A]">{p.id}</td>
                              <td className="px-4 py-4 text-[13px] text-[#64748B]">{p.date}</td>
                              <td className="px-4 py-4 font-mono text-[13px] tabular-nums text-[#0F172A]">
                                ₹{p.gross.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-4 font-mono text-[13px] tabular-nums text-[#64748B]">
                                ₹{p.fee.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-4 font-mono text-[14px] font-bold tabular-nums text-[#15966B]">
                                ₹{p.net.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${
                                    isRecon
                                      ? "bg-[#EFF6FF] text-[#2864F0]"
                                      : "bg-[#FEF3C7] text-[#B45309]"
                                  }`}
                                >
                                  {p.status}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  {!isRecon && (
                                    <button
                                      type="button"
                                      onClick={() => handleReconcilePayout(p.id)}
                                      className="h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer transition-colors"
                                    >
                                      Reconcile
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openFinModal("payout", p.id)}
                                    className="w-[32px] h-[32px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] flex items-center justify-center cursor-pointer"
                                    title="Edit payout"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFinRow("payout", p.id)}
                                    className="w-[32px] h-[32px] rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                                    title="Delete payout"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
                  <PayoutsExtraPanels
                    codDeposited={codDeposited}
                    onMarkDeposited={() => {
                      setCodDeposited(true);
                      addAudit("Recorded COD cash remittance ₹2,450 for #SLA-2026-4812");
                      showToast("COD cash remittance ₹2,450 matched & deposited");
                    }}
                  />
                </div>
              )}

              {/* SUB-TAB 3: DOA REFUND LEDGER */}
              {finTab === "refunds" && (
                <div className="space-y-5">
                  <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      DOA Credit Notes &amp; Refunds
                    </h2>
                    <span className="text-[12px] text-[#64748B]">Livestock Guarantee Adjustments</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[54px] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <th className="px-5">Credit Note</th>
                          <th className="px-4">Order &amp; Claim</th>
                          <th className="px-4">Reason</th>
                          <th className="px-4">Refund Amount</th>
                          <th className="px-4">Status</th>
                          <th className="px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {doaCreditNotes.map((r) => {
                          const isSettled = r.status === "Settled";
                          return (
                            <tr key={r.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                              <td className="px-5 py-4 font-mono text-[13px] font-bold text-[#0F172A]">{r.id}</td>
                              <td className="px-4 py-4 font-mono text-[13px] text-[#0F172A]">
                                {r.order}
                              </td>
                              <td className="px-4 py-4 text-[13px] text-[#64748B]">{r.reason}</td>
                              <td className="px-4 py-4 font-mono text-[14px] font-bold tabular-nums text-[#E54848]">
                                ₹{r.amount.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${
                                    isSettled
                                      ? "bg-[#EFF6FF] text-[#2864F0]"
                                      : "bg-[#FEF3C7] text-[#B45309]"
                                  }`}
                                >
                                  {r.status}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  {!isSettled && (
                                    <button
                                      type="button"
                                      onClick={() => handleSettleCreditNote(r.id)}
                                      className="h-[32px] px-3 rounded-[8px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer transition-colors"
                                    >
                                      Mark Settled
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openFinModal("credit", r.id)}
                                    className="w-[32px] h-[32px] rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] flex items-center justify-center cursor-pointer"
                                    title="Edit credit note"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFinRow("credit", r.id)}
                                    className="w-[32px] h-[32px] rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                                    title="Delete credit note"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
                  <StoreCreditWalletPanel />
                </div>
              )}

              {finTab === "expenses" && <ExpensesPnlPanel onAudit={addAudit} />}
            </div>
          )}

          {/* VIEW 9: COUPON MANAGEMENT */}
          {currentMenu === "coupons" && <CouponManager onAudit={addAudit} />}

          {/* VIEW 9C: ANALYTICS & REPORTS */}
          {currentMenu === "analytics" && (
            <div className="space-y-[24px]">
              {/* Analytics KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#64748B]">Period Revenue</p>
                    <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                      {activePeriodStats.rev}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
                </div>

                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#64748B]">Store Conversion</p>
                    <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                      {activePeriodStats.conv}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#D1FAE5] text-[#15966B] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#15966B]" />
                </div>

                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#64748B]">Live Arrival Rate</p>
                    <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                      99.2%
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#2864F0] flex items-center justify-center shrink-0">
                    <Fish className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#3B82F6]" />
                </div>

                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#64748B]">Avg Order Value</p>
                    <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                      {activePeriodStats.aov}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#FEF3C7] text-[#E99A27] flex items-center justify-center shrink-0">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E99A27]" />
                </div>
              </div>

              {/* Analytics Sub-Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 glossy-card rounded-[13px] border border-[#E2E8F0] p-[16px]">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "sales", label: "Sales & Revenue" },
                      { id: "livestock", label: "Fulfillment & DOA Health" },
                      { id: "funnel", label: "Customer Funnel" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setAnaTab(t.id)}
                      className={`h-[38px] px-4 rounded-[9px] text-[13px] font-semibold transition-colors cursor-pointer ${
                        anaTab === t.id
                          ? "glossy-btn-primary text-white"
                          : "glossy-btn-white border border-[#CBD5E1] text-[#0F172A]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleScheduleDigest}
                    className="inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[13px] font-semibold cursor-pointer transition-colors"
                  >
                    Schedule Digest
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        `analytics-${anaPeriod}.csv`,
                        ["Category", "Revenue (INR)", "Share (%)"],
                        activePeriodStats.cats.map((c) => [c.name, c.amount, c.pct])
                      )
                    }
                    className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#2864F0]" /> Export Report CSV
                  </button>
                </div>
              </div>

              {/* SUB-TAB 1: SALES & REVENUE */}
              {anaTab === "sales" && (
                <div className="space-y-[24px]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">Revenue by Category</h2>
                    <div className="flex items-center gap-2">
                      {(
                        [
                          { id: "7d", label: "7 Days" },
                          { id: "30d", label: "30 Days" },
                          { id: "90d", label: "Quarter" },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setAnaPeriod(p.id)}
                          className={`h-[36px] px-3.5 rounded-[20px] text-[12px] font-semibold cursor-pointer transition-colors ${
                            anaPeriod === p.id
                              ? "bg-[#2864F0] text-white"
                              : "bg-white border border-[#CBD5E1] text-[#0F172A] hover:bg-[#EFF6FF]"
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-4">
                    {activePeriodStats.cats.map((c) => (
                      <div key={c.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[13px] font-semibold">
                          <span className="text-[#0F172A]">{c.name}</span>
                          <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                            ₹{c.amount.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#EEF2FF] overflow-hidden">
                          <div
                            className="h-full bg-[#2864F0] rounded-full"
                            style={{ width: `${c.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[54px] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <th className="px-5">Top Performing SKU</th>
                          <th className="px-4">Category</th>
                          <th className="px-4">Units Sold</th>
                          <th className="px-4">Gross Revenue</th>
                          <th className="px-5">Margin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {ANALYTICS_TOP_SKUS.map((sku) => (
                          <tr key={sku.name} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                            <td className="px-5 py-4 text-[13px] font-semibold text-[#0F172A]">{sku.name}</td>
                            <td className="px-4 py-4 text-[13px] text-[#64748B]">{sku.cat}</td>
                            <td className="px-4 py-4 font-mono text-[13px] tabular-nums text-[#0F172A]">{sku.units}</td>
                            <td className="px-4 py-4 font-mono text-[14px] font-bold tabular-nums text-[#0F172A]">
                              ₹{sku.rev.toLocaleString("en-IN")}
                            </td>
                            <td className="px-5 py-4 font-mono text-[13px] font-semibold tabular-nums text-[#15966B]">
                              {sku.margin}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: FULFILLMENT & DOA HEALTH */}
              {anaTab === "livestock" && (
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      Transit Live-Arrival &amp; DOA Telemetry
                    </h2>
                    <span className="text-[12px] text-[#64748B]">Courier &amp; Oxygen Box Reliability</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[54px] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <th className="px-5">Shipment Tier</th>
                          <th className="px-4">Orders Dispatched</th>
                          <th className="px-4">Live Arrival Rate</th>
                          <th className="px-4">Transit DOA Rate</th>
                          <th className="px-5">Health Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {[
                          { zone: "Freshwater Community Express", cleared: 184, survival: "99.4%", doa: "0.6%", grade: "Optimal" },
                          { zone: "Marine Reef Insulated Air", cleared: 92, survival: "98.9%", doa: "1.1%", grade: "Healthy" },
                          { zone: "Dwarf Shrimp & Snails Priority", cleared: 145, survival: "99.6%", doa: "0.4%", grade: "Optimal" },
                        ].map((row) => (
                          <tr key={row.zone} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                            <td className="px-5 py-4 text-[13px] font-semibold text-[#0F172A]">{row.zone}</td>
                            <td className="px-4 py-4 font-mono text-[13px] tabular-nums text-[#0F172A]">{row.cleared}</td>
                            <td className="px-4 py-4 font-mono text-[13px] font-semibold tabular-nums text-[#15966B]">
                              {row.survival}
                            </td>
                            <td className="px-4 py-4 font-mono text-[13px] tabular-nums text-[#0F172A]">{row.doa}</td>
                            <td className="px-5 py-4">
                              <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[12px] font-semibold whitespace-nowrap">
                                {row.grade}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: CUSTOMER CONVERSION FUNNEL */}
              {anaTab === "funnel" && (
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      Storefront Conversion Funnel
                    </h2>
                    <span className="text-[12px] text-[#64748B]">Last 30 Days • Desktop &amp; Mobile</span>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: "Storefront Sessions", val: "14,280 (100%)", pct: 100, color: "bg-[#0F172A]" },
                      { label: "Product Detail Views", val: "6,426 (45.0%)", pct: 45, color: "bg-[#2864F0]" },
                      { label: "Added to Cart", val: "1,490 (10.4%)", pct: 18, color: "bg-[#3B82F6]" },
                      { label: "Completed Orders", val: "488 (3.42%)", pct: 9, color: "bg-[#15966B]" },
                    ].map((step) => (
                      <div key={step.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[13px] font-semibold">
                          <span className="text-[#0F172A]">{step.label}</span>
                          <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                            {step.val}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#EEF2FF] overflow-hidden">
                          <div className={`h-full rounded-full ${step.color}`} style={{ width: `${step.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 9D: CONTENT & BILINGUAL CMS */}
          {currentMenu === "cms" && <ContentCmsManager onAudit={addAudit} />}

          {/* VIEW 10: COLORS UI THEME CUSTOMIZER */}
          {currentMenu === "colors" && (
            <div className="space-y-[24px]">
              {/* Active Theme Summary */}
              <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-[12px] border border-black/10 shadow-sm shrink-0 flex items-center justify-center text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Palette className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-[16px] font-semibold text-[#0F172A]">
                        Active Admin Accent Color
                      </h2>
                      <span className="font-mono text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2864F0] border border-[#BFDBFE]">
                        {ADMIN_COLOR_PRESETS.find((c) => c.hex === accentColor)?.name ?? "Custom"} ({accentColor})
                      </span>
                    </div>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      Selecting any color below updates all buttons, active navigation items, badges, focus rings, and glossy highlights live.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => applyAdminColor("#2864F0", "Royal Blue")}
                  className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#2864F0]" />
                  <span>Reset Default Blue</span>
                </button>
              </div>

              {/* All Preset Colors Grid */}
              <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-4">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#0F172A]">
                    Select From All Theme Colors ({ADMIN_COLOR_PRESETS.length})
                  </h3>
                  <p className="text-[12px] text-[#64748B] mt-0.5">
                    Click any swatch to switch the entire Admin UI color immediately.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {ADMIN_COLOR_PRESETS.map((preset) => {
                    const isSelected = accentColor.toUpperCase() === preset.hex.toUpperCase();
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => applyAdminColor(preset.hex, preset.name)}
                        className={`group flex items-center gap-3 p-3 rounded-[12px] border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#2864F0] bg-[#EFF6FF] shadow-xs"
                            : "border-[#E2E8F0] bg-white hover:border-[#2864F0] hover:bg-[#F8FAFD]"
                        }`}
                      >
                        <span
                          className="w-9 h-9 rounded-[9px] shrink-0 border border-black/10 flex items-center justify-center text-white shadow-xs"
                          style={{ backgroundColor: preset.hex }}
                        >
                          {isSelected && <Check className="w-4 h-4 stroke-[2.5]" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#0F172A] truncate">
                            {preset.name}
                          </span>
                          <span className="block text-[11px] font-mono text-[#64748B]">
                            {preset.hex}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Any-Color Wheel Picker + Live UI Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyAdminColor(hexDraft ?? accentColor);
                  }}
                  className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-4"
                >
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#0F172A]">
                      Custom Color Picker (Any Color)
                    </h3>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      Pick any custom shade from the spectrum or enter a 6-digit Hex code.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2.5 p-2 rounded-[10px] border border-[#CBD5E1] bg-white cursor-pointer">
                      <input
                        type="color"
                        value={/^#[0-9A-Fa-f]{6}$/.test(hexDraft ?? accentColor) ? (hexDraft ?? accentColor) : accentColor}
                        onChange={(e) => applyAdminColor(e.target.value)}
                        aria-label="Pick custom admin color"
                        className="w-10 h-10 rounded-[7px] border-0 p-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-[12.5px] font-semibold text-[#0F172A] pr-2">
                        Color Wheel
                      </span>
                    </label>

                    <div className="flex-1 min-w-[150px]">
                      <input
                        type="text"
                        value={hexDraft ?? accentColor}
                        onChange={(e) => setHexDraft(e.target.value.toUpperCase())}
                        placeholder="#2864F0"
                        maxLength={7}
                        className="w-full h-[44px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-mono uppercase text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="h-[44px] px-5 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer transition-colors"
                    >
                      Apply Hex
                    </button>
                  </div>
                </form>

                {/* Live Interactive UI Preview */}
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-4">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#0F172A]">
                      Live UI Preview
                    </h3>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      All admin controls below reflect your selected color in real time.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      className="h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                    >
                      Primary Action
                    </button>
                    <button
                      type="button"
                      className="h-[36px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[13px] font-semibold cursor-pointer"
                    >
                      Secondary Button
                    </button>
                    <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2864F0] text-[12px] font-semibold">
                      Accent Badge
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[12px] font-semibold text-[#0F172A]">
                      <span>Active Progress Bar</span>
                      <span className="font-mono text-[#2864F0]">78%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#EFF6FF] overflow-hidden">
                      <div className="h-full bg-[#2864F0] rounded-full w-[78%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 11: STORE SETTINGS & AUDIT (FULL CRUD) */}
          {currentMenu === "settings" && (
            <div className="space-y-[24px]">
              {/* Settings KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#64748B]">Active Feature Switches</p>
                    <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                      {Object.values(featureSwitches).filter(Boolean).length} / {customSwitchMeta.length}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                    <Settings className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
                </div>

                <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] min-h-[100px] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-[#64748B]">Audit Events</p>
                    <p className="text-[27px] font-bold text-[#0F172A] tabular-nums leading-none mt-2">
                      {auditLog.length}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#2864F0] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#3B82F6]" />
                </div>
              </div>

              {/* Settings Sub-Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 glossy-card rounded-[13px] border border-[#E2E8F0] p-[16px]">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "switches", label: `Feature Switches (${customSwitchMeta.length})` },
                      { id: "config", label: "Store Profile & GSTIN" },
                      { id: "audit", label: `Activity Audit Log (${auditLog.length})` },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSettingsTab(t.id)}
                      className={`h-[38px] px-4 rounded-[9px] text-[13px] font-semibold transition-colors cursor-pointer ${
                        settingsTab === t.id
                          ? "glossy-btn-primary text-white"
                          : "glossy-btn-white border border-[#CBD5E1] text-[#0F172A]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUB-TAB 1: FEATURE SWITCHES (FULL CRUD) */}
              {settingsTab === "switches" && (
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-5">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      Storefront Feature Switches
                    </h2>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      Toggle, create, or delete modular storefront flags.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newSwitchLabel.trim()) return;
                      const key = `custom_${slugify(newSwitchLabel)}_${Date.now().toString().slice(-3)}`;
                      setCustomSwitchMeta((prev) => [
                        ...prev,
                        {
                          key,
                          label: newSwitchLabel.trim(),
                          desc: newSwitchDesc.trim() || "Custom storefront feature toggle",
                        },
                      ]);
                      setFeatureSwitches((prev) => ({ ...prev, [key]: true }));
                      addAudit(`Created feature switch "${newSwitchLabel.trim()}"`);
                      showToast(`Added switch "${newSwitchLabel.trim()}"`);
                      setNewSwitchLabel("");
                      setNewSwitchDesc("");
                    }}
                    className="grid sm:grid-cols-3 gap-3 p-4 rounded-[12px] bg-[#F8FAFD] border border-[#E2E8F0]"
                  >
                    <input
                      type="text"
                      value={newSwitchLabel}
                      onChange={(e) => setNewSwitchLabel(e.target.value)}
                      placeholder="New switch title..."
                      className="h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newSwitchDesc}
                      onChange={(e) => setNewSwitchDesc(e.target.value)}
                      placeholder="Short description..."
                      className="h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                    >
                      + Add Feature Switch
                    </button>
                  </form>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {customSwitchMeta.map(({ key, label, desc }) => {
                      const val = Boolean(featureSwitches[key]);
                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-3 p-4 rounded-[12px] bg-[#F8FAFD] hover:bg-white border border-[#E2E8F0] transition-colors"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-[#0F172A]">{label}</p>
                            <p className="text-[12px] text-[#64748B] mt-0.5">{desc}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={val}
                              onClick={() => {
                                setFeatureSwitches((prev) => ({ ...prev, [key]: !val }));
                                addAudit(`Toggled ${label} -> ${!val ? "Enabled" : "Disabled"}`);
                              }}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                val ? "bg-[#2864F0]" : "bg-[#CBD5E1]"
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                                  val ? "translate-x-6" : "translate-x-1"
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCustomSwitchMeta((prev) => prev.filter((item) => item.key !== key));
                                addAudit(`Removed feature switch "${label}"`);
                                showToast(`Removed switch "${label}"`);
                              }}
                              className="w-7 h-7 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FEE2E2] text-[#E54848] flex items-center justify-center cursor-pointer"
                              title="Delete feature switch"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: STORE PROFILE & GSTIN */}
              {settingsTab === "config" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addAudit(`Updated store configuration (${storeConfig.storeName})`);
                    showToast("Store settings saved");
                  }}
                  className="glossy-card rounded-[13px] border border-[#E2E8F0] p-6 space-y-4"
                >
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">Store Profile &amp; Tax Settings</h2>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      Update store identity, support contact, and GST registration details.
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Store Name</label>
                      <input
                        type="text"
                        value={storeConfig.storeName}
                        onChange={(e) => setStoreConfig((s) => ({ ...s, storeName: e.target.value }))}
                        className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Admin Email</label>
                      <input
                        type="email"
                        value={storeConfig.supportEmail}
                        onChange={(e) => setStoreConfig((s) => ({ ...s, supportEmail: e.target.value }))}
                        className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Support Phone</label>
                      <input
                        type="text"
                        value={storeConfig.supportPhone}
                        onChange={(e) => setStoreConfig((s) => ({ ...s, supportPhone: e.target.value }))}
                        className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">GSTIN</label>
                      <input
                        type="text"
                        value={storeConfig.gstin}
                        onChange={(e) => setStoreConfig((s) => ({ ...s, gstin: e.target.value.toUpperCase() }))}
                        className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Invoice Series</label>
                      <input
                        type="text"
                        value={storeConfig.invoiceSeries}
                        onChange={(e) => setStoreConfig((s) => ({ ...s, invoiceSeries: e.target.value.toUpperCase() }))}
                        className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Razorpay Key ID</label>
                      <input
                        type="text"
                        value={storeConfig.razorpayKeyId}
                        onChange={(e) => setStoreConfig((s) => ({ ...s, razorpayKeyId: e.target.value }))}
                        className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                    >
                      Save Store Settings
                    </button>
                  </div>
                </form>
              )}

              {/* SUB-TAB 3: ACTIVITY AUDIT LOG (FULL CRUD) */}
              {settingsTab === "audit" && (
                <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-white">
                    <div>
                      <h2 className="text-[16px] font-semibold text-[#0F172A]">
                        Activity Audit Log ({auditLog.length})
                      </h2>
                      <p className="text-[12px] text-[#64748B] mt-0.5">Admin Event Stream &amp; Manual Notes</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="search"
                        value={auditSearch}
                        onChange={(e) => setAuditSearch(e.target.value)}
                        placeholder="Filter by staff or action..."
                        aria-label="Filter audit log entries"
                        className="h-[36px] rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!auditNoteInput.trim()) return;
                          addAudit(auditNoteInput.trim());
                          setAuditNoteInput("");
                          showToast("Added audit note");
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={auditNoteInput}
                          onChange={(e) => setAuditNoteInput(e.target.value)}
                          placeholder="Log admin note..."
                          className="h-[36px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="h-[36px] px-3 rounded-[9px] glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
                        >
                          Add Note
                        </button>
                      </form>
                      <button
                        type="button"
                        onClick={() =>
                          exportCsv(
                            "admin-audit-log.csv",
                            ["Timestamp", "Actor", "Action"],
                            auditLog.map((e) => [e.at, e.actor, e.action])
                          )
                        }
                        className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-[#2864F0]" /> Export CSV
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <tr className="h-[54px] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <th className="px-5">Timestamp</th>
                          <th className="px-4">Actor</th>
                          <th className="px-4">Action</th>
                          <th className="px-4">Event ID</th>
                          <th className="px-5 text-right">Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {auditLog
                          .filter((entry) => {
                            const q = auditSearch.trim().toLowerCase();
                            if (!q) return true;
                            return (
                              entry.actor.toLowerCase().includes(q) ||
                              entry.action.toLowerCase().includes(q) ||
                              entry.id.toLowerCase().includes(q)
                            );
                          })
                          .map((entry) => (
                          <tr key={entry.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                            <td className="px-5 py-3.5 font-mono text-[12px] text-[#64748B] tabular-nums whitespace-nowrap">
                              {entry.at}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-[13px] text-[#0F172A] whitespace-nowrap">
                              {entry.actor}
                            </td>
                            <td className="px-4 py-3.5 text-[13px] text-[#0F172A]">{entry.action}</td>
                            <td className="px-4 py-3.5 font-mono text-[12px] text-[#64748B]">{entry.id}</td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => setAuditLog((prev) => prev.filter((x) => x.id !== entry.id))}
                                className="w-8 h-8 rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] inline-flex items-center justify-center cursor-pointer"
                                title="Delete audit entry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* MODAL 1: ADD / EDIT PRODUCT MODAL (FULL CRUD) */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-xl rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  {productForm.editingId ? "Edit Product Details" : "Add New Product"}
                </h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Configure full product metadata, GST rate, pricing, stock, and storefront media.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close product modal"
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Ultra-Clear Rimless 45L"
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Brand / Farm
                  </label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) => setProductForm((f) => ({ ...f, brand: e.target.value }))}
                    placeholder="Sea Land Farm"
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value as CategorySlug }))}
                    className="w-full py-[10px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Availability</label>
                  <select
                    value={productForm.availability}
                    onChange={(e) => {
                      const val = e.target.value as ProductFormState["availability"];
                      setProductForm((f) => ({
                        ...f,
                        availability: val,
                        stock: val === "Out of Stock" ? 0 : val === "Low Stock" ? 3 : Math.max(f.stock, 12),
                      }));
                    }}
                    className="w-full py-[10px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Price (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={productForm.priceRupees}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, priceRupees: Number(e.target.value) || 0 }))
                    }
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">MRP (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={productForm.mrpRupees}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, mrpRupees: Number(e.target.value) || 0 }))
                    }
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.stock}
                    onChange={(e) => {
                      const s = Math.max(0, Number(e.target.value) || 0);
                      setProductForm((f) => ({
                        ...f,
                        stock: s,
                        availability: s === 0 ? "Out of Stock" : s <= 4 ? "Low Stock" : "In Stock",
                      }));
                    }}
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">GST (%)</label>
                  <select
                    value={productForm.gstRatePercent}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, gstRatePercent: Number(e.target.value) }))
                    }
                    className="w-full py-[10px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    <option value={0}>0% (Live)</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Short Spec (Shown under title)
                  </label>
                  <input
                    type="text"
                    value={productForm.spec}
                    onChange={(e) => setProductForm((f) => ({ ...f, spec: e.target.value }))}
                    placeholder="e.g. 28L • Freshwater"
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">SKU Code</label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="SLA-FISH-101"
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                  Full Description
                </label>
                <textarea
                  rows={2}
                  value={productForm.longDesc}
                  onChange={(e) => setProductForm((f) => ({ ...f, longDesc: e.target.value }))}
                  placeholder="Detailed product overview shown on product page..."
                  className="w-full rounded-[9px] border border-[#CBD5E1] bg-white p-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-[12px] font-semibold text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.isLiveAnimal}
                  onChange={(e) => setProductForm((f) => ({ ...f, isLiveAnimal: e.target.checked }))}
                  className="accent-[#2864F0]"
                />
                <span>Live Animal / Oxygen Packing Required</span>
              </label>

              <div className="rounded-[13px] border border-[#E2E8F0] bg-[#F8FAFD] p-4 space-y-3">
                <label className="block text-[12px] font-semibold text-[#0F172A]">
                  Product Image (Choose from Media Library or Upload)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-[54px] h-[54px] rounded-[10px] border border-[#E2E8F0] bg-white overflow-hidden shrink-0">
                    <img
                      src={productForm.imageUrl}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <select
                      value={productForm.imageUrl}
                      onChange={(e) => setProductForm((f) => ({ ...f, imageUrl: e.target.value }))}
                      className="w-full py-[8px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                    >
                      {mediaLibrary.map((m) => (
                        <option key={m.id} value={m.url}>
                          {m.name} ({m.categoryHint})
                        </option>
                      ))}
                    </select>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileUploadRead(e.target.files?.[0], (dataUrl, name) => {
                          addMediaItem({
                            name: name || "Uploaded Product Photo",
                            url: dataUrl,
                            categoryHint: "Custom Upload",
                          });
                          setProductForm((f) => ({ ...f, imageUrl: dataUrl }));
                          showToast("Uploaded image attached to form");
                        })
                      }
                      className="block w-full text-[12px] text-[#64748B] file:mr-3 file:h-[34px] file:px-3.5 file:rounded-[9px] file:border file:border-[#CBD5E1] file:bg-white file:text-[12px] file:font-semibold file:text-[#0F172A] hover:file:bg-[#EFF6FF] file:cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="h-[38px] px-4 rounded-[9px] border border-[#CBD5E1] bg-white hover:bg-[#F3F5F9] text-[13px] font-semibold text-[#0F172A] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  {productForm.editingId ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CHANGE / UPLOAD IMAGE MODAL */}
      {imageModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-xl rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  {imageModalTarget.kind === "upload"
                    ? "Upload Photo to Media Library"
                    : `Change Image — ${imageModalTarget.title}`}
                </h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Upload a photo from your device or choose an existing store asset below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImageModalTarget(null)}
                aria-label="Close image modal"
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              {/* Upload Zone */}
              <div className="rounded-[13px] border border-dashed border-[#CBD5E1] bg-[#F8FAFD] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#0F172A]">Upload Image File</p>
                      <p className="text-[12px] text-[#64748B]">JPG, PNG, SVG, or WebP from your computer</p>
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileUploadRead(e.target.files?.[0], (dataUrl, fileName) => {
                        setPendingUploadUrl(dataUrl);
                        if (!pendingUploadName) setPendingUploadName(fileName);
                      })
                    }
                    className="text-[12px] text-[#64748B] max-w-[230px] file:mr-3 file:h-[34px] file:px-3.5 file:rounded-[9px] file:border file:border-[#CBD5E1] file:bg-white file:text-[12px] file:font-semibold file:text-[#0F172A] hover:file:bg-[#EFF6FF] file:cursor-pointer"
                  />
                </div>

                {pendingUploadUrl && (
                  <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#E2E8F0]">
                    <img
                      src={pendingUploadUrl}
                      alt="Upload preview"
                      className="w-[54px] h-[54px] rounded-[10px] object-cover border border-[#E2E8F0] bg-white"
                    />
                    <input
                      type="text"
                      value={pendingUploadName}
                      onChange={(e) => setPendingUploadName(e.target.value)}
                      placeholder="Photo title (e.g. Red Discus Close-up)"
                      className="flex-1 min-w-[160px] h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyImageChoice(pendingUploadUrl, pendingUploadName)}
                      className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer transition-colors"
                    >
                      {imageModalTarget.kind === "upload" ? "Save to Library" : "Use Uploaded Photo"}
                    </button>
                  </div>
                )}
              </div>

              {/* Media Library Grid Picker */}
              {imageModalTarget.kind !== "upload" && (
                <div className="space-y-2.5">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Or Pick from Store Media Library ({mediaLibrary.length})
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-64 overflow-y-auto pr-1">
                    {mediaLibrary.map((m) => {
                      const isCurrent = imageModalTarget.currentImage === m.url;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleApplyImageChoice(m.url, m.name)}
                          className={`group text-left rounded-[12px] border overflow-hidden transition-colors cursor-pointer ${
                            isCurrent
                              ? "border-[#2864F0] ring-2 ring-[#2864F0]"
                              : "border-[#E2E8F0] hover:border-[#2864F0]"
                          }`}
                        >
                          <div className="aspect-square bg-[#F3F5F9] relative overflow-hidden">
                            <img
                              src={m.url}
                              alt={m.name}
                              className="w-full h-full object-cover"
                            />
                            {isCurrent && (
                              <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2864F0] text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <p className="p-2 text-[11px] font-medium text-[#0F172A] leading-tight line-clamp-2 min-h-[38px] bg-white">
                            {m.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD / EDIT CATEGORY MODAL (FULL CRUD) */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-md rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  {editingCatSlug ? "Edit Category" : "Add New Category"}
                </h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  {editingCatSlug ? "Update category metadata and imagery." : "Create a storefront department."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                aria-label="Close category modal"
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Nano Hardscape Stones"
                    className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Group</label>
                  <select
                    value={newCategoryGroup}
                    onChange={(e) => setNewCategoryGroup(e.target.value as CategoryGroup)}
                    className="w-full py-[10px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    <option value="livestock">Livestock</option>
                    <option value="plant">Plant</option>
                    <option value="equipment">Equipment</option>
                    <option value="food">Food</option>
                    <option value="medicine">Medicine</option>
                    <option value="service">Service</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  placeholder="Dragon stone, Seiryu stone & driftwood layouts"
                  className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                  Cover Image
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={newCategoryImage}
                    alt="Category cover"
                    className="w-[54px] h-[54px] rounded-[10px] object-cover border border-[#E2E8F0]"
                  />
                  <select
                    value={newCategoryImage}
                    onChange={(e) => setNewCategoryImage(e.target.value)}
                    className="flex-1 py-[10px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    {mediaLibrary.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  {editingCatSlug ? "Save Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: EDIT MEDIA ASSET MODAL */}
      {editingMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-md rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">Edit Media Asset</h2>
              <button
                type="button"
                onClick={() => setEditingMedia(null)}
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMediaEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Title *</label>
                <input
                  type="text"
                  required
                  value={mediaEditName}
                  onChange={(e) => setMediaEditName(e.target.value)}
                  className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Category Tag</label>
                <input
                  type="text"
                  value={mediaEditHint}
                  onChange={(e) => setMediaEditHint(e.target.value)}
                  className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Asset Path / URL</label>
                <input
                  type="text"
                  value={mediaEditUrl}
                  onChange={(e) => setMediaEditUrl(e.target.value)}
                  className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[12px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2.5 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setEditingMedia(null)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: EDIT STOCK LEVEL MODAL */}
      {stockEditTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-md rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">Edit Stock Level</h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">{stockEditTarget.productName} ({stockEditTarget.sku})</p>
              </div>
              <button
                type="button"
                onClick={() => setStockEditTarget(null)}
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveStockEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">On-Hand Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={stockEditQty}
                  onChange={(e) => setStockEditQty(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Adjustment Note</label>
                <input
                  type="text"
                  value={stockEditNote}
                  onChange={(e) => setStockEditNote(e.target.value)}
                  className="w-full h-[42px] rounded-[9px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2.5 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setStockEditTarget(null)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 8: CREATE / EDIT ORDER MODAL */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-lg rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white shrink-0">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                {editingOrder ? `Edit Order #${editingOrder.id}` : "Create Manual Order"}
              </h2>
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveOrderModal} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {!editingOrder && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Customer Name *</label>
                      <input
                        type="text"
                        required
                        value={orderDraftName}
                        onChange={(e) => setOrderDraftName(e.target.value)}
                        className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={orderDraftEmail}
                        onChange={(e) => setOrderDraftEmail(e.target.value)}
                        className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Phone *</label>
                      <input
                        type="text"
                        value={orderDraftPhone}
                        onChange={(e) => setOrderDraftPhone(e.target.value)}
                        className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Payment Method</label>
                      <select
                        value={orderDraftPayment}
                        onChange={(e) => setOrderDraftPayment(e.target.value as PaymentMethod)}
                        className="w-full py-[9px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Card (Razorpay)">Card (Razorpay)</option>
                        <option value="Net Banking">Net Banking</option>
                        <option value="Wallet">Wallet</option>
                        <option value="Cash on Delivery">Cash on Delivery</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Street Address</label>
                    <input
                      type="text"
                      value={orderDraftLine1}
                      onChange={(e) => setOrderDraftLine1(e.target.value)}
                      className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">City *</label>
                      <input
                        type="text"
                        required
                        value={orderDraftCity}
                        onChange={(e) => setOrderDraftCity(e.target.value)}
                        className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">State</label>
                      <input
                        type="text"
                        value={orderDraftState}
                        onChange={(e) => setOrderDraftState(e.target.value)}
                        className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">PIN Code</label>
                      <input
                        type="text"
                        value={orderDraftPincode}
                        onChange={(e) => setOrderDraftPincode(e.target.value)}
                        className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Product</label>
                      <select
                        value={orderDraftProductId}
                        onChange={(e) => setOrderDraftProductId(e.target.value)}
                        className="w-full py-[9px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-2.5 text-[12px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Qty</label>
                      <input
                        type="number"
                        min={1}
                        value={orderDraftQty}
                        onChange={(e) => setOrderDraftQty(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Order Status</label>
                <select
                  value={orderDraftStatus}
                  onChange={(e) => setOrderDraftStatus(e.target.value as OrderStatus)}
                  className="w-full py-[9px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                >
                  {["Placed", "Confirmed", "In packing", "Packed", "Shipped", "Delivered", "Cancelled", "Returned"].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Dispatch Note</label>
                <input
                  type="text"
                  value={orderDraftNote}
                  onChange={(e) => setOrderDraftNote(e.target.value)}
                  placeholder="Optional packing instructions..."
                  className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              </div>

              <div className="px-6 py-4 flex justify-end gap-2.5 border-t border-[#E2E8F0] bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => setOrderModalOpen(false)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  {editingOrder ? "Update Order" : "Create Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 8B: COMPLETE ORDER DETAILS (A TO Z) */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-3xl rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-white shrink-0">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-[17px] font-bold text-[#0F172A]">
                    Order #{selectedOrderDetails.id}
                  </h2>
                  <span className="font-mono text-[12px] text-[#64748B] bg-[#F3F5F9] px-2.5 py-0.5 rounded-full">
                    {selectedOrderDetails.invoiceNumber}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[12px] font-semibold">
                    {selectedOrderDetails.status}
                  </span>
                </div>
                <p className="text-[12px] text-[#64748B] mt-0.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#2864F0]" />
                  Placed: {new Date(selectedOrderDetails.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  {" • "}
                  {selectedOrderDetails.hasLiveAnimal ? "Live Aquatic Packing Required" : "Standard Dry Goods Dispatch"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close complete order details"
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1 bg-[#F8FAFD]">
              {/* Customer & Complete Shipping Details */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-4 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Customer &amp; Contact Information
                  </p>
                  <p className="text-[15px] font-bold text-[#0F172A]">
                    {selectedOrderDetails.address.fullName}
                  </p>
                  <div className="space-y-1.5 text-[12.5px] text-[#334155]">
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#2864F0] shrink-0" />
                      <span>{selectedOrderDetails.customerEmail ?? "customer@sealand.in"}</span>
                    </p>
                    <p className="flex items-center gap-2 font-mono">
                      <Phone className="w-3.5 h-3.5 text-[#2864F0] shrink-0" />
                      <span>{selectedOrderDetails.address.phone}</span>
                    </p>
                    <div className="flex items-start gap-2 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#2864F0] shrink-0 mt-0.5" />
                      <div>
                        <span className="inline-block px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#2864F0] text-[10.5px] font-semibold uppercase mr-1.5">
                          {selectedOrderDetails.address.label}
                        </span>
                        <span>
                          {selectedOrderDetails.address.line1}
                          {selectedOrderDetails.address.line2 ? `, ${selectedOrderDetails.address.line2}` : ""},{" "}
                          {selectedOrderDetails.address.city}, {selectedOrderDetails.address.state} -{" "}
                          <span className="font-mono font-semibold">{selectedOrderDetails.address.pincode}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-4 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Payment, Dispatch &amp; Order Status
                  </p>
                  <div className="space-y-1.5 text-[12.5px] text-[#334155]">
                    <p className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <CreditCard className="w-3.5 h-3.5 text-[#2864F0]" /> Payment Method
                      </span>
                      <span className="font-semibold text-[#0F172A]">{selectedOrderDetails.paymentMethod}</span>
                    </p>
                    <p className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <Tag className="w-3.5 h-3.5 text-[#2864F0]" /> Coupon Applied
                      </span>
                      <span className="font-mono font-semibold text-[#0F172A]">
                        {selectedOrderDetails.appliedCouponCode ?? "None"}
                      </span>
                    </p>
                    <p className="flex items-start justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#64748B] shrink-0">
                        <FileText className="w-3.5 h-3.5 text-[#2864F0]" /> Order Note
                      </span>
                      <span className="text-right text-[#0F172A]">
                        {selectedOrderDetails.orderNote || "No special delivery instructions"}
                      </span>
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#E2E8F0]">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                      Update Order Status
                    </label>
                    <select
                      value={selectedOrderDetails.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as OrderStatus;
                        updateOrderStatus(selectedOrderDetails.id, nextStatus);
                        addAudit(`Updated order #${selectedOrderDetails.id} -> ${nextStatus}`);
                        showToast(`Order #${selectedOrderDetails.id} -> ${nextStatus}`);
                      }}
                      className="w-full py-[8px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-semibold text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                    >
                      {["Placed", "Confirmed", "In packing", "Packed", "Shipped", "Delivered", "Cancelled", "Returned"].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                  <p className="text-[13px] font-semibold text-[#0F172A]">
                    Ordered Line Items ({selectedOrderDetails.items.length})
                  </p>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    <tr className="h-[40px] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                      <th className="px-4">Product &amp; SKU</th>
                      <th className="px-3">Qty</th>
                      <th className="px-3">Unit Price</th>
                      <th className="px-4 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {selectedOrderDetails.items.map((it, idx) => (
                      <tr key={`${it.productId}-${idx}`} className="text-[12.5px]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={it.image}
                              alt={it.name}
                              className="w-10 h-10 rounded-[8px] object-cover border border-[#E2E8F0] shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-[#0F172A]">{it.name}</p>
                              <p className="text-[11.5px] text-[#64748B]">
                                {it.variantLabel} • <span className="font-mono text-[#2864F0]">{it.sku}</span>
                                {it.isLiveAnimal ? " • Live Arrival Guarantee" : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-mono font-semibold text-[#0F172A]">×{it.quantity}</td>
                        <td className="px-3 py-3 font-mono text-[#64748B]">{formatPaise(it.unitPricePaise)}</td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-[#0F172A]">
                          {formatPaise(it.unitPricePaise * it.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Breakdown & Status History */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-4 space-y-2 text-[12.5px]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                    Financial &amp; Tax Summary
                  </p>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Items Subtotal</span>
                    <span className="font-mono text-[#0F172A]">{formatPaise(selectedOrderDetails.subtotalPaise)}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Coupon Discount</span>
                    <span className="font-mono text-[#15966B]">
                      {selectedOrderDetails.discountPaise > 0
                        ? `-${formatPaise(selectedOrderDetails.discountPaise)}`
                        : "₹0"}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Live Oxygen Packing Fee</span>
                    <span className="font-mono text-[#0F172A]">{formatPaise(selectedOrderDetails.packingChargePaise)}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>GST Tax</span>
                    <span className="font-mono text-[#0F172A]">{formatPaise(selectedOrderDetails.gstPaise)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E2E8F0] text-[14px] font-bold text-[#0F172A]">
                    <span>Grand Total Paid</span>
                    <span className="font-mono text-[#2864F0]">{formatPaise(selectedOrderDetails.totalPaise)}</span>
                  </div>
                </div>

                <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-4 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                    Order Status Timeline
                  </p>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {selectedOrderDetails.statusHistory.map((step, i) => (
                      <div key={`${step.status}-${i}`} className="flex items-start justify-between gap-2 text-[12px]">
                        <div>
                          <span className="font-semibold text-[#0F172A]">{step.status}</span>
                          <span className="text-[#64748B]"> • {step.by}</span>
                        </div>
                        <span className="font-mono text-[11px] text-[#64748B] shrink-0">{step.at}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {selectedOrderDetails.returnRequest && (
                <div className="bg-[#FEF3C7]/40 rounded-[12px] border border-[#FDE68A] p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-bold text-[#92400E]">
                      Return Request {selectedOrderDetails.returnRequest.id} ({selectedOrderDetails.returnRequest.status})
                    </p>
                    <span className="font-mono text-[11.5px] text-[#92400E]">
                      Submitted: {selectedOrderDetails.returnRequest.submittedAt}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#0F172A]">{selectedOrderDetails.returnRequest.reason}</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 flex flex-wrap justify-between gap-2 border-t border-[#E2E8F0] bg-white shrink-0">
              <button
                type="button"
                onClick={() => {
                  showToast(`Prepared complete invoice & packing slip for #${selectedOrderDetails.id}`);
                }}
                className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#2864F0]" /> Print Order Invoice
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    openEditOrderModal(selectedOrderDetails);
                  }}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#2864F0] text-[13px] font-semibold cursor-pointer"
                >
                  Edit Status / Note
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 9: LOG / EDIT RETURN ORDER REQUEST MODAL */}
      {returnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-md rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                {returnEditMode ? `Edit Return Request (#${returnTargetOrderId})` : "Log Return Order Request"}
              </h2>
              <button
                type="button"
                onClick={() => setReturnModalOpen(false)}
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveReturnModal} className="p-6 space-y-4">
              {!returnEditMode && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Order</label>
                  <select
                    value={returnTargetOrderId}
                    onChange={(e) => setReturnTargetOrderId(e.target.value)}
                    className="w-full py-[9px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        #{o.id} — {o.address.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Return Status</label>
                  <select
                    value={returnStatus}
                    onChange={(e) => setReturnStatus(e.target.value as ReturnRequest["status"])}
                    className="w-full py-[9px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                  >
                    <option value="Requested">Requested</option>
                    <option value="Approved">Approved</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Refund Amount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={returnRefundRupees}
                    onChange={(e) => setReturnRefundRupees(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Return Reason *</label>
                <input
                  type="text"
                  required
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Customer return reason..."
                  className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Photo Evidence</label>
                  <input
                    type="text"
                    value={returnPhotoName}
                    onChange={(e) => setReturnPhotoName(e.target.value)}
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Admin Notes</label>
                  <input
                    type="text"
                    value={returnAdminNotes}
                    onChange={(e) => setReturnAdminNotes(e.target.value)}
                    placeholder="Pickup / inspection note..."
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[12.5px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2.5 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setReturnModalOpen(false)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Return Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 10: FINANCE ADD / EDIT MODAL */}
      {finModalKind && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[3px]">
          <div className="glossy-card w-full max-w-md rounded-[14px] border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                {finEditId ? "Edit" : "Add"}{" "}
                {finModalKind === "invoice"
                  ? "GST Invoice"
                  : finModalKind === "payout"
                  ? "Gateway Payout"
                  : "DOA Credit Note"}
              </h2>
              <button
                type="button"
                onClick={() => setFinModalKind(null)}
                className="w-8 h-8 rounded-[9px] hover:bg-[#F3F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveFinRow} className="p-6 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                  {finModalKind === "invoice"
                    ? "Customer / State"
                    : finModalKind === "payout"
                    ? "Settlement Date"
                    : "Order & Claim Reference"}
                </label>
                <input
                  type="text"
                  required
                  value={finFieldA}
                  onChange={(e) => setFinFieldA(e.target.value)}
                  className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                />
              </div>

              {finModalKind === "credit" && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Reason</label>
                  <input
                    type="text"
                    required
                    value={finFieldB}
                    onChange={(e) => setFinFieldB(e.target.value)}
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                    {finModalKind === "invoice"
                      ? "Taxable (₹)"
                      : finModalKind === "payout"
                      ? "Gross (₹)"
                      : "Refund Amount (₹)"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={finNumA}
                    onChange={(e) => setFinNumA(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                {finModalKind !== "credit" && (
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">
                      {finModalKind === "invoice" ? "GST (₹)" : "Gateway Fee (₹)"}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={finNumB}
                      onChange={(e) => setFinNumB(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full h-[40px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-mono text-[#0F172A] focus:border-[#2864F0] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1.5">Status</label>
                <select
                  value={finStatusField}
                  onChange={(e) => setFinStatusField(e.target.value)}
                  className="w-full py-[9px] leading-[20px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2864F0] focus:outline-none cursor-pointer"
                >
                  {finModalKind === "invoice" ? (
                    <>
                      <option value="Pending Review">Pending Review</option>
                      <option value="Verified">Verified</option>
                    </>
                  ) : finModalKind === "payout" ? (
                    <>
                      <option value="Pending Recon">Pending Recon</option>
                      <option value="Reconciled">Reconciled</option>
                    </>
                  ) : (
                    <>
                      <option value="Approved">Approved</option>
                      <option value="Settled">Settled</option>
                    </>
                  )}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2.5 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setFinModalKind(null)}
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[#0F172A] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Live Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 glossy-card text-[#0F172A] px-4 py-3 rounded-[12px] shadow-lg border border-[#DBEAFE] flex items-center gap-2 text-[13px] font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-[#2864F0] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
