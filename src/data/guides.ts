import type { BeginnerGuide, BilingualText } from "@/types/aquarium";

export const BEGINNER_GUIDES: BeginnerGuide[] = [
  {
    id: "guide-tank-setup",
    slug: "first-tank-setup",
    readMinutes: 5,
    level: "Beginner",
    title: {
      en: "First Tank Setup: Placement, Substrate & Hardware",
      te: "మొదటి అక్వేరియం సెటప్: స్థలం, ఇసుక & పరికరాలు",
    },
    summary: {
      en: "Step-by-step checklist for choosing a level stand away from direct sunlight and installing filtration safely.",
      te: "నేరుగా ఎండ తగలని స్థలం ఎంపిక, సబ్‌స్ట్రేట్ మరియు ఫిల్టర్ అమరికపై సులభమైన మార్గదర్శి.",
    },
    sections: [
      {
        heading: { en: "1. Choose the Right Spot", te: "1. సరైన స్థలాన్ని ఎంచుకోండి" },
        body: {
          en: "Place your aquarium on a solid, level stand capable of holding ~1.2 kg per litre of tank volume. Keep it away from windows to avoid algae blooms and temperature swings.",
          te: "ప్రతి లీటర్ నీటికి సుమారు 1.2 కిలోల బరువును మోయగల సమతలమైన స్టాండ్‌పై ట్యాంక్ ఉంచండి. ఎండ నేరుగా తగలని చోట ఉంచితే ఆల్గే పెరగదు.",
        },
      },
      {
        heading: { en: "2. Hardscape, Substrate & Dechlorination", te: "2. సబ్‌స్ట్రేట్ & నీరు నింపడం" },
        body: {
          en: "Do not rinse active aquasoil; rinse inert sand or gravel thoroughly. Pour water over a clean saucer to avoid disturbing your scape, then dose AquaSafe dechlorinator immediately.",
          te: "యాక్టివ్ అక్వాసాయిల్ కడగకండి; సాధారణ ఇసుకను శుభ్రంగా కడిగి వేయండి. నీరు పోసిన వెంటనే డీక్లోరినేటర్ కలపండి.",
        },
      },
    ],
  },
  {
    id: "guide-nitrogen-cycle",
    slug: "nitrogen-cycle",
    readMinutes: 6,
    level: "Essential",
    title: {
      en: "The Nitrogen Cycle Explained (Zero New-Tank Syndrome)",
      te: "నైట్రోజన్ సైకిల్: కొత్త ట్యాంకులో చేపలు సురక్షితంగా ఉండే విధానం",
    },
    summary: {
      en: "How beneficial bacteria convert toxic fish waste (Ammonia) into safe Nitrate before you stock your tank.",
      te: "ప్రయోజనకరమైన బ్యాక్టీరియా విషపూరిత అమ్మోనియాను సురక్షిత నైట్రేట్‌గా ఎలా మారుస్తుందో తెలుసుకోండి.",
    },
    sections: [
      {
        heading: { en: "Ammonia -> Nitrite -> Nitrate", te: "అమ్మోనియా -> నైట్రైట్ -> నైట్రేట్" },
        body: {
          en: "Wait 7 to 14 days with your filter running and beneficial bacteria starter before adding fish. Verify 0 ppm Ammonia and 0 ppm Nitrite with a liquid test kit.",
          te: "చేపలను వేయడానికి ముందు 7 నుండి 14 రోజులు ఫిల్టర్ నడిపి బ్యాక్టీరియా పెరగనివ్వండి. టెస్ట్ కిట్‌లో అమ్మోనియా మరియు నైట్రైట్ 0 ppm ఉండాలి.",
        },
      },
    ],
  },
  {
    id: "guide-first-fish",
    slug: "acclimating-first-fish",
    readMinutes: 4,
    level: "Beginner",
    title: {
      en: "First Fish & Drip Acclimation After Delivery",
      te: "డెలివరీ తర్వాత మొదటి చేపలను ట్యాంక్‌లో వదిలే సరైన పద్ధతి",
    },
    summary: {
      en: "Float, drip-acclimate, and never pour shipping bag water into your aquarium.",
      te: "బ్యాగ్‌ను నీటిపై తేలనివ్వండి, డ్రిప్ అక్లిమేషన్ చేయండి మరియు ప్యాకింగ్ నీటిని ట్యాంక్‌లో పోయకండి.",
    },
    sections: [
      {
        heading: { en: "20-Minute Float + Drip Method", te: "20 నిమిషాల ఫ్లోట్ & డ్రిప్ పద్ధతి" },
        body: {
          en: "Dim the tank lights. Float the sealed bag for 15–20 minutes to match temperature. Open the bag, discard half the water, and slowly add tank water over 20 minutes before netting the fish into the tank.",
          te: "ట్యాంక్ లైట్లు ఆపి 15–20 నిమిషాలు సీల్డ్ బ్యాగ్‌ను ట్యాంక్‌లో ఉంచండి. తర్వాత కొద్దికొద్దిగా ట్యాంక్ నీరు కలిపి చేపను మాత్రమే నెమ్మదిగా ట్యాంక్‌లో వదలండి.",
        },
      },
    ],
  },
  {
    id: "guide-feeding",
    slug: "smart-feeding-routine",
    readMinutes: 3,
    level: "Daily Care",
    title: {
      en: "Smart Feeding Routine & Fasting Days",
      te: "సరైన ఆహార నియమాలు & ఉపవాస దినం",
    },
    summary: {
      en: "Portion control, avoiding cloudy water, and balancing micro-pellets with sinking wafers.",
      te: "అధిక ఆహారం వల్ల నీరు కలుషితం కాకుండా సరైన మోతాదులో చేపలకు ఆహారం వేసే విధానం.",
    },
    sections: [
      {
        heading: { en: "The 2-Minute Rule", te: "2-నిమిషాల నియమం" },
        body: {
          en: "Feed only what your fish finish in 90 seconds to 2 minutes once or twice daily. Skip feeding one day per week to keep digestion healthy and prevent ammonia spikes.",
          te: "చేపలు 2 నిమిషాల్లో తినగలిగినంత మాత్రమే ఆహారం వేయండి. వారానికి ఒక రోజు ఆహారం నిలిపివేయడం ఆరోగ్యానికి మంచిది.",
        },
      },
    ],
  },
  {
    id: "guide-water-changes",
    slug: "weekly-water-changes",
    readMinutes: 4,
    level: "Maintenance",
    title: {
      en: "Weekly Water Changes & Filter Maintenance",
      te: "వారానికొకసారి 25% నీటి మార్పు & ఫిల్టర్ శుభ్రత",
    },
    summary: {
      en: "25% weekly siphoning and rinsing biological sponges only in removed tank water.",
      te: "వారానికి 25% నీరు మార్చడం మరియు పాత ట్యాంక్ నీటితోనే ఫిల్టర్ స్పాంజ్ కడగడం.",
    },
    sections: [
      {
        heading: { en: "Safe 25% Siphon Protocol", te: "25% నీటి మార్పు విధానం" },
        body: {
          en: "Replace 25% of tank water weekly with dechlorinated, temperature-matched water. Always rinse filter sponges in a bucket of old tank water—never under chlorinated tap water.",
          te: "వారానికి 25% నీటిని డీక్లోరినేటెడ్ నీటితో మార్చండి. ఫిల్టర్ స్పాంజ్‌ను ఎప్పుడూ ట్యాప్ నీటితో కడగకండి.",
        },
      },
    ],
  },
  {
    id: "guide-diseases",
    slug: "common-diseases",
    readMinutes: 6,
    level: "Health",
    title: {
      en: "Spotting Common Fish Diseases Early (Ich, Fin Rot & Stress)",
      te: "సాధారణ చేపల వ్యాధుల గుర్తింపు (ఇచ్, ఫిన్ రాట్ & ఒత్తిడి)",
    },
    summary: {
      en: "Recognize white spots, clamped fins, and rapid gill movement early so treatment succeeds.",
      te: "తెల్లని మచ్చలు, ముడుచుకున్న రెక్కలు మరియు శ్వాస సమస్యలను ముందుగానే గుర్తించడం.",
    },
    sections: [
      {
        heading: { en: "Quarantine & Water Quality First", te: "క్వారంటైన్ & నీటి నాణ్యత" },
        body: {
          en: "Always check Ammonia and Nitrite first when fish look lethargic. Remove activated carbon from your filter before dosing any medication.",
          te: "చేపలు నీరసంగా ఉంటే ముందుగా అమ్మోనియా పరీక్షించండి. మందు వేసే ముందు ఫిల్టర్ నుండి యాక్టివేటెడ్ కార్బన్ తీసివేయండి.",
        },
      },
    ],
  },
];

export const PACKING_STEPS: { title: BilingualText; detail: BilingualText }[] = [
  {
    title: { en: "24-Hour Fasting Before Dispatch", te: "పంపడానికి 24 గంటల ముందు ఉపవాసం" },
    detail: {
      en: "All livestock is fasted 24 hours prior to bagging so ammonia stays near zero inside the bag.",
      te: "ప్రయాణంలో బ్యాగ్‌లో అమ్మోనియా పెరగకుండా 24 గంటలు ముందుగా ఆహారం నిలిపివేస్తాము.",
    },
  },
  {
    title: { en: "Double Breathable Bag + Pure Oxygen", te: "డబుల్ బ్యాగ్ + స్వచ్ఛమైన ఆక్సిజన్" },
    detail: {
      en: "1/3 clean conditioned water and 2/3 medical-grade pure oxygen sealed in rounded-corner bags.",
      te: "1/3 భాగం శుభ్రమైన నీరు మరియు 2/3 భాగం స్వచ్ఛమైన ఆక్సిజన్‌తో డబుల్ బ్యాగ్‌లో సీల్ చేస్తాము.",
    },
  },
  {
    title: { en: "Insulated Thermocol Box + Heat/Cold Pack", te: "ఇన్సులేటెడ్ బాక్స్ + హీట్/కోల్డ్ ప్యాక్" },
    detail: {
      en: "Newspaper-wrapped liner inside thick EPS foam with seasonal phase-change pack and LIVE FISH label.",
      te: "వాతావరణానికి అనుగుణంగా హీట్/కోల్డ్ ప్యాక్‌తో ఇన్సులేటెడ్ బాక్స్ మరియు 'LIVE FISH' లేబుల్.",
    },
  },
  {
    title: { en: "100% Live-Arrival & DOA Protection", te: "100% సజీవ డెలివరీ & DOA రక్షణ" },
    detail: {
      en: "Upload an unopened-bag unboxing video within 2 hours of delivery for instant replacement, store credit, or refund.",
      te: "డెలివరీ అయిన 2 గంటల్లోపు అన్‌బాక్సింగ్ వీడియో అప్‌లోడ్ చేస్తే రీప్లేస్‌మెంట్, క్రెడిట్ లేదా రీఫండ్ లభిస్తుంది.",
    },
  },
];

export const FAQ_ITEMS: { q: BilingualText; a: BilingualText }[] = [
  {
    q: {
      en: "How does the Live-Arrival (DOA) Guarantee work?",
      te: "సజీవ డెలివరీ (DOA) హామీ ఎలా పనిచేస్తుంది?",
    },
    a: {
      en: "Record a clear, continuous unboxing video showing the shipping label and sealed inner bag within 2 hours of delivery. Submit it under My Account -> DOA Claim to choose replacement, store credit, or refund.",
      te: "డెలివరీ అయిన 2 గంటలలోపు సీల్డ్ బ్యాగ్‌తో అన్‌బాక్సింగ్ వీడియో తీసి 'నా ఖాతా -> DOA క్లెయిమ్' ద్వారా సమర్పించండి.",
    },
  },
  {
    q: {
      en: "Is Cash on Delivery (COD) available for live fish?",
      te: "సజీవ చేపలకు క్యాష్ ఆన్ డెలివరీ (COD) ఉందా?",
    },
    a: {
      en: "COD is available only for eligible dry goods (food, filters, decor, test kits) in allowed PIN codes. Live fish, corals, and plants require prepaid payment (UPI, Card, Net Banking, or Wallet).",
      te: "COD కేవలం డ్రై గూడ్స్ (ఆహారం, ఫిల్టర్లు, అలంకరణ) కు మాత్రమే అందుబాటులో ఉంది. సజీవ చేపలకు ప్రీపెయిడ్ చెల్లింపు అవసరం.",
    },
  },
  {
    q: {
      en: "Are all livestock batches quarantined before sale?",
      te: "అమ్మకానికి ముందు అన్ని చేపలను క్వారంటైన్ చేస్తారా?",
    },
    a: {
      en: "Yes! Every arriving fish batch completes a minimum 10–14 day quarantine in numbered shop vats with daily mortality and health checks before our Livestock Manager approves it for sale.",
      te: "అవును! ప్రతి కొత్త చేపల బ్యాచ్ కనీసం 10–14 రోజుల క్వారంటైన్ మరియు రోజువారీ ఆరోగ్య తనిఖీ పూర్తయిన తర్వాత మాత్రమే అమ్మకానికి వస్తుంది.",
    },
  },
  {
    q: {
      en: "Can I return opened fish medicines or food?",
      te: "తెరిచిన చేపల మందులు లేదా ఆహారాన్ని తిరిగి ఇవ్వవచ్చా?",
    },
    a: {
      en: "Sealed dry goods and equipment are returnable per policy. Aquarium medicines and opened consumables are non-returnable once opened for safety reasons.",
      te: "సీల్డ్ డ్రై గూడ్స్ తిరిగి ఇవ్వవచ్చు. కానీ ఒకసారి తెరిచిన మందులు భద్రతా కారణాల వల్ల తిరిగి తీసుకోబడవు.",
    },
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
