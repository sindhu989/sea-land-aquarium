import type { BeginnerGuide } from "@/types/aquarium";

export const BEGINNER_GUIDES: BeginnerGuide[] = [
  {
    id: "guide-tank-setup",
    slug: "first-tank-setup",
    readMinutes: 5,
    level: "Beginner",
    title: "First Tank Setup: Placement, Substrate & Hardware",
    summary: "Step-by-step checklist for choosing a level stand away from direct sunlight and installing filtration safely.",
    sections: [
      {
        heading: "1. Choose the Right Spot",
        body: "Place your aquarium on a solid, level stand capable of holding ~1.2 kg per litre of tank volume. Keep it away from windows to avoid algae blooms and temperature swings.",
      },
      {
        heading: "2. Hardscape, Substrate & Dechlorination",
        body: "Do not rinse active aquasoil; rinse inert sand or gravel thoroughly. Pour water over a clean saucer to avoid disturbing your scape, then dose AquaSafe dechlorinator immediately.",
      },
    ],
  },
  {
    id: "guide-nitrogen-cycle",
    slug: "nitrogen-cycle",
    readMinutes: 6,
    level: "Essential",
    title: "The Nitrogen Cycle Explained (Zero New-Tank Syndrome)",
    summary: "How beneficial bacteria convert toxic fish waste (Ammonia) into safe Nitrate before you stock your tank.",
    sections: [
      {
        heading: "Ammonia -> Nitrite -> Nitrate",
        body: "Wait 7 to 14 days with your filter running and beneficial bacteria starter before adding fish. Verify 0 ppm Ammonia and 0 ppm Nitrite with a liquid test kit.",
      },
    ],
  },
  {
    id: "guide-first-fish",
    slug: "acclimating-first-fish",
    readMinutes: 4,
    level: "Beginner",
    title: "First Fish & Drip Acclimation After Delivery",
    summary: "Float, drip-acclimate, and never pour shipping bag water into your aquarium.",
    sections: [
      {
        heading: "20-Minute Float + Drip Method",
        body: "Dim the tank lights. Float the sealed bag for 15–20 minutes to match temperature. Open the bag, discard half the water, and slowly add tank water over 20 minutes before netting the fish into the tank.",
      },
    ],
  },
  {
    id: "guide-feeding",
    slug: "smart-feeding-routine",
    readMinutes: 3,
    level: "Daily Care",
    title: "Smart Feeding Routine & Fasting Days",
    summary: "Portion control, avoiding cloudy water, and balancing micro-pellets with sinking wafers.",
    sections: [
      {
        heading: "The 2-Minute Rule",
        body: "Feed only what your fish finish in 90 seconds to 2 minutes once or twice daily. Skip feeding one day per week to keep digestion healthy and prevent ammonia spikes.",
      },
    ],
  },
  {
    id: "guide-water-changes",
    slug: "weekly-water-changes",
    readMinutes: 4,
    level: "Maintenance",
    title: "Weekly Water Changes & Filter Maintenance",
    summary: "25% weekly siphoning and rinsing biological sponges only in removed tank water.",
    sections: [
      {
        heading: "Safe 25% Siphon Protocol",
        body: "Replace 25% of tank water weekly with dechlorinated, temperature-matched water. Always rinse filter sponges in a bucket of old tank water—never under chlorinated tap water.",
      },
    ],
  },
  {
    id: "guide-diseases",
    slug: "common-diseases",
    readMinutes: 6,
    level: "Health",
    title: "Spotting Common Fish Diseases Early (Ich, Fin Rot & Stress)",
    summary: "Recognize white spots, clamped fins, and rapid gill movement early so treatment succeeds.",
    sections: [
      {
        heading: "Quarantine & Water Quality First",
        body: "Always check Ammonia and Nitrite first when fish look lethargic. Remove activated carbon from your filter before dosing any medication.",
      },
    ],
  },
];

export const PACKING_STEPS: { title: string; detail: string }[] = [
  {
    title: "24-Hour Fasting Before Dispatch",
    detail: "All livestock is fasted 24 hours prior to bagging so ammonia stays near zero inside the bag.",
  },
  {
    title: "Double Breathable Bag + Pure Oxygen",
    detail: "1/3 clean conditioned water and 2/3 medical-grade pure oxygen sealed in rounded-corner bags.",
  },
  {
    title: "Insulated Thermocol Box + Heat/Cold Pack",
    detail: "Newspaper-wrapped liner inside thick EPS foam with seasonal phase-change pack and LIVE FISH label.",
  },
  {
    title: "100% Live-Arrival & DOA Protection",
    detail: "Upload an unopened-bag unboxing video within 2 hours of delivery for instant replacement, store credit, or refund.",
  },
];

export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: "How does the Live-Arrival (DOA) Guarantee work?",
    a: "Record a clear, continuous unboxing video showing the shipping label and sealed inner bag within 2 hours of delivery. Submit it under My Account -> DOA Claim to choose replacement, store credit, or refund.",
  },
  {
    q: "Is Cash on Delivery (COD) available for live fish?",
    a: "COD is available only for eligible dry goods (food, filters, decor, test kits) in allowed PIN codes. Live fish, corals, and plants require prepaid payment (UPI, Card, Net Banking, or Wallet).",
  },
  {
    q: "Are all livestock batches quarantined before sale?",
    a: "Yes! Every arriving fish batch completes a minimum 10–14 day quarantine in numbered shop vats with daily mortality and health checks before our Livestock Manager approves it for sale.",
  },
  {
    q: "Can I return opened fish medicines or food?",
    a: "Sealed dry goods and equipment are returnable per policy. Aquarium medicines and opened consumables are non-returnable once opened for safety reasons.",
  },
];

export const POLICIES_SUMMARY = [
  {
    title: "Live-Arrival & DOA Policy",
    body: "Claims must be filed within 2 hours of delivery timestamp with an unedited unboxing video showing the sealed bag. Approved claims qualify for free replacement, store credit, or full refund.",
  },
  {
    title: "Cancellation, Return & Refund Policy",
    body: "Orders containing livestock cannot be cancelled once bagged for packing. Dry goods may be returned unused and sealed within 7 days. Medicines are strictly non-returnable once opened.",
  },
  {
    title: "Cash on Delivery (COD) Policy",
    body: "COD applies strictly to dry goods up to ₹5,000 in serviceable metro PIN codes. Live animals, plants, and custom services require online payment via UPI, Card, or Net Banking.",
  },
  {
    title: "Equipment Warranty Policy",
    body: "Electrical equipment (filters, LEDs, heaters) carries 1–2 years manufacturer/studio warranty against motor or driver defects; cracked glass or dry-run damage is excluded.",
  },
  {
    title: "Privacy & Grievance Officer",
    body: "Data deletion and export requests are available directly under My Account -> Profile & Security (DPDP Act 2023). Grievance Officer: Ravi Kumar, grievance@sealandaquarium.in, Hyderabad.",
  },
];
