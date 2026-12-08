export type CategorySlug =
  | "freshwater-fish"
  | "marine-fish"
  | "corals-invertebrates"
  | "shrimp-snails"
  | "aquatic-plants"
  | "aquariums-tanks"
  | "filters-pumps"
  | "lighting"
  | "heaters-chillers"
  | "air-pumps-co2"
  | "substrate-decor"
  | "fish-food"
  | "water-care-medicines"
  | "test-kits"
  | "pond-supplies"
  | "cleaning-tools"
  | "aquarium-services"
  | (string & {});

export interface MediaLibraryItem {
  id: string;
  name: string;
  url: string;
  categoryHint?: string;
  addedAt: string;
}

export type CategoryGroup =
  | "livestock"
  | "plant"
  | "equipment"
  | "food"
  | "medicine"
  | "service";

export interface CategoryItem {
  slug: CategorySlug;
  group: CategoryGroup;
  name: string;
  description: string;
  image: string;
  accentColor: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  mrpPaise: number;
  pricePaise: number;
  stock: number;
  weightGrams?: number;
  tankLitresIncluded?: number;
}

export interface SpeciesCareProfile {
  commonName: string;
  scientificName: string;
  family: string;
  waterType: "Freshwater" | "Marine" | "Brackish";
  origin: "Captive-Bred" | "Wild-Caught";
  adultSizeCm: number;
  minTankLitres: number;
  tempRange: string;
  pHRange: string;
  hardness: string;
  diet: string;
  temperament: "Peaceful" | "Semi-Aggressive" | "Aggressive";
  careLevel: "Beginner" | "Intermediate" | "Expert";
  lifespan: string;
  groupSize: string;
  reefSafe: "Yes" | "No" | "N/A";
  legalStatus: "Allowed" | "Restricted" | "Prohibited";
  colour: string;
  compatibleWith: string[];
  cautionWith: string[];
  incompatibleWith: string[];
}

export interface EquipmentSpecs {
  suitableTankSize: string;
  tankLitresIncluded?: number;
  flowRateLph?: string;
  powerWatts?: string;
  warranty: string;
  dimensions: string;
  manualTitle: string;
  installationGuide: string[];
}

export interface PlantSpecs {
  lightNeeds: "Low" | "Medium" | "High";
  co2Needs: "Not Required" | "Recommended" | "Required";
  growthRate: "Slow" | "Moderate" | "Fast";
  placement: string;
}

export interface FoodSpecs {
  weight: string;
  ingredients: string;
  feedingGuide: string;
}

export interface MedicineSpecs {
  useCase: string;
  dosage: string;
  notReturnableOnceOpened: true;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  verifiedPurchase: boolean;
  title: string;
  comment: string;
  photo?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  category: CategorySlug;
  brand: string;
  taxClassHsn: string;
  gstRatePercent: number;
  status: "Active" | "Draft" | "Pending review" | "Suppressed";
  flags: {
    isLiveAnimal: boolean;
    isPerishable: boolean;
    hasWarranty: boolean;
    isBestSeller?: boolean;
    isFreshArrival?: boolean;
    isStarterKit?: boolean;
    isOffer?: boolean;
  };
  images: string[];
  hasVideo?: boolean;
  batchCode?: string;
  quarantineClearedDate?: string;
  variants: ProductVariant[];
  species?: SpeciesCareProfile;
  equipment?: EquipmentSpecs;
  plant?: PlantSpecs;
  food?: FoodSpecs;
  medicine?: MedicineSpecs;
  tags: string[];
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  unitPricePaiseAtAdd: number;
}

export interface TankProfile {
  id: string;
  name: string;
  litres: number;
  waterType: "Freshwater" | "Marine" | "Planted" | "Brackish";
  setupDate: string;
  equipment: string;
  currentLivestock: string;
}

export interface CustomerAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export type OrderStatus =
  | "Placed"
  | "Confirmed"
  | "In packing"
  | "Packed"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "DOA claimed"
  | "Returned";

export type PaymentMethod =
  | "UPI"
  | "Card (Razorpay)"
  | "Net Banking"
  | "Wallet"
  | "Cash on Delivery";

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  sku: string;
  quantity: number;
  unitPricePaise: number;
  isLiveAnimal: boolean;
  isMedicine: boolean;
  image: string;
}

export interface DoaClaim {
  id: string;
  submittedAt: string;
  resolution: "Replacement" | "Store Credit" | "Refund";
  status: "Under Review" | "Approved" | "Rejected";
  notes: string;
  mediaName: string;
  claimAmountPaise?: number;
  supplierFaultTagged?: boolean;
}

export interface ReturnRequest {
  id: string;
  submittedAt: string;
  reason: string;
  status: "Requested" | "Approved" | "Rejected" | "Completed";
  photoName: string;
  refundAmountPaise?: number;
  adminNotes?: string;
}

export interface CustomerOrder {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  status: OrderStatus;
  hasLiveAnimal: boolean;
  paymentMethod: PaymentMethod;
  customerEmail?: string;
  appliedCouponCode?: string;
  address: CustomerAddress;
  orderNote?: string;
  items: OrderItemSnapshot[];
  subtotalPaise: number;
  discountPaise: number;
  gstPaise: number;
  packingChargePaise: number;
  totalPaise: number;
  statusHistory: { status: OrderStatus; at: string; by: string }[];
  doaClaim?: DoaClaim;
  returnRequest?: ReturnRequest;
}

export interface WishlistGroup {
  id: string;
  name: string;
  productIds: string[];
}

export interface BeginnerGuide {
  id: string;
  slug: string;
  readMinutes: number;
  level: "Beginner" | "Essential" | "Health" | "Daily Care" | "Maintenance";
  title: string;
  summary: string;
  sections: {
    heading: string;
    body: string;
  }[];
}

export interface LivestockBatch {
  id: string;
  batchCode: string;
  speciesName: string;
  scientificName: string;
  supplier: string;
  arrivalDate: string;
  arrivalCondition: string;
  quantityReceived: number;
  mortalityCount: number;
  quarantineStart: string;
  quarantineEnd: string;
  healthStatus: "Quarantine" | "Treatment" | "Healthy" | "Sold out";
  tankLocation: string;
  sizeGrades: string;
  approvedToSell: boolean;
  image?: string;
  quarantineDay?: number;
}

export type CouponDiscountType = "percentage" | "flat" | "free_shipping";
export type CouponScopeType = "all" | "categories" | "products";

export interface CouponRule {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: number;
  maxDiscountRupees: number;
  minOrderRupees: number;
  scopeType: CouponScopeType;
  categorySlugs: CategorySlug[];
  productIds: string[];
  excludeLiveAnimals: boolean;
  firstOrderOnly: boolean;
  autoApply: boolean;
  usageLimit: number;
  perCustomerLimit: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  active: boolean;
}
