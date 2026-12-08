"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Fish,
  Boxes,
  ClipboardCheck,
  IndianRupee,
  FileEdit,
  Settings,
  ArrowLeft,
  Bell,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Skull,
  Camera,
  Printer,
  Images,
  FolderKanban,
  PlusCircle,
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
  Users,
  UserPlus,
  Tag,
  BarChart3,
} from "lucide-react";
import {
  INITIAL_AUDIT_LOG,
  INITIAL_LIVESTOCK_BATCHES,
  INITIAL_STOCK_MOVEMENTS,
  SUPPLIERS_LIST,
} from "@/data/adminMock";
import { useStore } from "@/context/StoreContext";
import { formatPaise } from "@/lib/format";
import type {
  CategoryGroup,
  CategoryItem,
  CategorySlug,
  LivestockBatch,
  Product,
} from "@/types/aquarium";

type AdminMenu =
  | "products"
  | "media"
  | "categories"
  | "dashboard"
  | "livestock"
  | "orders"
  | "doa"
  | "inventory"
  | "finance"
  | "marketing"
  | "analytics"
  | "content"
  | "settings";

type StaffRole = "Super Admin" | "Livestock Manager" | "Packer" | "Finance Manager";

const ROLE_ALLOWED_MENUS: Record<StaffRole, AdminMenu[]> = {
  "Super Admin": [
    "products",
    "media",
    "categories",
    "dashboard",
    "livestock",
    "orders",
    "doa",
    "inventory",
    "finance",
    "marketing",
    "analytics",
    "content",
    "settings",
  ],
  "Livestock Manager": ["products", "media", "categories", "dashboard", "livestock", "doa", "inventory", "marketing", "analytics"],
  Packer: ["dashboard", "orders", "inventory"],
  "Finance Manager": ["finance", "orders", "doa", "dashboard", "analytics"],
};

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
      pillClass: "bg-[#FFDAD6] text-[#93000A] border border-[#FFB4AB]",
      dotClass: "bg-[#BA1A1A]",
    };
  }
  if (totalStock <= 4) {
    return {
      label: "Low Stock",
      pillClass: "bg-[#FFDBCF] text-[#52220F] border border-[#F3BFA8]",
      dotClass: "bg-[#884C36]",
    };
  }
  return {
    label: "In Stock",
    pillClass: "bg-[#C9E6E0] text-[#004E47] border border-[#A6D4CA]",
    dotClass: "bg-[#17675F]",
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
  nameEn: string;
  nameTe: string;
  brand: string;
  category: CategorySlug;
  availability: "In Stock" | "Low Stock" | "Out of Stock";
  stock: number;
  priceRupees: number;
  mrpRupees: number;
  spec: string;
  sku: string;
  imageUrl: string;
  isLiveAnimal: boolean;
}

const VIEW_TITLES: Record<AdminMenu, { title: string; subtitle: string }> = {
  products: {
    title: "Product & Image Manager",
    subtitle: "Manage Sea Land Aquarium catalog items, pricing, availability, and product imagery.",
  },
  media: {
    title: "Media Library",
    subtitle: "Storefront photos and illustrations ready to assign to products or categories.",
  },
  categories: {
    title: "Category Management",
    subtitle: "Organize storefront departments and assign category cover photos.",
  },
  dashboard: {
    title: "Staff Executive Dashboard",
    subtitle: "Daily revenue, quarantine gate, packing queue, and low-stock monitoring.",
  },
  livestock: {
    title: "Livestock, Orders & DOA",
    subtitle: "Manage 14-day quarantine batches, oxygen-packed order dispatch, and Dead-on-Arrival claims.",
  },
  inventory: {
    title: "Inventory & Suppliers",
    subtitle: "Track SKU stock thresholds, aquaculture breeder partners, and incoming purchase orders.",
  },
  orders: {
    title: "Orders & Oxygen Packing",
    subtitle: "Manage oxygen-packed order dispatch, checklist verification, and box photo evidence.",
  },
  doa: {
    title: "DOA Claims & Refunds",
    subtitle: "Review unboxing videos/photos and approve Dead-on-Arrival refunds or replacements.",
  },
  finance: {
    title: "GST & Financial Ledger",
    subtitle: "Track HSN tax slabs across livestock and hardware, Razorpay settlements, and DOA credit notes.",
  },
  marketing: {
    title: "Marketing & CRM",
    subtitle: "Manage storefront promo codes, hobbyist customer segments, and automated quarantine restock alerts.",
  },
  analytics: {
    title: "Analytics & Reports",
    subtitle: "Monitor category revenue, quarantine survival rates, and storefront conversion across India.",
  },
  content: {
    title: "Bilingual Content Editor (EN / తెలుగు)",
    subtitle: "Manage side-by-side English and Telugu storefront messaging.",
  },
  settings: {
    title: "Staff & Permissions",
    subtitle: "Manage team accounts, role-based access across store modules, and security audit logs.",
  },
};

export default function AdminDashboardPage() {
  const {
    products,
    categories,
    mediaLibrary,
    upsertProduct,
    deleteProduct,
    updateProductImage,
    updateCategoryImage,
    addCategory,
    addMediaItem,
    orders,
    markOrderPacked,
    approveDoaClaim,
    toastMessage,
    showToast,
  } = useStore();

  const [role, setRole] = useState<StaffRole>("Super Admin");
  const [activeMenu, setActiveMenu] = useState<AdminMenu>("products");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [liveAlertSound, setLiveAlertSound] = useState(true);

  const [batches, setBatches] = useState<LivestockBatch[]>(INITIAL_LIVESTOCK_BATCHES);
  const [movements, setMovements] = useState(INITIAL_STOCK_MOVEMENTS);
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG);

  // Inventory & Suppliers state (Stitch Admin Inventory screen)
  const [invTab, setInvTab] = useState<"stock" | "suppliers" | "pos">("stock");
  const [stockFilter, setStockFilter] = useState<"all" | "low">("all");
  const [purchaseOrders, setPurchaseOrders] = useState([
    {
      id: "PO-2026-041",
      supplier: "Sea Land Hardware Studio",
      items: "12 units (OptiClear 60P, Heaters)",
      totalRupees: 38400,
      eta: "10 Dec 2026",
      status: "In Transit" as "In Transit" | "Pending Dispatch" | "Received",
    },
    {
      id: "PO-2026-040",
      supplier: "Chennai Aqua Breeders",
      items: "18 units (WRGB LEDs, Anubias Cups)",
      totalRupees: 46250,
      eta: "08 Dec 2026",
      status: "Pending Dispatch" as "In Transit" | "Pending Dispatch" | "Received",
    },
    {
      id: "PO-2026-039",
      supplier: "Kaveri Ornamental Farms",
      items: "140 livestock (Cardinal Tetra, Shrimp)",
      totalRupees: 21800,
      eta: "05 Dec 2026",
      status: "Received" as "In Transit" | "Pending Dispatch" | "Received",
    },
  ]);

  // Finance & GST Ledger state (Stitch Admin GST Financials screen)
  const [finTab, setFinTab] = useState<"gst" | "payouts" | "refunds">("gst");
  const [gstInvoices, setGstInvoices] = useState([
    { id: "INV-26-1042", customer: "Arjun Menon • Kerala", taxable: 8490, gst: 1528, total: 10018, status: "Pending Review" as "Pending Review" | "Verified" },
    { id: "INV-26-1041", customer: "Priya Nair • Karnataka", taxable: 4250, gst: 510, total: 4760, status: "Pending Review" as "Pending Review" | "Verified" },
    { id: "INV-26-1040", customer: "Rohan Verma • Maharashtra", taxable: 2680, gst: 0, total: 2680, status: "Verified" as "Pending Review" | "Verified" },
    { id: "INV-26-1039", customer: "Ananya Iyer • Tamil Nadu", taxable: 12400, gst: 2232, total: 14632, status: "Verified" as "Pending Review" | "Verified" },
  ]);
  const [payouts, setPayouts] = useState([
    { id: "SET-9084", date: "07 Dec 2026", gross: 142600, fee: 2852, net: 139748, status: "Pending Recon" as "Pending Recon" | "Reconciled" },
    { id: "SET-9083", date: "05 Dec 2026", gross: 168400, fee: 3368, net: 165032, status: "Reconciled" as "Pending Recon" | "Reconciled" },
    { id: "SET-9082", date: "03 Dec 2026", gross: 130010, fee: 2600, net: 127410, status: "Reconciled" as "Pending Recon" | "Reconciled" },
  ]);
  const [doaCreditNotes, setDoaCreditNotes] = useState([
    { id: "CN-2026-019", order: "ORD-8841 • DOA-104", reason: "3 Cardinal Tetras DOA in transit", amount: 960, status: "Approved" as "Approved" | "Settled" },
    { id: "CN-2026-018", order: "ORD-8829 • DOA-103", reason: "Crystal Red Shrimp oxygen bag leak", amount: 1490, status: "Settled" as "Approved" | "Settled" },
    { id: "CN-2026-017", order: "ORD-8812 • DOA-102", reason: "Anubias tissue cup transit damage", amount: 1000, status: "Settled" as "Approved" | "Settled" },
  ]);

  // Modals state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState<ProductFormState>({
    editingId: null,
    nameEn: "",
    nameTe: "",
    brand: "Sea Land Farm",
    category: "freshwater-fish",
    availability: "In Stock",
    stock: 15,
    priceRupees: 450,
    mrpRupees: 550,
    spec: "",
    sku: "",
    imageUrl: "/images/hero-aquascape.jpg",
    isLiveAnimal: false,
  });

  const [imageModalTarget, setImageModalTarget] = useState<ImageTargetState | null>(null);
  const [pendingUploadName, setPendingUploadName] = useState("");
  const [pendingUploadUrl, setPendingUploadUrl] = useState("");
  const [pendingUploadCategoryHint, setPendingUploadCategoryHint] = useState("Storefront");

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [newBatchSpecies, setNewBatchSpecies] = useState("");
  const [newBatchScientific, setNewBatchScientific] = useState("");
  const [newBatchBay, setNewBatchBay] = useState("FW-Bay 03");
  const [newBatchQty, setNewBatchQty] = useState(30);
  const [newBatchSupplier, setNewBatchSupplier] = useState(SUPPLIERS_LIST[0]?.name ?? "Kaveri Ornamental Farms");
  const [newBatchImage, setNewBatchImage] = useState("/images/betta-fish.jpg");
  const [newCategoryNameEn, setNewCategoryNameEn] = useState("");
  const [newCategoryNameTe, setNewCategoryNameTe] = useState("");
  const [newCategoryGroup, setNewCategoryGroup] = useState<CategoryGroup>("equipment");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const [newCategoryImage, setNewCategoryImage] = useState("/images/cat-tanks.svg");

  // Packing checklist state for orders
  const [packingChecklist, setPackingChecklist] = useState<Record<string, boolean>>({
    "Bag size verified": true,
    "Pure oxygen sealed": true,
    "Heat / cold pack added": true,
    "Newspaper wrap + insulated box": false,
    "Fish fasted 24 hours": true,
    "Packing photo saved": false,
  });
  const [packingPhotoName, setPackingPhotoName] = useState("pack-SLA-1042.jpg");

  // Feature switches (PDF Page 10: keep later-release P2 features hidden)
  const [featureSwitches, setFeatureSwitches] = useState({
    p2SmartSearch: false,
    p2DealsOfDay: false,
    p2CompatibilityChecker: false,
    p2TankBuilder: false,
    p2WalletLoyalty: false,
    p2PurchaseOrders: false,
  });

  // Bilingual content preview state
  const [bannerEn, setBannerEn] = useState("Bring Thriving Underwater Worlds Home");
  const [bannerTe, setBannerTe] = useState("సజీవ జల ప్రపంచాన్ని మీ ఇంటికి తీసుకురండి");

  // Staff & Permissions state (Stitch Admin Staff & Permissions screen)
  const [staffTab, setStaffTab] = useState<"staff" | "matrix" | "audit" | "switches">("staff");
  const [staffMembers, setStaffMembers] = useState([
    { id: "STF-01", name: "Vikram Menon", email: "owner@sealand.in", role: "Owner", zone: "All Branches", mfa: "Authenticator", active: true },
    { id: "STF-02", name: "Meera Nair", email: "manager@sealand.in", role: "Store Manager", zone: "Kochi Hub", mfa: "Authenticator", active: true },
    { id: "STF-03", name: "Karthik Das", email: "aquarist@sealand.in", role: "Aquarist", zone: "Quarantine Bays FW/SW", mfa: "SMS OTP", active: true },
    { id: "STF-04", name: "Suresh Pillai", email: "packing@sealand.in", role: "Packing Staff", zone: "Oxygen Dispatch", mfa: "SMS OTP", active: true },
    { id: "STF-05", name: "Divya Krishnan", email: "accounts@sealand.in", role: "Accounts", zone: "GST & Settlements", mfa: "Authenticator", active: true },
  ]);
  const [permissionMatrix, setPermissionMatrix] = useState([
    { cap: "Products & Media Catalog", perms: [true, true, false, false, false] },
    { cap: "14-Day Quarantine Approval", perms: [true, true, true, false, false] },
    { cap: "Oxygen-Packed Order Dispatch", perms: [true, true, false, true, false] },
    { cap: "DOA Refund Authorization", perms: [true, true, false, false, true] },
    { cap: "GST Invoices & Razorpay Recon", perms: [true, false, false, false, true] },
    { cap: "Staff Invites & Role Edits", perms: [true, false, false, false, false] },
  ]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Aquarist");
  const [inviteZone, setInviteZone] = useState("Quarantine Bay SW-02");

  // Marketing & CRM state (Stitch Admin Marketing & CRM screen)
  const [mktTab, setMktTab] = useState<"promos" | "segments" | "alerts">("promos");
  const [promoCodes, setPromoCodes] = useState([
    { code: "AQUASCAPE15", offer: "15% off Plants & Hardscape", minOrder: 1500, used: 68, active: true },
    { code: "STARTER500", offer: "₹500 off Nano Tank Kits", minOrder: 2999, used: 42, active: true },
    { code: "FREEOXYGEN", offer: "Free Insulated Live Box", minOrder: 1200, used: 119, active: true },
    { code: "DIWALIREEF", offer: "10% off Marine Corals", minOrder: 3500, used: 84, active: false },
  ]);
  const [crmSegments] = useState([
    { id: "SEG-01", name: "Planted Tank Hobbyists", members: 640, aov: 2850, desc: "Bought CO2 kits, WRGB lights, or tissue culture plants in last 90 days." },
    { id: "SEG-02", name: "Repeat Livestock Buyers", members: 412, aov: 1940, desc: "2+ live fish or shrimp orders with zero DOA claims." },
    { id: "SEG-03", name: "First-Time Tank Starters", members: 788, aov: 3420, desc: "Purchased starter kits; ideal for 14-day cycling & fish food follow-ups." },
  ]);
  const [careAlerts, setCareAlerts] = useState([
    { id: "ALT-01", title: "Quarantine Batch Cleared — Waitlist Alert", channel: "WhatsApp + Email", sent: "318 notified", desc: "Automatically notifies subscribers when a 14-day livestock batch is approved for sale.", active: true },
    { id: "ALT-02", title: "48-Hour Acclimation Care Guide", channel: "WhatsApp", sent: "512 delivered", desc: "Sends drip-acclimation checklist and DOA video guide upon live order delivery.", active: true },
    { id: "ALT-03", title: "Abandoned Tank Cart Reminder", channel: "Email", sent: "94 recovered", desc: "Reminds customers 4 hours after leaving hardware or dry goods in cart.", active: false },
  ]);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoOffer, setNewPromoOffer] = useState("");
  const [newPromoMinOrder, setNewPromoMinOrder] = useState(999);

  // Analytics & Reports state (Stitch Admin Analytics & Reports screen)
  const [anaTab, setAnaTab] = useState<"sales" | "livestock" | "funnel">("sales");
  const [anaPeriod, setAnaPeriod] = useState<"7d" | "30d" | "90d">("30d");

  const allowedMenus = ROLE_ALLOWED_MENUS[role];
  const currentMenu: AdminMenu = allowedMenus.includes(activeMenu) ? activeMenu : allowedMenus[0];

  const addAudit = (action: string) => {
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    setAuditLog((prev) => [
      { id: `al-${Date.now()}`, at: now, actor: role, action },
      ...prev,
    ]);
  };

  const handleToggleStaffStatus = (staffId: string) => {
    const target = staffMembers.find((s) => s.id === staffId);
    if (!target) return;
    const nextActive = !target.active;
    setStaffMembers((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, active: nextActive } : s))
    );
    addAudit(`${nextActive ? "Reactivated" : "Suspended"} staff account ${target.email}`);
    showToast(`${target.name} ${nextActive ? "reactivated" : "suspended"}`);
  };

  const handleTogglePermission = (rowIdx: number, colIdx: number) => {
    const row = permissionMatrix[rowIdx];
    if (!row) return;
    setPermissionMatrix((prev) =>
      prev.map((r, rI) =>
        rI === rowIdx
          ? { ...r, perms: r.perms.map((p, cI) => (cI === colIdx ? !p : p)) }
          : r
      )
    );
    addAudit(`Toggled "${row.cap}" role matrix permission`);
    showToast(`Updated "${row.cap}" access`);
  };

  const handleInviteStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) {
      showToast("Please enter staff name and email");
      return;
    }
    const nextId = `STF-0${staffMembers.length + 1}`;
    const newMember = {
      id: nextId,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      zone: inviteZone.trim() || "Hyderabad Hub",
      mfa: "Pending Setup",
      active: true,
    };
    setStaffMembers((prev) => [newMember, ...prev]);
    addAudit(`Invited new staff member ${newMember.email} (${newMember.role})`);
    showToast(`Invited ${newMember.email} as ${newMember.role}`);
    setInviteName("");
    setInviteEmail("");
    setInviteModalOpen(false);
    setStaffTab("staff");
  };

  const handleTogglePromo = (code: string) => {
    const target = promoCodes.find((p) => p.code === code);
    if (!target) return;
    const nextActive = !target.active;
    setPromoCodes((prev) =>
      prev.map((p) => (p.code === code ? { ...p, active: nextActive } : p))
    );
    addAudit(`${nextActive ? "Activated" : "Paused"} promo code ${code}`);
    showToast(`${code} ${nextActive ? "activated" : "paused"}`);
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedCode = (newPromoCode.trim() || `MONSOON${10 + promoCodes.length}`).toUpperCase();
    const offerText = newPromoOffer.trim() || "10% off Live Shrimp & Snails";
    setPromoCodes((prev) => [
      { code: formattedCode, offer: offerText, minOrder: Math.max(0, newPromoMinOrder), used: 0, active: true },
      ...prev.filter((p) => p.code !== formattedCode),
    ]);
    addAudit(`Created promo code ${formattedCode} (${offerText})`);
    showToast(`Created promo code ${formattedCode}`);
    setNewPromoCode("");
    setNewPromoOffer("");
    setNewPromoMinOrder(999);
    setPromoModalOpen(false);
    setMktTab("promos");
  };

  const handleSendBroadcast = (segName: string) => {
    addAudit(`Queued WhatsApp/Email campaign broadcast for "${segName}"`);
    showToast(`Broadcast queued for ${segName}`);
  };

  const handleToggleCareAlert = (id: string) => {
    const target = careAlerts.find((a) => a.id === id);
    if (!target) return;
    const nextActive = !target.active;
    setCareAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: nextActive } : a))
    );
    addAudit(`${nextActive ? "Enabled" : "Disabled"} automated trigger "${target.title}"`);
    showToast(`${target.title} ${nextActive ? "enabled" : "disabled"}`);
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
      if (!q) return true;
      return (
        p.name.en.toLowerCase().includes(q) ||
        p.name.te.toLowerCase().includes(q) ||
        p.shortDesc.en.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    });
  }, [products, searchTerm, categoryFilter]);

  const openAddProductModal = () => {
    const defaultCat = categories[0]?.slug ?? "freshwater-fish";
    setProductForm({
      editingId: null,
      nameEn: "",
      nameTe: "",
      brand: "Sea Land Farm",
      category: defaultCat,
      availability: "In Stock",
      stock: 15,
      priceRupees: 450,
      mrpRupees: 550,
      spec: "",
      sku: `SLA-${Math.floor(1000 + Math.random() * 9000)}`,
      imageUrl: mediaLibrary[0]?.url ?? "/images/hero-aquascape.jpg",
      isLiveAnimal: defaultCat === "freshwater-fish" || defaultCat === "marine-fish" || defaultCat === "shrimp-snails" || defaultCat === "corals-invertebrates",
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
    const availability: "In Stock" | "Low Stock" | "Out of Stock" =
      totalStock <= 0 ? "Out of Stock" : totalStock <= 4 ? "Low Stock" : "In Stock";
    setProductForm({
      editingId: p.id,
      nameEn: p.name.en,
      nameTe: p.name.te,
      brand: p.brand,
      category: p.category,
      availability,
      stock: totalStock,
      priceRupees: Math.round(p.variants[0].pricePaise / 100),
      mrpRupees: Math.round(p.variants[0].mrpPaise / 100),
      spec: p.shortDesc.en,
      sku: p.variants[0].sku,
      imageUrl: p.images[0] ?? "/images/hero-aquascape.jpg",
      isLiveAnimal: p.flags.isLiveAnimal,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.nameEn.trim()) {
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
          name: {
            en: productForm.nameEn.trim(),
            te: productForm.nameTe.trim() || productForm.nameEn.trim(),
          },
          shortDesc: {
            en: productForm.spec.trim() || existing.shortDesc.en,
            te: existing.shortDesc.te,
          },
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
          id: `prod-${Date.now()}`,
          slug: `${slugify(productForm.nameEn)}-${Date.now().toString().slice(-4)}`,
          name: {
            en: productForm.nameEn.trim(),
            te: productForm.nameTe.trim() || productForm.nameEn.trim(),
          },
          shortDesc: {
            en: productForm.spec.trim() || "Premium Sea Land Aquarium selection",
            te: productForm.spec.trim() || "సీ ల్యాండ్ అక్వేరియం ప్రత్యేక ఎంపిక",
          },
          longDesc: {
            en: `${productForm.nameEn.trim()} — curated by Sea Land Aquarium Hyderabad for thriving freshwater and reef setups.`,
            te: `${productForm.nameEn.trim()} — సీ ల్యాండ్ అక్వేరియం హైదరాబాద్ ద్వారా నాణ్యత పరీక్షించబడినది.`,
          },
          category: productForm.category,
          brand: productForm.brand.trim() || "Sea Land Store",
          taxClassHsn: isLive ? "030111" : "842121",
          gstRatePercent: isLive ? 0 : 18,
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
              id: `var-${Date.now()}`,
              label: "Standard Unit",
              sku: productForm.sku.trim() || `SLA-${Date.now().toString().slice(-4)}`,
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
        ? `Updated product "${productPayload.name.en}" (₹${productForm.priceRupees}, stock ${resolvedStock})`
        : `Created new product "${productPayload.name.en}" in ${productForm.category}`
    );
    showToast(existing ? `Saved changes to ${productPayload.name.en}` : `Added ${productPayload.name.en} to catalog`);
    setProductModalOpen(false);
  };

  const handleDeleteProduct = (p: Product) => {
    deleteProduct(p.id);
    addAudit(`Removed product "${p.name.en}" (${p.variants[0]?.sku ?? p.id}) from catalog`);
    showToast(`Deleted "${p.name.en}"`);
  };

  const openImageModal = (target: ImageTargetState) => {
    setImageModalTarget(target);
    setPendingUploadName("");
    setPendingUploadUrl(target.currentImage ?? "");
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

    // If user uploaded a new image that isn't in mediaLibrary yet, register it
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

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryNameEn.trim()) {
      showToast("Please enter a category name");
      return;
    }
    const slug = slugify(newCategoryNameEn) || `cat-${Date.now()}`;
    const cat: CategoryItem = {
      slug,
      group: newCategoryGroup,
      name: {
        en: newCategoryNameEn.trim(),
        te: newCategoryNameTe.trim() || newCategoryNameEn.trim(),
      },
      description: {
        en: newCategoryDesc.trim() || `Curated ${newCategoryNameEn.trim()} supplies and accessories.`,
        te: newCategoryDesc.trim() || `${newCategoryNameEn.trim()} విభాగం`,
      },
      image: newCategoryImage,
      accentColor: "#17675F",
    };
    addCategory(cat);
    addAudit(`Created new storefront category "${cat.name.en}"`);
    showToast(`Category "${cat.name.en}" created`);
    setNewCategoryNameEn("");
    setNewCategoryNameTe("");
    setNewCategoryDesc("");
    setCategoryModalOpen(false);
  };

  const handleRecordMortality = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? {
              ...b,
              mortalityCount: b.mortalityCount + 1,
            }
          : b
      )
    );
    const target = batches.find((b) => b.id === batchId);
    if (target) {
      addAudit(`Recorded +1 daily mortality for ${target.batchCode} (${target.speciesName}); stock reduced automatically`);
      setMovements((prev) => [
        {
          id: `sm-${Date.now()}`,
          date: new Date().toISOString().slice(0, 16).replace("T", " "),
          sku: target.batchCode,
          type: "Damage/Death",
          qty: -1,
          by: role,
          note: "Daily vat check mortality",
        },
        ...prev,
      ]);
      showToast(`Mortality logged for ${target.batchCode}`);
    }
  };

  const handleApproveBatch = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? { ...b, healthStatus: "Healthy", approvedToSell: true }
          : b
      )
    );
    const target = batches.find((b) => b.id === batchId);
    if (target) {
      addAudit(`Approved batch ${target.batchCode} (${target.speciesName}) for storefront sale`);
      showToast(`${target.batchCode} is now Approved to Sell!`);
    }
  };

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatchSpecies.trim()) {
      showToast("Please enter species name");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const twoWeeks = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const nextCode = `BATCH-SLA-${Math.floor(100 + Math.random() * 900)}`;
    const newBatch: LivestockBatch = {
      id: `b-${Date.now()}`,
      batchCode: nextCode,
      speciesName: newBatchSpecies.trim(),
      scientificName: newBatchScientific.trim() || "Aquatic Specimen",
      supplier: newBatchSupplier,
      arrivalDate: today,
      arrivalCondition: "Logged in Quarantine — healthy & acclimating",
      quantityReceived: Math.max(1, newBatchQty),
      mortalityCount: 0,
      quarantineStart: today,
      quarantineEnd: twoWeeks,
      healthStatus: "Quarantine",
      tankLocation: newBatchBay,
      sizeGrades: "Standard",
      approvedToSell: false,
      image: newBatchImage,
      quarantineDay: 1,
    };
    setBatches((prev) => [newBatch, ...prev]);
    addAudit(`Logged new quarantine batch ${nextCode} (${newBatch.speciesName}, ${newBatch.quantityReceived} units)`);
    showToast(`Logged quarantine batch ${nextCode}`);
    setNewBatchSpecies("");
    setNewBatchScientific("");
    setBatchModalOpen(false);
  };

  const handleCreatePo = (supplierName = "Sea Land Hardware Studio") => {
    const nextNum = 42 + purchaseOrders.length;
    const poId = `PO-2026-0${nextNum}`;
    setPurchaseOrders((prev) => [
      {
        id: poId,
        supplier: supplierName,
        items: "10 units (Restock Replenishment)",
        totalRupees: 18500,
        eta: "12 Dec 2026",
        status: "Pending Dispatch",
      },
      ...prev,
    ]);
    addAudit(`Created purchase order ${poId} for ${supplierName}`);
    showToast(`Created ${poId} for ${supplierName}`);
    setInvTab("pos");
  };

  const handleMarkPoReceived = (poId: string) => {
    setPurchaseOrders((prev) =>
      prev.map((po) => (po.id === poId ? { ...po, status: "Received" } : po))
    );
    addAudit(`Marked purchase order ${poId} received in warehouse`);
    showToast(`${poId} marked received in warehouse`);
  };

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
        by: role,
        note: "Quick +10 warehouse restock",
      },
      ...prev,
    ]);
    addAudit(`Restocked +10 units for ${sku} (${prod.name.en})`);
    showToast(`Added +10 units to ${sku}`);
  };

  const allInventorySkus = useMemo(
    () =>
      products.flatMap((p) =>
        p.variants.map((v) => ({
          product: p,
          variant: v,
          catName: categories.find((c) => c.slug === p.category)?.name.en ?? p.category,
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
  const openPurchaseOrdersCount = purchaseOrders.filter((p) => p.status !== "Received").length;

  const totalDeathsToday = batches.reduce((s, b) => s + (b.mortalityCount > 0 ? 1 : 0), 0);
  const doaOrders = orders.filter((o) => Boolean(o.doaClaim));
  const openDoaClaims = doaOrders.filter((o) => o.doaClaim?.status === "Under Review").length;
  const readyToApproveCount = batches.filter((b) => !b.approvedToSell).length;
  const ordersWaitingPacking = orders.filter(
    (o) => o.status === "Confirmed" || o.status === "In packing"
  ).length;
  const todayRevenuePaise = orders.reduce((s, o) => s + o.totalPaise, 0);

  const catalogMenuDefs: {
    id: AdminMenu;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "products", label: "Products & Images", icon: Package, badge: products.length },
    { id: "media", label: "Media Library", icon: Images, badge: mediaLibrary.length },
    { id: "categories", label: "Categories", icon: FolderKanban, badge: categories.length },
  ];

  const opsMenuDefs: {
    id: AdminMenu;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "livestock", label: "Livestock & Quarantine", icon: Fish, badge: batches.length },
    { id: "orders", label: "Orders & Packing", icon: ClipboardCheck, badge: ordersWaitingPacking },
    { id: "doa", label: "DOA Claims & Refunds", icon: RotateCcw, badge: openDoaClaims },
    { id: "inventory", label: "Inventory & Suppliers", icon: Boxes, badge: lowStockVariants.length },
    { id: "finance", label: "GST & Financials", icon: IndianRupee, badge: pendingGstCount },
    { id: "marketing", label: "Marketing & CRM", icon: Tag, badge: promoCodes.filter((p) => p.active).length },
    { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
    { id: "content", label: "Content (EN/TE)", icon: FileEdit },
    { id: "settings", label: "Staff & Permissions", icon: Users, badge: staffMembers.filter((s) => s.active).length },
  ];

  const currentViewMeta = VIEW_TITLES[currentMenu];

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-[#17675F] flex items-center justify-center text-[#B5DED7] shrink-0">
          <Fish className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="font-headline font-bold text-white text-sm leading-tight truncate">
            Sea Land Admin
          </p>
          <p className="text-[11px] text-[#B5DED7]/80 font-medium truncate">
            Products &amp; Media
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {catalogMenuDefs.some((m) => allowedMenus.includes(m.id)) && (
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#B5DED7]/60 mb-2">
              Catalog &amp; Media
            </p>
            {catalogMenuDefs
              .filter((m) => allowedMenus.includes(m.id))
              .map((m) => {
                const Icon = m.icon;
                const active = currentMenu === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveMenu(m.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
                      active
                        ? "bg-[#17675F] text-white font-semibold shadow-sm"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0 text-[#B5DED7]" />
                      <span className="truncate">{m.label}</span>
                    </span>
                    {typeof m.badge === "number" && (
                      <span className="text-[10px] font-mono bg-white/15 text-[#B5DED7] px-2 py-0.5 rounded-full">
                        {m.badge}
                      </span>
                    )}
                  </button>
                );
              })}

            {allowedMenus.includes("products") && (
              <button
                type="button"
                onClick={() => {
                  openAddProductModal();
                  setMobileNavOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#B5DED7] hover:bg-white/10 transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span>Add New Item</span>
              </button>
            )}
          </div>
        )}

        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#B5DED7]/60 mb-2">
            Store Operations
          </p>
          {opsMenuDefs
            .filter((m) => allowedMenus.includes(m.id))
            .map((m) => {
              const Icon = m.icon;
              const active = currentMenu === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setActiveMenu(m.id);
                    setSearchTerm("");
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#17675F] text-white font-semibold shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0 text-[#B5DED7]" />
                    <span className="truncate">{m.label}</span>
                  </span>
                  {typeof m.badge === "number" && m.badge > 0 && (
                    <span className="text-[10px] font-mono bg-white/15 text-[#B5DED7] px-2 py-0.5 rounded-full">
                      {m.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </div>
      </div>

      <div className="p-4 border-t border-white/10 space-y-2.5">
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wider text-[#B5DED7]/70 font-bold block">
            Staff Role Preview
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as StaffRole)}
            className="w-full bg-[#17675F] border border-white/20 text-white text-xs font-semibold px-2.5 py-2 rounded-lg focus:outline-none"
            aria-label="Preview staff role permissions"
          >
            <option value="Super Admin">Super Admin</option>
            <option value="Livestock Manager">Livestock Manager</option>
            <option value="Packer">Packer</option>
            <option value="Finance Manager">Finance Manager</option>
          </select>
        </div>

        <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[11px]">
          <span className="text-[#B5DED7]/80">Logged in as Admin</span>
          <span className="font-mono text-white">admin@sealand.in</span>
        </div>

        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#B5DED7]" />
          <span>View Live Store</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7FBFA] flex flex-col lg:flex-row">
      {/* Desktop Deep Ocean Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#123E46] text-white shrink-0 sticky top-0 h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#123E46] text-white h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close admin menu"
              className="absolute top-4 right-3 w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Stitch Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#BEC9C6] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-9 h-9 rounded-lg border border-[#BEC9C6] bg-[#F7FBFA] flex items-center justify-center text-[#123E46] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              href="/"
              className="lg:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#004E47] hover:underline shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Store
            </Link>
            <div className="min-w-0">
              <h1 className="font-headline font-bold text-base sm:text-xl text-[#191C1C] truncate">
                {currentViewMeta.title}
              </h1>
              <p className="text-[11px] text-[#3F4947] hidden md:block truncate">
                {currentViewMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setLiveAlertSound((v) => !v);
                showToast(!liveAlertSound ? "New order sound alert ON" : "Sound alert muted");
              }}
              className={`hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full border cursor-pointer transition ${
                liveAlertSound
                  ? "bg-[#C9E6E0]/60 border-[#BEC9C6] text-[#123E46]"
                  : "bg-[#F0F6F5] border-[#BEC9C6] text-[#3F4947]"
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{liveAlertSound ? "Alert ON" : "Muted"}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                openImageModal({
                  kind: "upload",
                  id: "media-library",
                  title: "Media Library",
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#BEC9C6] bg-white hover:bg-[#F0F6F5] text-[#191C1C] font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-4 py-2 rounded-full transition cursor-pointer"
            >
              <UploadCloud className="w-4 h-4 text-[#004E47]" />
              <span className="hidden sm:inline">Upload Image</span>
            </button>

            {currentMenu === "analytics" && allowedMenus.includes("analytics") ? (
              <button
                type="button"
                onClick={handleScheduleDigest}
                className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2 rounded-full shadow-sm transition cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span>Schedule Weekly Digest</span>
              </button>
            ) : currentMenu === "marketing" && allowedMenus.includes("marketing") ? (
              <button
                type="button"
                onClick={() => setPromoModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2 rounded-full shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Promo Code</span>
              </button>
            ) : currentMenu === "settings" && allowedMenus.includes("settings") ? (
              <button
                type="button"
                onClick={() => setInviteModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2 rounded-full shadow-sm transition cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Invite Staff Member</span>
              </button>
            ) : currentMenu === "finance" && allowedMenus.includes("finance") ? (
              <button
                type="button"
                onClick={handleMarkGstrReady}
                className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2 rounded-full shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark GSTR-1 Ready</span>
              </button>
            ) : currentMenu === "inventory" && allowedMenus.includes("inventory") ? (
              <button
                type="button"
                onClick={() => handleCreatePo()}
                className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2 rounded-full shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Purchase Order</span>
              </button>
            ) : (currentMenu === "livestock" || currentMenu === "orders" || currentMenu === "doa") &&
            allowedMenus.includes("livestock") ? (
              <button
                type="button"
                onClick={() => setBatchModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2 rounded-full shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Log Quarantine Batch</span>
              </button>
            ) : (
              allowedMenus.includes("products") && (
                <button
                  type="button"
                  onClick={openAddProductModal}
                  className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white font-label font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2 rounded-full shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              )
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Quick KPI Summary Strip for Catalog/Media/Categories views */}
          {(currentMenu === "products" || currentMenu === "media" || currentMenu === "categories") && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">Total Products</p>
                  <p className="text-2xl font-bold text-[#191C1C] font-mono tabular-nums mt-0.5">
                    {products.length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">In Stock</p>
                  <p className="text-2xl font-bold text-[#17675F] font-mono tabular-nums mt-0.5">
                    {inStockCount}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#C9E6E0]/70 text-[#17675F] flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">Low / Out of Stock</p>
                  <p className="text-2xl font-bold text-[#884C36] font-mono tabular-nums mt-0.5">
                    {lowOrOutCount}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#FFDBCF] text-[#6C3521] flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">Media Library Photos</p>
                  <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                    {mediaLibrary.length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#E8F1EF] text-[#123E46] flex items-center justify-center">
                  <Images className="w-5 h-5" />
                </div>
              </div>
            </div>
          )}

          {/* Operations KPI Summary Strip for Livestock/Orders/DOA views (Stitch Design) */}
          {(currentMenu === "livestock" || currentMenu === "orders" || currentMenu === "doa") && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">Active Quarantine Batches</p>
                  <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                    {batches.length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center">
                  <Fish className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">Ready to Approve</p>
                  <p className="text-2xl font-bold text-[#17675F] font-mono tabular-nums mt-0.5">
                    {readyToApproveCount}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#C9E6E0]/70 text-[#17675F] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">Orders Awaiting Pack</p>
                  <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                    {ordersWaitingPacking}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#E8F1EF] text-[#123E46] flex items-center justify-center">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3F4947]">Open DOA Claims</p>
                  <p className="text-2xl font-bold text-[#884C36] font-mono tabular-nums mt-0.5">
                    {openDoaClaims}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#FFDBCF] text-[#6C3521] flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
              </div>
            </div>
          )}

          {/* VIEW 1: PRODUCTS & IMAGE ASSIGNMENT TABLE (Stitch Design) */}
          {currentMenu === "products" && (
            <div className="space-y-4">
              {/* Filter & Search Bar */}
              <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#3F4947] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by product name, SKU, or spec..."
                    className="w-full rounded-full border border-[#BEC9C6] bg-[#F0F6F5] pl-10 pr-4 py-2 text-sm text-[#191C1C] focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-full border border-[#BEC9C6] bg-[#F0F6F5] px-4 py-2 text-sm text-[#191C1C] focus:border-[#004E47] focus:outline-none"
                    aria-label="Filter products by category"
                  >
                    <option value="all">All Categories ({products.length})</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name.en}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        "sea-land-products.csv",
                        ["ID", "Name (EN)", "Name (TE)", "Category", "HSN", "Price (INR)", "Stock", "Image"],
                        filteredProducts.map((p) => [
                          p.id,
                          p.name.en,
                          p.name.te,
                          p.category,
                          p.taxClassHsn,
                          p.variants[0].pricePaise / 100,
                          p.variants.reduce((s, v) => s + v.stock, 0),
                          p.images[0] ?? "",
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 bg-[#123E46] hover:bg-[#17675F] text-white text-xs font-semibold px-4 py-2.5 rounded-full cursor-pointer transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Products & Image Assignment Table */}
              <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                  <h2 className="font-title font-bold text-sm text-[#191C1C]">
                    Products &amp; Image Assignment ({filteredProducts.length})
                  </h2>
                  <span className="text-xs text-[#3F4947]">
                    Click <strong className="text-[#004E47]">Change Image</strong> to swap photos live across the storefront
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F0F6F5] border-b border-[#BEC9C6] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                      <tr>
                        <th className="py-3.5 px-4">Product &amp; Spec</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Price (₹)</th>
                        <th className="py-3.5 px-4">Availability</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8F1EF]">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-sm text-[#3F4947]">
                            No products match your search or filter.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((p) => {
                          const cat = categories.find((c) => c.slug === p.category);
                          const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                          const avail = getAvailabilityMeta(totalStock);
                          return (
                            <tr key={p.id} className="hover:bg-[#F7FBFA] transition">
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openImageModal({
                                        kind: "product",
                                        id: p.id,
                                        title: p.name.en,
                                        currentImage: p.images[0],
                                      })
                                    }
                                    className="relative group w-14 h-14 rounded-xl overflow-hidden border border-[#BEC9C6] bg-[#F0F6F5] shrink-0 cursor-pointer"
                                    title="Click to change product image"
                                  >
                                    <img
                                      src={p.images[0]}
                                      alt={p.name.en}
                                      className="w-full h-full object-cover"
                                    />
                                    <span className="absolute inset-0 bg-[#123E46]/65 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                                      <Camera className="w-4 h-4" />
                                    </span>
                                  </button>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-[#191C1C] leading-snug">
                                      {p.name.en}
                                    </p>
                                    <p className="text-xs text-[#3F4947] line-clamp-1 mt-0.5">
                                      {p.shortDesc.en} •{" "}
                                      <span className="font-mono text-[#004E47]">
                                        {p.variants[0]?.sku}
                                      </span>
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F0F6F5] border border-[#DFECEA] text-xs font-medium text-[#123E46]">
                                  {cat?.name.en ?? p.category}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 font-mono font-bold text-[#191C1C] tabular-nums">
                                {formatPaise(p.variants[0].pricePaise)}
                              </td>

                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${avail.pillClass}`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${avail.dotClass}`} />
                                  <span>
                                    {avail.label} ({totalStock})
                                  </span>
                                </span>
                              </td>

                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openImageModal({
                                        kind: "product",
                                        id: p.id,
                                        title: p.name.en,
                                        currentImage: p.images[0],
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#C9E6E0]/70 hover:bg-[#C9E6E0] text-[#004E47] text-xs font-semibold transition cursor-pointer"
                                  >
                                    <ImagePlus className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Change Image</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => openEditProductModal(p)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#BEC9C6] bg-white hover:bg-[#F0F6F5] text-[#191C1C] text-xs font-semibold transition cursor-pointer"
                                    title="Edit product"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span className="hidden md:inline">Edit</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProduct(p)}
                                    className="inline-flex items-center justify-center p-1.5 rounded-lg border border-transparent hover:border-[#FFB4AB] hover:bg-[#FFDAD6] text-[#BA1A1A] transition cursor-pointer"
                                    title="Delete product"
                                    aria-label={`Delete ${p.name.en}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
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
            </div>
          )}

          {/* VIEW 2: MEDIA LIBRARY (Stitch Design) */}
          {currentMenu === "media" && (
            <div className="bg-white rounded-xl border border-[#BEC9C6] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                    Store Media Library ({mediaLibrary.length} photos)
                  </h2>
                  <p className="text-xs text-[#3F4947] mt-0.5">
                    Verified local images and custom uploaded photos available across all products and categories.
                  </p>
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
                  className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" /> Upload New Photo
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {mediaLibrary.map((m) => (
                  <div
                    key={m.id}
                    className="group rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] overflow-hidden flex flex-col hover:border-[#004E47] transition"
                  >
                    <div className="aspect-square bg-[#E8F1EF] overflow-hidden relative">
                      <img
                        src={m.url}
                        alt={m.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="font-semibold text-xs text-[#191C1C] line-clamp-1">{m.name}</p>
                        <p className="text-[11px] text-[#3F4947]">{m.categoryHint}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof navigator !== "undefined" && navigator.clipboard && !m.url.startsWith("data:")) {
                            navigator.clipboard.writeText(m.url).catch(() => {});
                          }
                          showToast(`Selected "${m.name}"`);
                        }}
                        className="mt-2 w-full py-1.5 rounded-lg bg-white border border-[#BEC9C6] hover:bg-[#C9E6E0]/50 text-[11px] font-semibold text-[#004E47] cursor-pointer"
                      >
                        Copy Asset Path
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 3: CATEGORY MANAGEMENT (Stitch Design) */}
          {currentMenu === "categories" && (
            <div className="bg-white rounded-xl border border-[#BEC9C6] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                    Storefront Categories ({categories.length})
                  </h2>
                  <p className="text-xs text-[#3F4947] mt-0.5">
                    Update category cover imagery or add new aquarium departments. Changes appear immediately on `/` and `/shop`.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(true)}
                  className="inline-flex items-center gap-1.5 bg-[#123E46] hover:bg-[#17675F] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Category
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((c) => {
                  const count = products.filter((p) => p.category === c.slug).length;
                  return (
                    <div
                      key={c.slug}
                      className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] p-4 flex items-center gap-4 hover:border-[#004E47] transition"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#BEC9C6] bg-white shrink-0">
                        <img
                          src={c.image}
                          alt={c.name.en}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-[#191C1C] truncate">{c.name.en}</p>
                        <p className="text-xs text-[#3F4947] truncate">{c.name.te}</p>
                        <div className="flex items-center justify-between gap-2 mt-2">
                          <span className="text-[11px] font-mono font-semibold text-[#004E47] bg-[#C9E6E0]/70 px-2 py-0.5 rounded-full">
                            {count} items
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              openImageModal({
                                kind: "category",
                                id: c.slug,
                                title: c.name.en,
                                currentImage: c.image,
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#004E47] hover:underline cursor-pointer"
                          >
                            <Camera className="w-3.5 h-3.5" /> Change Image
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
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  { label: "Today's Revenue", val: formatPaise(todayRevenuePaise), sub: `${orders.length} orders`, tone: "text-[#123E46]" },
                  { label: "Waiting for Packing", val: String(ordersWaitingPacking), sub: "Pick lists ready", tone: "text-[#004E47]" },
                  { label: "Low-Stock Variants", val: String(lowStockVariants.length), sub: "≤ 4 units left", tone: "text-[#884C36]" },
                  { label: "Open DOA / Deaths", val: `${openDoaClaims} DOA • ${totalDeathsToday} vat`, sub: "Priority check", tone: "text-rose-700" },
                ].map((c) => (
                  <div key={c.label} className="bg-white rounded-xl border border-[#BEC9C6] p-4">
                    <p className="text-xs text-[#3F4947] font-semibold">{c.label}</p>
                    <p className={`text-xl font-extrabold mt-1 font-mono ${c.tone}`}>{c.val}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{c.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 space-y-3">
                  <h3 className="font-bold text-sm text-[#123E46]">Sales by Day (₹)</h3>
                  <div className="space-y-2">
                    {[
                      { day: "Mon", pct: 48, amt: "₹14,200" },
                      { day: "Tue", pct: 62, amt: "₹18,450" },
                      { day: "Wed", pct: 74, amt: "₹22,100" },
                      { day: "Thu", pct: 91, amt: "₹28,900" },
                    ].map((d) => (
                      <div key={d.day} className="space-y-1 text-xs">
                        <div className="flex justify-between font-semibold">
                          <span>{d.day}</span>
                          <span>{d.amt}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F0F6F5] overflow-hidden">
                          <div className="h-full bg-[#17675F] rounded-full" style={{ width: `${d.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 space-y-3">
                  <h3 className="font-bold text-sm text-[#123E46]">Top Categories</h3>
                  <div className="space-y-2.5 text-xs">
                    {[
                      { label: "Freshwater Fish", pct: 84 },
                      { label: "Filters & Pumps", pct: 68 },
                      { label: "Aquariums & Tanks", pct: 55 },
                      { label: "Aquatic Plants", pct: 49 },
                    ].map((cat) => (
                      <div key={cat.label} className="space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span>{cat.label}</span>
                          <span>{cat.pct}% share</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F0F6F5] overflow-hidden">
                          <div className="h-full bg-[#004E47] rounded-full" style={{ width: `${cat.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 space-y-3">
                  <h3 className="font-bold text-sm text-[#123E46]">Top Species</h3>
                  <div className="space-y-2.5 text-xs">
                    {[
                      { name: "Neon Tetra", units: "184 sold" },
                      { name: "Halfmoon Betta", units: "67 sold" },
                      { name: "Red Cherry Shrimp", units: "145 sold" },
                      { name: "Ocellaris Clownfish", units: "29 sold" },
                    ].map((sp) => (
                      <div key={sp.name} className="flex items-center justify-between p-2 rounded-xl bg-[#F7FBFA]">
                        <span className="font-bold text-[#123E46]">{sp.name}</span>
                        <span className="text-[#004E47] font-semibold">{sp.units}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 5: LIVESTOCK QUARANTINE & BATCHES (Stitch Table) */}
          {currentMenu === "livestock" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                    Livestock Quarantine Batches ({batches.length})
                  </h2>
                  <p className="text-xs text-[#3F4947]">
                    14-Day Quarantine Policy: No batch goes live on the storefront until mortality stabilizes and Livestock Manager approves.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBatchModalOpen(true)}
                    className="inline-flex items-center gap-1.5 bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold px-4 py-2 rounded-full cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Log Quarantine Batch
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        "livestock-batches.csv",
                        ["Batch", "Species", "Vat Location", "Received", "Deaths", "Health Status", "Approved"],
                        batches.map((b) => [
                          b.batchCode,
                          b.speciesName,
                          b.tankLocation,
                          b.quantityReceived,
                          b.mortalityCount,
                          b.healthStatus,
                          b.approvedToSell ? "Yes" : "No",
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 bg-[#123E46] text-white text-xs font-semibold px-4 py-2 rounded-full cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                      <th className="py-3.5 px-4">Batch &amp; Species</th>
                      <th className="py-3.5 px-4">Quarantine Bay</th>
                      <th className="py-3.5 px-4">Day</th>
                      <th className="py-3.5 px-4">Live / Mortality</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8F1EF]">
                    {batches.map((b) => {
                      const liveCount = Math.max(0, b.quantityReceived - b.mortalityCount);
                      const statusBadge = b.approvedToSell
                        ? "bg-[#B5DED7] text-[#123E46]"
                        : b.healthStatus === "Treatment"
                        ? "bg-[#FFDAD6] text-[#93000A]"
                        : "bg-[#FFDBCF] text-[#52220F]";
                      const statusText = b.approvedToSell
                        ? "Approved for Sale"
                        : b.healthStatus === "Treatment"
                        ? "Treatment"
                        : "In Quarantine";
                      return (
                        <tr key={b.id} className="hover:bg-[#F7FBFA] transition">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={b.image ?? "/images/betta-fish.jpg"}
                                alt={b.speciesName}
                                className="w-12 h-12 rounded-lg object-cover border border-[#BEC9C6] bg-[#F0F6F5] shrink-0"
                              />
                              <div>
                                <p className="font-semibold text-[#191C1C] leading-snug">{b.speciesName}</p>
                                <p className="text-xs font-mono text-[#3F4947]">
                                  {b.batchCode} • {b.supplier}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold text-[#191C1C]">
                            {b.tankLocation}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-[#123E46] tabular-nums">
                            {b.quarantineDay ?? 14}/14
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                            <span className="text-[#17675F] font-semibold">{liveCount} live</span>
                            <span className="mx-1.5 text-slate-400">•</span>
                            <span className="text-[#BA1A1A] font-semibold">{b.mortalityCount} dead</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusBadge}`}>
                              {statusText}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleRecordMortality(b.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#BEC9C6] bg-white hover:bg-[#FFDAD6]/40 text-[#191C1C] text-xs font-semibold cursor-pointer"
                              >
                                <Skull className="w-3.5 h-3.5 text-[#BA1A1A]" /> Log Death
                              </button>
                              {!b.approvedToSell ? (
                                <button
                                  type="button"
                                  onClick={() => handleApproveBatch(b.id)}
                                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" /> Approve
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#C9E6E0]/70 text-[#004E47] text-xs font-semibold">
                                  <ShieldCheck className="w-3.5 h-3.5" /> Live
                                </span>
                              )}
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

          {/* VIEW 6: INVENTORY & SUPPLIERS (Stitch Stock Levels, Suppliers & Purchase Orders) */}
          {currentMenu === "inventory" && (
            <div className="space-y-6">
              {/* Inventory KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Total Active SKUs</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      {allInventorySkus.length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center">
                    <Boxes className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Low Stock Alerts</p>
                    <p className="text-2xl font-bold text-[#BA1A1A] font-mono tabular-nums mt-0.5">
                      {lowStockVariants.length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#FFDAD6] text-[#93000A] flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Verified Suppliers</p>
                    <p className="text-2xl font-bold text-[#17675F] font-mono tabular-nums mt-0.5">
                      {SUPPLIERS_LIST.length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0]/70 text-[#17675F] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Open Purchase Orders</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      {openPurchaseOrdersCount}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#E8F1EF] text-[#123E46] flex items-center justify-center">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Sub-Navigation Pills: Stock Levels | Suppliers | Purchase Orders */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#BEC9C6] p-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "stock", label: `Stock Levels (${allInventorySkus.length})` },
                      { id: "suppliers", label: `Suppliers (${SUPPLIERS_LIST.length})` },
                      { id: "pos", label: `Purchase Orders (${purchaseOrders.length})` },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setInvTab(t.id)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        invTab === t.id
                          ? "bg-[#123E46] text-white"
                          : "bg-[#F0F6F5] text-[#191C1C] hover:bg-[#C9E6E0]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {invTab === "stock" && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setStockFilter("all")}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        stockFilter === "all"
                          ? "bg-[#004E47] text-white"
                          : "bg-[#F0F6F5] text-[#191C1C]"
                      }`}
                    >
                      All SKUs
                    </button>
                    <button
                      type="button"
                      onClick={() => setStockFilter("low")}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        stockFilter === "low"
                          ? "bg-[#004E47] text-white"
                          : "bg-[#F0F6F5] text-[#191C1C]"
                      }`}
                    >
                      Low Stock Only ({lowStockVariants.length})
                    </button>
                  </div>
                )}
              </div>

              {/* SUB-TAB 1: STOCK LEVELS TABLE + STOCK MOVEMENT LEDGER */}
              {invTab === "stock" && (
                <div className="space-y-6">
                  <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                      <h2 className="font-headline font-bold text-base sm:text-lg text-[#191C1C]">
                        Warehouse Stock Levels
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          exportCsv(
                            "warehouse-stock-levels.csv",
                            ["SKU", "Product", "Variant", "Category", "On Hand", "Reorder At", "Unit Price (INR)"],
                            allInventorySkus.map(({ product: p, variant: v, catName }) => [
                              v.sku,
                              p.name.en,
                              v.label,
                              catName,
                              v.stock,
                              4,
                              v.pricePaise / 100,
                            ])
                          )
                        }
                        className="inline-flex items-center gap-1.5 bg-[#123E46] text-white text-xs font-semibold px-3.5 py-2 rounded-full cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Stock CSV
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                            <th className="py-3 px-4">SKU &amp; Product</th>
                            <th className="py-3 px-4">Category</th>
                            <th className="py-3 px-4">On Hand</th>
                            <th className="py-3 px-4">Reorder At</th>
                            <th className="py-3 px-4">Selling Price</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8F1EF]">
                          {allInventorySkus
                            .filter(({ variant: v }) => (stockFilter === "low" ? v.stock <= 4 : true))
                            .map(({ product: p, variant: v, catName }) => {
                              const isLow = v.stock <= 4;
                              return (
                                <tr key={`${p.id}-${v.id}`} className="hover:bg-[#F7FBFA]">
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3">
                                      <img
                                        src={p.images[0]}
                                        alt={p.name.en}
                                        className="w-10 h-10 rounded-lg object-cover border border-[#BEC9C6] shrink-0"
                                      />
                                      <div>
                                        <p className="font-semibold text-[#191C1C] leading-snug">
                                          {p.name.en} <span className="text-xs font-normal text-[#3F4947]">({v.label})</span>
                                        </p>
                                        <p className="font-mono text-xs text-[#3F4947]">{v.sku}</p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-xs text-[#3F4947]">{catName}</td>
                                  <td className="py-3 px-4 font-mono font-bold text-[#191C1C] tabular-nums">
                                    {v.stock}
                                  </td>
                                  <td className="py-3 px-4 font-mono text-xs text-[#3F4947] tabular-nums">4</td>
                                  <td className="py-3 px-4 font-mono font-semibold text-[#123E46] tabular-nums">
                                    {formatPaise(v.pricePaise)}
                                  </td>
                                  <td className="py-3 px-4">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                        isLow
                                          ? "bg-[#FFDAD6] text-[#93000A]"
                                          : "bg-[#C9E6E0] text-[#123E46]"
                                      }`}
                                    >
                                      {isLow ? "Low Stock" : "Healthy"}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => handleRestockVariant(p.id, v.id, v.sku)}
                                      className="px-3 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                                    >
                                      +10 Restock
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Stock Movement Ledger (Phase 1 PDF Tab 5) */}
                  <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-extrabold text-base text-[#123E46]">
                        Stock Movement Ledger
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          exportCsv(
                            "stock-movements.csv",
                            ["Date", "SKU/Batch", "Type", "Qty", "By", "Note"],
                            movements.map((m) => [m.date, m.sku, m.type, m.qty, m.by, m.note])
                          )
                        }
                        className="inline-flex items-center gap-1.5 bg-[#123E46] text-white text-xs font-bold px-3.5 py-2 rounded-full cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Movements CSV
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-[#F0F6F5] text-[#3F4947] uppercase text-[11px]">
                          <tr>
                            <th className="p-3">Time</th>
                            <th className="p-3">SKU / Batch</th>
                            <th className="p-3">Type</th>
                            <th className="p-3">Change</th>
                            <th className="p-3">Staff / System</th>
                            <th className="p-3">Note</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8F1EF]">
                          {movements.map((m) => (
                            <tr key={m.id}>
                              <td className="p-3 text-xs text-slate-500">{m.date}</td>
                              <td className="p-3 font-mono text-xs font-bold">{m.sku}</td>
                              <td className="p-3 text-xs">{m.type}</td>
                              <td className={`p-3 font-bold ${m.qty < 0 ? "text-rose-600" : "text-emerald-700"}`}>
                                {m.qty > 0 ? `+${m.qty}` : m.qty}
                              </td>
                              <td className="p-3 text-xs">{m.by}</td>
                              <td className="p-3 text-xs text-slate-600">{m.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: VERIFIED SUPPLIERS */}
              {invTab === "suppliers" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                  {SUPPLIERS_LIST.map((sup) => (
                    <article
                      key={sup.id}
                      className="bg-white border border-[#BEC9C6] rounded-xl p-5 flex flex-col justify-between gap-4 h-full"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#17675F] uppercase">
                            {sup.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] text-[11px] font-semibold whitespace-nowrap">
                            {sup.leadTime}
                          </span>
                        </div>
                        <h3 className="font-headline font-bold text-base text-[#191C1C]">
                          {sup.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#3F4947]">{sup.specialty}</p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#E8F1EF]">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-[#3F4947]">{sup.terms}</span>
                          <span className="font-mono text-[#191C1C] tabular-nums">{sup.contact}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCreatePo(sup.name)}
                          className="w-full py-2 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                        >
                          Create Purchase Order
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* SUB-TAB 3: PURCHASE ORDERS */}
              {invTab === "pos" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <div>
                      <h2 className="font-headline font-bold text-base sm:text-lg text-[#191C1C]">
                        Purchase Orders ({purchaseOrders.length})
                      </h2>
                      <p className="text-xs text-[#3F4947]">Supplier Intake &amp; GST Invoices</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">PO Number</th>
                          <th className="py-3 px-4">Supplier</th>
                          <th className="py-3 px-4">Line Items</th>
                          <th className="py-3 px-4">Order Total</th>
                          <th className="py-3 px-4">ETA</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {purchaseOrders.map((po) => {
                          const isReceived = po.status === "Received";
                          return (
                            <tr key={po.id} className="hover:bg-[#F7FBFA]">
                              <td className="py-3 px-4 font-mono font-bold text-[#123E46]">{po.id}</td>
                              <td className="py-3 px-4 font-semibold text-[#191C1C]">{po.supplier}</td>
                              <td className="py-3 px-4 text-xs text-[#3F4947]">{po.items}</td>
                              <td className="py-3 px-4 font-mono font-bold text-[#123E46] tabular-nums">
                                ₹{po.totalRupees.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4 text-xs text-[#3F4947]">{po.eta}</td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                    isReceived
                                      ? "bg-[#C9E6E0] text-[#123E46]"
                                      : "bg-[#FFDBCF] text-[#52220F]"
                                  }`}
                                >
                                  {po.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                {isReceived ? (
                                  <span className="text-xs font-semibold text-[#17675F]">Logged</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkPoReceived(po.id)}
                                    className="px-3 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Mark Received
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 7: ORDERS & OXYGEN PACKING STATION (Stitch Table + Checklist) */}
          {currentMenu === "orders" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                  <div>
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      Orders &amp; Oxygen Packing Queue
                    </h2>
                    <p className="text-xs text-[#3F4947]">
                      Mark orders as Oxygen Packed before courier dispatch; actions sync directly with customer tracking.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast("Printed: LIVE FISH, THIS SIDE UP + Packing Slip")}
                    className="inline-flex items-center gap-1.5 bg-[#004E47] text-white text-xs font-semibold px-4 py-2 rounded-full cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print LIVE FISH Label
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                        <th className="py-3.5 px-4">Order ID</th>
                        <th className="py-3.5 px-4">Customer &amp; City</th>
                        <th className="py-3.5 px-4">Items</th>
                        <th className="py-3.5 px-4">Total (₹)</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8F1EF]">
                      {orders.map((o) => {
                        const isWaitingPack = o.status === "Confirmed" || o.status === "In packing";
                        const isPackedOrDone = o.status === "Packed" || o.status === "Shipped" || o.status === "Delivered";
                        const statusPill = isWaitingPack
                          ? "bg-[#FFDBCF] text-[#52220F]"
                          : isPackedOrDone
                          ? "bg-[#C9E6E0] text-[#123E46]"
                          : "bg-[#FFDAD6] text-[#93000A]";
                        const statusLabel = o.status === "Packed" ? "Oxygen Packed" : o.status;
                        return (
                          <tr key={o.id} className="hover:bg-[#F7FBFA]">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#123E46]">
                              #{o.id}
                            </td>
                            <td className="py-3.5 px-4 text-xs sm:text-sm text-[#191C1C]">
                              {o.address.fullName} • {o.address.city}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#3F4947]">
                              {o.items.map((it) => `${it.quantity}× ${it.name.en}`).join(", ")}
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-[#123E46] tabular-nums">
                              {formatPaise(o.totalPaise)}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusPill}`}>
                                {statusLabel}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              {isWaitingPack ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    markOrderPacked(o.id);
                                    addAudit(`Marked order #${o.id} as Oxygen Packed`);
                                  }}
                                  className="px-3.5 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Mark Packed
                                </button>
                              ) : (
                                <span className="text-xs font-semibold text-[#17675F]">
                                  {statusLabel}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 space-y-4">
                <h3 className="font-extrabold text-base text-[#123E46]">
                  Packing Station Checklist (Mobile-Ready)
                </h3>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {Object.entries(packingChecklist).map(([label, checked]) => (
                    <label
                      key={label}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm font-semibold cursor-pointer ${
                        checked ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-[#F7FBFA] border-[#BEC9C6]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setPackingChecklist((prev) => ({ ...prev, [label]: !prev[label] }))
                        }
                        className="accent-emerald-700"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F7FBFA] border border-[#BEC9C6]">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Camera className="w-4 h-4 text-[#004E47]" />
                    <span>Packing Photo Evidence: <strong>{packingPhotoName}</strong></span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0]?.name;
                      if (f) {
                        setPackingPhotoName(f);
                        setPackingChecklist((prev) => ({ ...prev, "Packing photo saved": true }));
                      }
                    }}
                    className="text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* VIEW 7B: DOA CLAIMS & REFUNDS (Stitch 2-Column Cards) */}
          {currentMenu === "doa" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                    Dead-on-Arrival (DOA) Claims &amp; Refunds ({doaOrders.length})
                  </h2>
                  <p className="text-xs text-[#3F4947]">
                    Review 2-hour unboxing photo/video evidence and approve instant refunds or store credits.
                  </p>
                </div>
              </div>

              {doaOrders.length === 0 ? (
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-10 text-center text-sm text-[#3F4947]">
                  No DOA claims currently queued.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {doaOrders.map((o) => {
                    const claim = o.doaClaim!;
                    const firstItem = o.items[0];
                    const amountPaise = claim.claimAmountPaise ?? o.totalPaise;
                    const isApproved = claim.status === "Approved";
                    return (
                      <article
                        key={o.id}
                        className="bg-white rounded-xl border border-[#BEC9C6] p-5 flex flex-col gap-4 justify-between"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={firstItem?.image ?? "/images/neon-tetra.svg"}
                              alt={firstItem?.name.en ?? "DOA Item"}
                              className="w-14 h-14 rounded-lg object-cover border border-[#BEC9C6] bg-[#F0F6F5] shrink-0"
                            />
                            <div className="min-w-0">
                              <h3 className="font-title font-bold text-sm sm:text-base text-[#191C1C] truncate">
                                {claim.id} • #{o.id}
                              </h3>
                              <p className="text-xs text-[#3F4947]">
                                {o.address.fullName} ({o.address.city})
                              </p>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-base sm:text-lg text-[#123E46] tabular-nums shrink-0">
                            {formatPaise(amountPaise)}
                          </span>
                        </div>

                        <div className="text-xs sm:text-sm text-[#3F4947] space-y-1.5">
                          <p className="font-semibold text-[#191C1C]">
                            {firstItem?.name.en} — <span className="font-normal text-[#3F4947]">{claim.notes}</span>
                          </p>
                          <p className="text-xs font-mono text-[#004E47]">
                            Evidence: {claim.mediaName} • Requested: {claim.resolution}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E8F1EF]">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              isApproved
                                ? "bg-[#C9E6E0] text-[#004E47]"
                                : "bg-[#FFDBCF] text-[#52220F]"
                            }`}
                          >
                            {isApproved ? "Refund Approved" : "Pending Review"}
                          </span>

                          {!isApproved ? (
                            <button
                              type="button"
                              onClick={() => {
                                approveDoaClaim(o.id);
                                addAudit(`Approved DOA refund for ${claim.id} (Order #${o.id})`);
                              }}
                              className="px-4 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                            >
                              Approve Refund
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#17675F]">
                              <CheckCircle2 className="w-4 h-4" /> Settled
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VIEW 8: GST & FINANCIAL LEDGER (Stitch HSN Slabs, Payouts & DOA Refund Ledger) */}
          {currentMenu === "finance" && (
            <div className="space-y-6">
              {/* Financial KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Monthly Gross Revenue</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      ₹4,86,420
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Net GST Payable</p>
                    <p className="text-2xl font-bold text-[#17675F] font-mono tabular-nums mt-0.5">
                      ₹41,280
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0]/70 text-[#17675F] flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Razorpay Settled</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      ₹4,32,190
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#E8F1EF] text-[#123E46] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">DOA Credit Notes</p>
                    <p className="text-2xl font-bold text-[#6C3521] font-mono tabular-nums mt-0.5">
                      ₹3,450
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#FFDBCF] text-[#6C3521] flex items-center justify-center">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Financial Sub-Navigation Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#BEC9C6] p-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "gst", label: `GST & Tax Ledger (${gstInvoices.length})` },
                      { id: "payouts", label: `Payouts & Settlements (${payouts.length})` },
                      { id: "refunds", label: `DOA Refund Ledger (${doaCreditNotes.length})` },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFinTab(t.id)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        finTab === t.id
                          ? "bg-[#123E46] text-white"
                          : "bg-[#F0F6F5] text-[#191C1C] hover:bg-[#C9E6E0]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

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
                  className="inline-flex items-center gap-1.5 bg-[#123E46] text-white text-xs font-semibold px-3.5 py-2 rounded-full cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export GST CSV
                </button>
              </div>

              {/* SUB-TAB 1: GST & TAX LEDGER */}
              {finTab === "gst" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      HSN Tax Slab Summary
                    </h2>
                    <span className="text-xs font-mono text-[#3F4947]">
                      December 2026 • GSTIN 32AABCS1429Q1Z4
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                    {[
                      {
                        hsn: "HSN 0301 • 0% Exempt",
                        badge: "Live Fish & Plants",
                        taxable: "₹1,92,400",
                        taxLabel: "CGST + SGST",
                        taxVal: "₹0",
                      },
                      {
                        hsn: "HSN 2309 • 12% GST",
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
                        className="bg-white border border-[#BEC9C6] rounded-xl p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#17675F]">{slab.hsn}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] text-[11px] font-semibold whitespace-nowrap">
                            {slab.badge}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs text-[#3F4947]">Taxable Sales</span>
                          <span className="font-mono font-bold text-lg text-[#123E46] tabular-nums">
                            {slab.taxable}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[#E8F1EF] text-xs">
                          <span className="text-[#3F4947]">{slab.taxLabel}</span>
                          <span className="font-mono font-semibold text-[#191C1C] tabular-nums">
                            {slab.taxVal}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Invoice ID</th>
                          <th className="py-3 px-4">Customer / State</th>
                          <th className="py-3 px-4">Taxable Value</th>
                          <th className="py-3 px-4">GST Amount</th>
                          <th className="py-3 px-4">Total</th>
                          <th className="py-3 px-4">Filing Status</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {gstInvoices.map((inv) => {
                          const isVerified = inv.status === "Verified";
                          return (
                            <tr key={inv.id} className="hover:bg-[#F7FBFA]">
                              <td className="py-3 px-4 font-mono font-bold text-[#123E46]">{inv.id}</td>
                              <td className="py-3 px-4 text-xs sm:text-sm text-[#191C1C]">{inv.customer}</td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[#191C1C]">
                                ₹{inv.taxable.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[#3F4947]">
                                ₹{inv.gst.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4 font-mono font-bold tabular-nums text-[#123E46]">
                                ₹{inv.total.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                    isVerified
                                      ? "bg-[#C9E6E0] text-[#123E46]"
                                      : "bg-[#FFDBCF] text-[#52220F]"
                                  }`}
                                >
                                  {inv.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                {isVerified ? (
                                  <span className="text-xs font-semibold text-[#17675F]">Ready</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleVerifyInvoice(inv.id)}
                                    className="px-3.5 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Verify
                                  </button>
                                )}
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
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      Gateway Payouts &amp; Settlements
                    </h2>
                    <span className="text-xs text-[#3F4947]">Razorpay • T+2 Settlement Cycle</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Batch ID</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Gross Capture</th>
                          <th className="py-3 px-4">Gateway Fee</th>
                          <th className="py-3 px-4">Net Settled</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {payouts.map((p) => {
                          const isRecon = p.status === "Reconciled";
                          return (
                            <tr key={p.id} className="hover:bg-[#F7FBFA]">
                              <td className="py-3 px-4 font-mono font-bold text-[#123E46]">{p.id}</td>
                              <td className="py-3 px-4 text-xs sm:text-sm text-[#3F4947]">{p.date}</td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[#191C1C]">
                                ₹{p.gross.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[#3F4947]">
                                ₹{p.fee.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4 font-mono font-bold tabular-nums text-[#17675F]">
                                ₹{p.net.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                    isRecon
                                      ? "bg-[#C9E6E0] text-[#123E46]"
                                      : "bg-[#FFDBCF] text-[#52220F]"
                                  }`}
                                >
                                  {p.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                {isRecon ? (
                                  <span className="text-xs font-semibold text-[#17675F]">Matched</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleReconcilePayout(p.id)}
                                    className="px-3.5 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Reconcile
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: DOA REFUND LEDGER */}
              {finTab === "refunds" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      DOA Credit Notes &amp; Refunds
                    </h2>
                    <span className="text-xs text-[#3F4947]">Livestock Guarantee Adjustments</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Credit Note</th>
                          <th className="py-3 px-4">Order &amp; Claim</th>
                          <th className="py-3 px-4">Reason</th>
                          <th className="py-3 px-4">Refund Amount</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {doaCreditNotes.map((r) => {
                          const isSettled = r.status === "Settled";
                          return (
                            <tr key={r.id} className="hover:bg-[#F7FBFA]">
                              <td className="py-3 px-4 font-mono font-bold text-[#123E46]">{r.id}</td>
                              <td className="py-3 px-4 font-mono text-xs sm:text-sm text-[#191C1C]">
                                {r.order}
                              </td>
                              <td className="py-3 px-4 text-xs sm:text-sm text-[#3F4947]">{r.reason}</td>
                              <td className="py-3 px-4 font-mono font-bold tabular-nums text-[#6C3521]">
                                ₹{r.amount.toLocaleString("en-IN")}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                    isSettled
                                      ? "bg-[#C9E6E0] text-[#123E46]"
                                      : "bg-[#FFDBCF] text-[#52220F]"
                                  }`}
                                >
                                  {r.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                {isSettled ? (
                                  <span className="text-xs font-semibold text-[#17675F]">Completed</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleSettleCreditNote(r.id)}
                                    className="px-3.5 py-1.5 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Mark Settled
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 9: MARKETING & CRM (Stitch Promo Codes, Customer Segments & Stock/Care Alerts) */}
          {currentMenu === "marketing" && (
            <div className="space-y-6">
              {/* Marketing KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Active Promo Codes</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      {promoCodes.filter((p) => p.active).length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center">
                    <Tag className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Coupon Revenue (30d)</p>
                    <p className="text-2xl font-bold text-[#17675F] font-mono tabular-nums mt-0.5">
                      ₹1,24,800
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0]/70 text-[#17675F] flex items-center justify-center">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">CRM Subscribers</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      1,840
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#E8F1EF] text-[#123E46] flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Repeat Buyer Rate</p>
                    <p className="text-2xl font-bold text-[#6C3521] font-mono tabular-nums mt-0.5">
                      38.4%
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#FFDBCF] text-[#6C3521] flex items-center justify-center">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Sub-Navigation Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#BEC9C6] p-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "promos", label: `Promo Codes & Offers (${promoCodes.length})` },
                      { id: "segments", label: `Customer Segments (${crmSegments.length})` },
                      { id: "alerts", label: `Stock & Care Alerts (${careAlerts.length})` },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setMktTab(t.id)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        mktTab === t.id
                          ? "bg-[#123E46] text-white"
                          : "bg-[#F0F6F5] text-[#191C1C] hover:bg-[#C9E6E0]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUB-TAB 1: PROMO CODES & OFFERS */}
              {mktTab === "promos" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      Storefront Promo Codes
                    </h2>
                    <span className="text-xs text-[#3F4947]">Applied at Checkout</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Code</th>
                          <th className="py-3 px-4">Offer</th>
                          <th className="py-3 px-4">Min Order</th>
                          <th className="py-3 px-4">Redemptions</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {promoCodes.map((p) => (
                          <tr key={p.code} className="hover:bg-[#F7FBFA]">
                            <td className="py-3 px-4 font-mono font-bold text-[#123E46]">{p.code}</td>
                            <td className="py-3 px-4 text-xs sm:text-sm text-[#191C1C]">{p.offer}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-[#191C1C]">
                              ₹{p.minOrder.toLocaleString("en-IN")}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-[#3F4947]">{p.used}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                  p.active
                                    ? "bg-[#C9E6E0] text-[#123E46]"
                                    : "bg-[#F0F6F5] text-[#3F4947]"
                                }`}
                              >
                                {p.active ? "Active" : "Paused"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleTogglePromo(p.code)}
                                className="px-3.5 py-1.5 rounded-full bg-[#F0F6F5] hover:bg-[#B5DED7] text-[#191C1C] text-xs font-semibold cursor-pointer"
                              >
                                {p.active ? "Pause" : "Activate"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: CUSTOMER SEGMENTS */}
              {mktTab === "segments" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                  {crmSegments.map((seg) => (
                    <article
                      key={seg.id}
                      className="bg-white border border-[#BEC9C6] rounded-xl p-5 flex flex-col justify-between gap-4 h-full"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#17675F]">{seg.id}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                            {seg.members} buyers
                          </span>
                        </div>
                        <h3 className="font-headline font-bold text-base text-[#191C1C]">{seg.name}</h3>
                        <p className="text-xs sm:text-sm text-[#3F4947]">{seg.desc}</p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#E8F1EF]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#3F4947] font-semibold">Avg Order Value</span>
                          <span className="font-mono font-bold text-base text-[#123E46] tabular-nums">
                            ₹{seg.aov.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSendBroadcast(seg.name)}
                          className="w-full py-2 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs font-semibold cursor-pointer"
                        >
                          Send Broadcast
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* SUB-TAB 3: STOCK & CARE ALERTS */}
              {mktTab === "alerts" && (
                <div className="space-y-3">
                  {careAlerts.map((a) => (
                    <article
                      key={a.id}
                      className="bg-white border border-[#BEC9C6] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="font-headline font-bold text-base text-[#191C1C]">{a.title}</h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] text-[11px] font-semibold whitespace-nowrap">
                            {a.channel}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#17675F] tabular-nums">
                            {a.sent}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#3F4947]">{a.desc}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleCareAlert(a.id)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          a.active
                            ? "bg-[#004E47] hover:bg-[#17675F] text-white"
                            : "bg-[#F0F6F5] hover:bg-[#B5DED7] text-[#191C1C]"
                        }`}
                      >
                        {a.active ? "Enabled" : "Disabled"}
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW 9C: ANALYTICS & REPORTS (Stitch Sales, Livestock Health & Funnel) */}
          {currentMenu === "analytics" && (
            <div className="space-y-6">
              {/* Analytics KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Period Revenue</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      {activePeriodStats.rev}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Store Conversion</p>
                    <p className="text-2xl font-bold text-[#17675F] font-mono tabular-nums mt-0.5">
                      {activePeriodStats.conv}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0]/70 text-[#17675F] flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Quarantine Survival</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      97.8%
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#E8F1EF] text-[#123E46] flex items-center justify-center">
                    <Fish className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Avg Order Value</p>
                    <p className="text-2xl font-bold text-[#6C3521] font-mono tabular-nums mt-0.5">
                      {activePeriodStats.aov}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#FFDBCF] text-[#6C3521] flex items-center justify-center">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Analytics Sub-Navigation Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#BEC9C6] p-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "sales", label: "Sales & Revenue" },
                      { id: "livestock", label: "Livestock & DOA Health" },
                      { id: "funnel", label: "Customer Funnel" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setAnaTab(t.id)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        anaTab === t.id
                          ? "bg-[#123E46] text-white"
                          : "bg-[#F0F6F5] text-[#191C1C] hover:bg-[#C9E6E0]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      `analytics-${anaPeriod}.csv`,
                      ["Category", "Revenue (INR)", "Share (%)"],
                      activePeriodStats.cats.map((c) => [c.name, c.amount, c.pct])
                    )
                  }
                  className="inline-flex items-center gap-1.5 bg-[#123E46] text-white text-xs font-semibold px-3.5 py-2 rounded-full cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Report CSV
                </button>
              </div>

              {/* SUB-TAB 1: SALES & REVENUE */}
              {anaTab === "sales" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">Revenue by Category</h2>
                    <div className="flex items-center gap-1.5">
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
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                            anaPeriod === p.id
                              ? "bg-[#004E47] text-white"
                              : "bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#F0F6F5]"
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-[#BEC9C6] p-5 space-y-4">
                    {activePeriodStats.cats.map((c) => (
                      <div key={c.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                          <span className="text-[#191C1C]">{c.name}</span>
                          <span className="font-mono font-bold text-[#123E46] tabular-nums">
                            ₹{c.amount.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-[#F0F6F5] overflow-hidden">
                          <div
                            className="h-full bg-[#17675F] rounded-full transition-all duration-300"
                            style={{ width: `${c.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Top Performing SKU</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Units Sold</th>
                          <th className="py-3 px-4">Gross Revenue</th>
                          <th className="py-3 px-4">Margin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {ANALYTICS_TOP_SKUS.map((sku) => (
                          <tr key={sku.name} className="hover:bg-[#F7FBFA]">
                            <td className="py-3 px-4 font-semibold text-[#191C1C]">{sku.name}</td>
                            <td className="py-3 px-4 text-xs sm:text-sm text-[#3F4947]">{sku.cat}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-[#191C1C]">{sku.units}</td>
                            <td className="py-3 px-4 font-mono font-bold tabular-nums text-[#123E46]">
                              ₹{sku.rev.toLocaleString("en-IN")}
                            </td>
                            <td className="py-3 px-4 font-mono font-semibold tabular-nums text-[#17675F]">
                              {sku.margin}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: LIVESTOCK & DOA HEALTH */}
              {anaTab === "livestock" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      Livestock Survival &amp; DOA Rate
                    </h2>
                    <span className="text-xs text-[#3F4947]">14-Day Quarantine &amp; Transit Telemetry</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Quarantine Zone</th>
                          <th className="py-3 px-4">Batches Cleared</th>
                          <th className="py-3 px-4">14-Day Survival</th>
                          <th className="py-3 px-4">Transit DOA Rate</th>
                          <th className="py-3 px-4">Health Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {[
                          { zone: "Freshwater Community (FW-Bay 01–04)", cleared: 18, survival: "98.4%", doa: "0.6%", grade: "Optimal" },
                          { zone: "Marine Reef & Clowns (SW-Bay 01–02)", cleared: 9, survival: "96.2%", doa: "1.1%", grade: "Healthy" },
                          { zone: "Dwarf Shrimp & Snails (INV-Bay 01–02)", cleared: 14, survival: "98.9%", doa: "0.4%", grade: "Optimal" },
                        ].map((row) => (
                          <tr key={row.zone} className="hover:bg-[#F7FBFA]">
                            <td className="py-3 px-4 font-semibold text-[#191C1C]">{row.zone}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-[#191C1C]">{row.cleared}</td>
                            <td className="py-3 px-4 font-mono font-semibold tabular-nums text-[#17675F]">
                              {row.survival}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-[#191C1C]">{row.doa}</td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#C9E6E0] text-[#123E46] text-xs font-semibold whitespace-nowrap">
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
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      Storefront Conversion Funnel
                    </h2>
                    <span className="text-xs text-[#3F4947]">Last 30 Days • Desktop &amp; Mobile</span>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: "Storefront Sessions", val: "14,280 (100%)", pct: 100, color: "bg-[#123E46]" },
                      { label: "Product Detail Views", val: "6,426 (45.0%)", pct: 45, color: "bg-[#17675F]" },
                      { label: "Added to Cart", val: "1,490 (10.4%)", pct: 18, color: "bg-[#004E47]" },
                      { label: "Completed Orders", val: "488 (3.42%)", pct: 9, color: "bg-[#17675F]" },
                    ].map((step) => (
                      <div key={step.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                          <span className="text-[#191C1C]">{step.label}</span>
                          <span className="font-mono font-bold text-[#123E46] tabular-nums">
                            {step.val}
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-[#F0F6F5] overflow-hidden">
                          <div className={`h-full rounded-full ${step.color}`} style={{ width: `${step.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 9B: CONTENT EN / TE */}
          {currentMenu === "content" && (
            <div className="bg-white rounded-xl border border-[#BEC9C6] p-6 space-y-4">
              <h2 className="font-extrabold text-lg text-[#123E46]">
                Bilingual Content Editor (English &amp; Telugu Side-by-Side)
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Hero Headline (English)</label>
                  <input
                    type="text"
                    value={bannerEn}
                    onChange={(e) => setBannerEn(e.target.value)}
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Hero Headline (తెలుగు)</label>
                  <input
                    type="text"
                    value={bannerTe}
                    onChange={(e) => setBannerTe(e.target.value)}
                    className="w-full rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  addAudit("Updated bilingual Hero Headline copy (EN/TE)");
                  showToast("Bilingual content saved to staging");
                }}
                className="bg-[#004E47] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
              >
                Save Translation
              </button>
            </div>
          )}

          {/* VIEW 10: STAFF & PERMISSIONS (Stitch Directory, Matrix, Security Audit Log + Feature Switches) */}
          {currentMenu === "settings" && (
            <div className="space-y-6">
              {/* Staff & Security KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Active Staff</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      {staffMembers.filter((s) => s.active).length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Defined Roles</p>
                    <p className="text-2xl font-bold text-[#17675F] font-mono tabular-nums mt-0.5">
                      5
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#C9E6E0]/70 text-[#17675F] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">MFA Verified</p>
                    <p className="text-2xl font-bold text-[#123E46] font-mono tabular-nums mt-0.5">
                      {staffMembers.filter((s) => s.mfa !== "Pending Setup").length} / {staffMembers.length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#E8F1EF] text-[#123E46] flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#BEC9C6] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#3F4947]">Audit Events (24h)</p>
                    <p className="text-2xl font-bold text-[#6C3521] font-mono tabular-nums mt-0.5">
                      {auditLog.length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#FFDBCF] text-[#6C3521] flex items-center justify-center">
                    <Settings className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Staff & Settings Sub-Navigation Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#BEC9C6] p-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "staff", label: `Staff Directory (${staffMembers.length})` },
                      { id: "matrix", label: "Role Permissions" },
                      { id: "audit", label: `Security Audit Log (${auditLog.length})` },
                      { id: "switches", label: "Feature Switches" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStaffTab(t.id)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        staffTab === t.id
                          ? "bg-[#123E46] text-white"
                          : "bg-[#F0F6F5] text-[#191C1C] hover:bg-[#C9E6E0]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUB-TAB 1: STAFF DIRECTORY */}
              {staffTab === "staff" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">Team Accounts</h2>
                    <span className="text-xs text-[#3F4947]">Hyderabad Hub &amp; Remote Ops</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Staff Member</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">Assigned Zone</th>
                          <th className="py-3 px-4">MFA</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {staffMembers.map((s) => (
                          <tr key={s.id} className="hover:bg-[#F7FBFA]">
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#191C1C]">{s.name}</p>
                              <p className="font-mono text-xs text-[#3F4947]">{s.email}</p>
                            </td>
                            <td className="py-3 px-4 font-semibold text-xs sm:text-sm text-[#123E46]">
                              {s.role}
                            </td>
                            <td className="py-3 px-4 text-xs sm:text-sm text-[#3F4947]">{s.zone}</td>
                            <td className="py-3 px-4 text-xs font-semibold text-[#17675F]">{s.mfa}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                  s.active
                                    ? "bg-[#C9E6E0] text-[#123E46]"
                                    : "bg-[#FFDAD6] text-[#93000A]"
                                }`}
                              >
                                {s.active ? "Active" : "Suspended"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleToggleStaffStatus(s.id)}
                                className="px-3.5 py-1.5 rounded-full bg-[#F0F6F5] hover:bg-[#B5DED7] text-[#191C1C] text-xs font-semibold cursor-pointer"
                              >
                                {s.active ? "Suspend" : "Reactivate"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: ROLE PERMISSIONS MATRIX */}
              {staffTab === "matrix" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                      Module Permission Matrix
                    </h2>
                    <span className="text-xs text-[#3F4947]">Click a permission badge to toggle access</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Module Capability</th>
                          <th className="py-3 px-4 text-center">Owner</th>
                          <th className="py-3 px-4 text-center">Manager</th>
                          <th className="py-3 px-4 text-center">Aquarist</th>
                          <th className="py-3 px-4 text-center">Packer</th>
                          <th className="py-3 px-4 text-center">Accounts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {permissionMatrix.map((row, rIdx) => (
                          <tr key={row.cap} className="hover:bg-[#F7FBFA]">
                            <td className="py-3 px-4 font-semibold text-[#191C1C]">{row.cap}</td>
                            {row.perms.map((allowed, cIdx) => (
                              <td key={`${row.cap}-${cIdx}`} className="py-3 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePermission(rIdx, cIdx)}
                                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                                    allowed
                                      ? "bg-[#C9E6E0] text-[#123E46]"
                                      : "bg-[#F0F6F5] text-[#3F4947]"
                                  }`}
                                >
                                  {allowed ? "Allowed" : "Restricted"}
                                </button>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: SECURITY AUDIT LOG */}
              {staffTab === "audit" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8F1EF] flex flex-wrap items-center justify-between gap-2 bg-[#F7FBFA]">
                    <div>
                      <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                        Security Audit Log ({auditLog.length})
                      </h2>
                      <p className="text-xs text-[#3F4947]">Immutable Admin Event Stream</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        exportCsv(
                          "security-audit-log.csv",
                          ["Timestamp", "Actor", "Action"],
                          auditLog.map((e) => [e.at, e.actor, e.action])
                        )
                      }
                      className="inline-flex items-center gap-1.5 bg-[#123E46] text-white text-xs font-semibold px-3.5 py-2 rounded-full cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Audit CSV
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#BEC9C6] bg-[#F0F6F5] text-xs font-semibold uppercase tracking-wide text-[#3F4947]">
                          <th className="py-3 px-4">Timestamp</th>
                          <th className="py-3 px-4">Actor</th>
                          <th className="py-3 px-4">Action</th>
                          <th className="py-3 px-4">Event ID</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8F1EF]">
                        {auditLog.map((entry) => (
                          <tr key={entry.id} className="hover:bg-[#F7FBFA]">
                            <td className="py-3 px-4 font-mono text-xs text-[#3F4947] tabular-nums whitespace-nowrap">
                              {entry.at}
                            </td>
                            <td className="py-3 px-4 font-semibold text-xs sm:text-sm text-[#123E46] whitespace-nowrap">
                              {entry.actor}
                            </td>
                            <td className="py-3 px-4 text-xs sm:text-sm text-[#191C1C]">{entry.action}</td>
                            <td className="py-3 px-4 font-mono text-xs text-[#3F4947]">{entry.id}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: PHASE 1 / PHASE 2 FEATURE SWITCHES */}
              {staffTab === "switches" && (
                <div className="bg-white rounded-xl border border-[#BEC9C6] p-6 space-y-4">
                  <h2 className="font-extrabold text-lg text-[#123E46]">
                    Phase 1 / Phase 2 Feature Switches
                  </h2>
                  <p className="text-xs text-slate-500">
                    Keep Phase 2 features hidden until Phase 1 launch customers are onboarded (PDF Page 4 &amp; 10).
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {Object.entries(featureSwitches).map(([k, val]) => (
                      <label
                        key={k}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#F7FBFA] border border-[#BEC9C6] text-sm font-semibold cursor-pointer"
                      >
                        <span>{k}</span>
                        <input
                          type="checkbox"
                          checked={val}
                          onChange={() => {
                            setFeatureSwitches((prev) => ({ ...prev, [k]: !val }));
                            addAudit(`Toggled feature switch ${k} -> ${!val}`);
                          }}
                          className="accent-[#004E47]"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* MODAL 1: ADD / EDIT PRODUCT MODAL (Stitch Design) */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123E46]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#BEC9C6] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E8F1EF] flex items-center justify-between bg-[#F7FBFA]">
              <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                {productForm.editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close product modal"
                className="w-8 h-8 rounded-full hover:bg-[#E8F1EF] flex items-center justify-center text-[#3F4947] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                    Product Name (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.nameEn}
                    onChange={(e) => setProductForm((f) => ({ ...f, nameEn: e.target.value }))}
                    placeholder="e.g. Ultra-Clear Rimless 45L"
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                    Product Name (తెలుగు)
                  </label>
                  <input
                    type="text"
                    value={productForm.nameTe}
                    onChange={(e) => setProductForm((f) => ({ ...f, nameTe: e.target.value }))}
                    placeholder="Optional Telugu title"
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value as CategorySlug }))}
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">Availability</label>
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
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={productForm.priceRupees}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, priceRupees: Number(e.target.value) || 0 }))
                    }
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={productForm.mrpRupees}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, mrpRupees: Number(e.target.value) || 0 }))
                    }
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">Stock Units</label>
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
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                    Short Spec (Shown under title)
                  </label>
                  <input
                    type="text"
                    value={productForm.spec}
                    onChange={(e) => setProductForm((f) => ({ ...f, spec: e.target.value }))}
                    placeholder="e.g. 28L–38L • Freshwater • Peaceful"
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">SKU Code</label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="SLA-FISH-101"
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] p-4 space-y-3">
                <label className="block text-xs font-semibold text-[#191C1C]">
                  Product Image (Choose from Media Library or Upload)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl border border-[#BEC9C6] bg-white overflow-hidden shrink-0">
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
                      className="w-full rounded-lg border border-[#BEC9C6] bg-white px-3 py-2 text-xs focus:border-[#004E47] focus:outline-none"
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
                      className="block w-full text-xs text-[#3F4947]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#BEC9C6] text-xs sm:text-sm font-semibold text-[#191C1C] hover:bg-[#F0F6F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
                >
                  {productForm.editingId ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CHANGE / UPLOAD IMAGE MODAL (Stitch Design) */}
      {imageModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123E46]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-xl rounded-2xl border border-[#BEC9C6] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E8F1EF] flex items-center justify-between bg-[#F7FBFA]">
              <div>
                <h2 className="font-headline font-bold text-lg text-[#191C1C]">
                  {imageModalTarget.kind === "upload"
                    ? "Upload Photo to Media Library"
                    : `Change Image — ${imageModalTarget.title}`}
                </h2>
                <p className="text-xs text-[#3F4947]">
                  Upload a photo from your device or choose an existing store asset below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImageModalTarget(null)}
                aria-label="Close image modal"
                className="w-8 h-8 rounded-full hover:bg-[#E8F1EF] flex items-center justify-center text-[#3F4947] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              {/* Upload Zone */}
              <div className="rounded-xl border-2 border-dashed border-[#BEC9C6] bg-[#F7FBFA] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#C9E6E0] text-[#004E47] flex items-center justify-center shrink-0">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#191C1C]">Upload Image File</p>
                      <p className="text-xs text-[#3F4947]">JPG, PNG, SVG, or WebP from your computer</p>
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
                    className="text-xs text-[#3F4947] max-w-[220px]"
                  />
                </div>

                {pendingUploadUrl && (
                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E8F1EF]">
                    <img
                      src={pendingUploadUrl}
                      alt="Upload preview"
                      className="w-14 h-14 rounded-lg object-cover border border-[#BEC9C6] bg-white"
                    />
                    <input
                      type="text"
                      value={pendingUploadName}
                      onChange={(e) => setPendingUploadName(e.target.value)}
                      placeholder="Photo title (e.g. Red Discus Close-up)"
                      className="flex-1 min-w-[160px] rounded-lg border border-[#BEC9C6] bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyImageChoice(pendingUploadUrl, pendingUploadName)}
                      className="px-4 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold hover:bg-[#17675F] cursor-pointer"
                    >
                      {imageModalTarget.kind === "upload" ? "Save to Library" : "Use Uploaded Photo"}
                    </button>
                  </div>
                )}
              </div>

              {/* Media Library Grid Picker */}
              {imageModalTarget.kind !== "upload" && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#3F4947]">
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
                          className={`group text-left rounded-xl border overflow-hidden transition cursor-pointer ${
                            isCurrent
                              ? "border-[#004E47] ring-2 ring-[#004E47]"
                              : "border-[#BEC9C6] hover:border-[#004E47]"
                          }`}
                        >
                          <div className="aspect-square bg-[#F0F6F5] relative overflow-hidden">
                            <img
                              src={m.url}
                              alt={m.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                            />
                            {isCurrent && (
                              <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#004E47] text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <p className="p-1.5 text-[11px] font-medium text-[#191C1C] truncate bg-white">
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

      {/* MODAL 3: ADD CATEGORY MODAL */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123E46]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#BEC9C6] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8F1EF] flex items-center justify-between bg-[#F7FBFA]">
              <h2 className="font-headline font-bold text-lg text-[#191C1C]">Add New Category</h2>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                aria-label="Close category modal"
                className="w-8 h-8 rounded-full hover:bg-[#E8F1EF] flex items-center justify-center text-[#3F4947] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Category Name (EN) *
                </label>
                <input
                  type="text"
                  required
                  value={newCategoryNameEn}
                  onChange={(e) => setNewCategoryNameEn(e.target.value)}
                  placeholder="e.g. Nano Hardscape Stones"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                    Telugu Name
                  </label>
                  <input
                    type="text"
                    value={newCategoryNameTe}
                    onChange={(e) => setNewCategoryNameTe(e.target.value)}
                    placeholder="Optional తెలుగు"
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">Group</label>
                  <select
                    value={newCategoryGroup}
                    onChange={(e) => setNewCategoryGroup(e.target.value as CategoryGroup)}
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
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
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  placeholder="Dragon stone, Seiryu stone & driftwood layouts"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Cover Image
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={newCategoryImage}
                    alt="Category cover"
                    className="w-12 h-12 rounded-lg object-cover border border-[#BEC9C6]"
                  />
                  <select
                    value={newCategoryImage}
                    onChange={(e) => setNewCategoryImage(e.target.value)}
                    className="flex-1 rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-xs"
                  >
                    {mediaLibrary.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#BEC9C6] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#123E46] text-white text-xs font-semibold hover:bg-[#17675F] cursor-pointer"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL 4: LOG QUARANTINE BATCH MODAL */}
      {batchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123E46]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#BEC9C6] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8F1EF] flex items-center justify-between bg-[#F7FBFA]">
              <h2 className="font-headline font-bold text-lg text-[#191C1C]">Log Quarantine Batch</h2>
              <button
                type="button"
                onClick={() => setBatchModalOpen(false)}
                aria-label="Close batch modal"
                className="w-8 h-8 rounded-full hover:bg-[#E8F1EF] flex items-center justify-center text-[#3F4947] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Species Name *
                </label>
                <input
                  type="text"
                  required
                  value={newBatchSpecies}
                  onChange={(e) => setNewBatchSpecies(e.target.value)}
                  placeholder="e.g. Anubias Nana Tissue Culture"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                    Quarantine Bay
                  </label>
                  <input
                    type="text"
                    value={newBatchBay}
                    onChange={(e) => setNewBatchBay(e.target.value)}
                    placeholder="FW-Bay 03"
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                    Initial Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newBatchQty}
                    onChange={(e) => setNewBatchQty(Number(e.target.value) || 1)}
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">Supplier</label>
                <select
                  value={newBatchSupplier}
                  onChange={(e) => setNewBatchSupplier(e.target.value)}
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                >
                  {SUPPLIERS_LIST.map((sup) => (
                    <option key={sup.id} value={sup.name}>
                      {sup.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Species Thumbnail
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={newBatchImage}
                    alt="Batch preview"
                    className="w-12 h-12 rounded-lg object-cover border border-[#BEC9C6]"
                  />
                  <select
                    value={newBatchImage}
                    onChange={(e) => setNewBatchImage(e.target.value)}
                    className="flex-1 rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-xs"
                  >
                    {mediaLibrary.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#BEC9C6] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold hover:bg-[#17675F] cursor-pointer"
                >
                  Save Batch (Day 1/14)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL 5: INVITE STAFF MEMBER MODAL */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123E46]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#BEC9C6] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8F1EF] flex items-center justify-between bg-[#F7FBFA]">
              <h2 className="font-headline font-bold text-lg text-[#191C1C]">Invite Staff Member</h2>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                aria-label="Close invite modal"
                className="w-8 h-8 rounded-full hover:bg-[#E8F1EF] flex items-center justify-center text-[#3F4947] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInviteStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Arunima Sen"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="support@sealand.in"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Store Manager">Store Manager</option>
                    <option value="Aquarist">Aquarist</option>
                    <option value="Packing Staff">Packing Staff</option>
                    <option value="Accounts">Accounts</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                    Assigned Zone
                  </label>
                  <input
                    type="text"
                    value={inviteZone}
                    onChange={(e) => setInviteZone(e.target.value)}
                    placeholder="Quarantine Bay SW-02"
                    className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#BEC9C6] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold hover:bg-[#17675F] cursor-pointer"
                >
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL 6: CREATE PROMO CODE MODAL */}
      {promoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123E46]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#BEC9C6] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8F1EF] flex items-center justify-between bg-[#F7FBFA]">
              <h2 className="font-headline font-bold text-lg text-[#191C1C]">Create Promo Code</h2>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                aria-label="Close promo modal"
                className="w-8 h-8 rounded-full hover:bg-[#E8F1EF] flex items-center justify-center text-[#3F4947] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePromo} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Promo Code *
                </label>
                <input
                  type="text"
                  required
                  value={newPromoCode}
                  onChange={(e) => setNewPromoCode(e.target.value.toUpperCase())}
                  placeholder="e.g. MONSOON15"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono uppercase focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Offer Description *
                </label>
                <input
                  type="text"
                  required
                  value={newPromoOffer}
                  onChange={(e) => setNewPromoOffer(e.target.value)}
                  placeholder="e.g. 10% off Live Shrimp & Snails"
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1C] mb-1">
                  Minimum Order Value (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newPromoMinOrder}
                  onChange={(e) => setNewPromoMinOrder(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-[#BEC9C6] bg-[#F0F6F5] px-3 py-2 text-sm font-mono focus:bg-white focus:border-[#004E47] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#BEC9C6] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold hover:bg-[#17675F] cursor-pointer"
                >
                  Publish Promo Code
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
          className="fixed bottom-6 right-6 z-50 bg-[#123E46] text-white px-5 py-3 rounded-full shadow-xl border border-white/15 flex items-center gap-2 text-xs sm:text-sm font-label font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-[#B5DED7] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
