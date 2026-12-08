"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Waves,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

type AuthMode = "customer" | "staff" | "signup";
type CustomerMethod = "otp" | "email";
type AuthLang = "en" | "te";
type StaffRoleKey = "admin" | "aquarist" | "packer" | "rider";

interface StaffRoleDef {
  label: string;
  permissions: string[];
  defaultEmail: string;
  targetPath: string;
}

const STAFF_ROLES: Record<StaffRoleKey, StaffRoleDef> = {
  admin: {
    label: "Store Admin (Full Access)",
    permissions: [
      "Catalog & Pricing",
      "Quarantine Approval",
      "DOA Refunds",
      "GST Financials",
      "Staff & Roles",
    ],
    defaultEmail: "karthik.das@sealand.in",
    targetPath: "/admin",
  },
  aquarist: {
    label: "Senior Aquarist (Quarantine & Support)",
    permissions: [
      "Quarantine Bays",
      "Live-Arrival Health",
      "Disease & Care Chat",
      "Stock Adjustments",
    ],
    defaultEmail: "dr.meera@sealand.in",
    targetPath: "/admin",
  },
  packer: {
    label: "Packing & Cold-Chain Lead",
    permissions: [
      "O2 Packing Queue",
      "Cold-Chain Labels",
      "Dispatch Manifests",
    ],
    defaultEmail: "packing.lead@sealand.in",
    targetPath: "/admin",
  },
  rider: {
    label: "Delivery Van Driver",
    permissions: [
      "Assigned Van Route",
      "Live GPS Check-In",
      "Delivery Photo Proof",
    ],
    defaultEmail: "van01.ramesh@sealand.in",
    targetPath: "/admin",
  },
};

const TANK_PRESETS: Record<
  string,
  {
    name: string;
    litres: number;
    waterType: "Freshwater" | "Marine" | "Planted" | "Brackish";
    equipment: string;
    currentLivestock: string;
  } | null
> = {
  none: null,
  "30L": {
    name: "Starter 30L Nano",
    litres: 30,
    waterType: "Planted",
    equipment: "Hang-on-Back Filter • 18W LED",
    currentLivestock: "Cycling (0 livestock yet)",
  },
  "60L": {
    name: "60L Planted Tank",
    litres: 60,
    waterType: "Planted",
    equipment: "Canister Filter 600 L/h • WRGB LED",
    currentLivestock: "Cycling (0 livestock yet)",
  },
  "120L": {
    name: "120L Community Tank",
    litres: 120,
    waterType: "Freshwater",
    equipment: "Canister Filter 1200 L/h • 150W Heater",
    currentLivestock: "Cycling (0 livestock yet)",
  },
};

export default function LoginPermissionsPage() {
  const { profile, loginWithOtp, updateProfile, addAquarium, showToast } = useStore();

  const [authLang, setAuthLang] = useState<AuthLang>("en");
  const [authMode, setAuthMode] = useState<AuthMode>("customer");
  const [customerMethod, setCustomerMethod] = useState<CustomerMethod>("otp");

  // Customer OTP state
  const [phoneInput, setPhoneInput] = useState("98490 12345");
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("482910");

  // Customer Email state
  const [emailInput, setEmailInput] = useState("ananya.rao@example.in");
  const [passwordInput, setPasswordInput] = useState("Aquascape@2026");
  const [showCustPass, setShowCustPass] = useState(false);

  // Staff Portal state
  const [staffRole, setStaffRole] = useState<StaffRoleKey>("admin");
  const [staffEmail, setStaffEmail] = useState(STAFF_ROLES.admin.defaultEmail);
  const [staffPass, setStaffPass] = useState("SeaLand#Staff9");
  const [showStaffPass, setShowStaffPass] = useState(false);
  const [staffPin, setStaffPin] = useState("739104");

  // Signup state
  const [signupName, setSignupName] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupTankKey, setSignupTankKey] = useState("none");

  // Active verified session notice
  const [activeSessionNotice, setActiveSessionNotice] = useState<{
    roleLabel: string;
    detail: string;
    href: string;
    cta: string;
  } | null>(null);

  const selectedRoleDef = STAFF_ROLES[staffRole];

  const handleSendOtp = () => {
    const cleaned = phoneInput.trim();
    if (cleaned.replace(/\D/g, "").length < 10) {
      showToast("Enter a valid 10-digit mobile number");
      return;
    }
    setOtpSent(true);
    showToast(`6-digit OTP sent to +91 ${cleaned}`);
  };

  const handleVerifyOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim().length < 4) {
      showToast("Enter the 6-digit verification OTP");
      return;
    }
    const formattedPhone = `+91 ${phoneInput.trim()}`;
    loginWithOtp(formattedPhone);
    setActiveSessionNotice({
      roleLabel: "Customer Session Active",
      detail: `OTP verified for ${formattedPhone} • Synced with MyAquariums`,
      href: "/account",
      cta: "Open My Account",
    });
    showToast("OTP verified • Signed in to Customer Account");
  };

  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      showToast("Enter your email address");
      return;
    }
    updateProfile({ email: emailInput.trim(), isLoggedIn: true });
    setActiveSessionNotice({
      roleLabel: "Customer Session Active",
      detail: `Signed in as ${emailInput.trim()}`,
      href: "/account",
      cta: "Open My Account",
    });
    showToast("Signed in to Customer Account");
  };

  const handleGoogleSignIn = () => {
    loginWithOtp(profile.phone || "+91 98490 12345", profile.name || "Ananya Rao");
    setActiveSessionNotice({
      roleLabel: "Google Sign-In Verified",
      detail: `Authenticated ${profile.email}`,
      href: "/account",
      cta: "Continue to Account",
    });
    showToast("Google Sign-In verified");
  };

  const handleStaffSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffEmail.trim() || staffPin.trim().length < 4) {
      showToast("Enter staff email and 6-digit 2FA PIN");
      return;
    }
    const shortRole = selectedRoleDef.label.split(" (")[0];
    setActiveSessionNotice({
      roleLabel: `Authenticated as ${shortRole}`,
      detail: `${selectedRoleDef.permissions.length} RBAC permissions unlocked for ${staffEmail.trim()}`,
      href: selectedRoleDef.targetPath,
      cta: "Launch Staff Console",
    });
    showToast(`Authenticated as ${shortRole}`);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = signupName.trim() || "Rohan Deshmukh";
    const cleanPhone = signupPhone.trim() ? `+91 ${signupPhone.trim()}` : "+91 98490 00000";
    const cleanEmail = signupEmail.trim() || "rohan@example.in";

    loginWithOtp(cleanPhone, cleanName);
    updateProfile({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      isLoggedIn: true,
    });

    const tankPreset = TANK_PRESETS[signupTankKey];
    if (tankPreset) {
      addAquarium({
        name: tankPreset.name,
        litres: tankPreset.litres,
        waterType: tankPreset.waterType,
        setupDate: new Date().toISOString().slice(0, 10),
        equipment: tankPreset.equipment,
        currentLivestock: tankPreset.currentLivestock,
      });
    }

    setActiveSessionNotice({
      roleLabel: "Account Created & Verified",
      detail: tankPreset
        ? `${cleanName} • Saved ${tankPreset.litres}L profile to MyAquariums`
        : `${cleanName} • Starter profile ready`,
      href: "/account",
      cta: "Explore My Account",
    });
    showToast("Account created & starter tank profile saved");
  };

  const customerHeading = authLang === "te" ? "తిరిగి స్వాగతం" : "Welcome back";
  const customerSubheading =
    authLang === "te"
      ? "మీ ఆర్డర్లు మరియు ట్యాంక్ ప్రొఫైల్‌ను చూడటానికి మొబైల్ నంబర్ లేదా ఇమెయిల్‌తో సైన్ ఇన్ చేయండి."
      : "Sign in with your mobile number or email to track livestock deliveries and manage your tanks.";

  return (
    <div className="min-h-[calc(100vh-140px)] grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
      {/* Left Brand & Access Overview Panel */}
      <aside className="lg:col-span-5 bg-deep-ocean text-white p-6 lg:p-8 flex flex-col justify-between gap-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/sea-land-logo.jpg"
              alt="Sea Land Aquarium"
              className="w-10 h-10 rounded-xl object-cover border border-aqua/40 shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline font-bold text-base text-white leading-tight">
                Sea Land Aquarium
              </span>
              <span className="font-label text-xs text-aqua">Storefront &amp; Staff Access</span>
            </div>
          </div>

          <div
            className="inline-flex items-center rounded-full bg-sea-green p-1"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setAuthLang("en")}
              className={`px-3 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                authLang === "en" ? "bg-white text-deep-ocean" : "text-aqua hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setAuthLang("te")}
              className={`px-3 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                authLang === "te" ? "bg-white text-deep-ocean" : "text-aqua hover:text-white"
              }`}
            >
              తెలుగు
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl overflow-hidden border border-sea-green relative h-56">
            <img
              src="/images/hero-aquascape.jpg"
              alt="Planted freshwater aquarium with schooling fish"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deep-ocean via-deep-ocean/70 to-transparent flex flex-col justify-end p-5">
              <span className="font-label text-xs font-semibold text-aqua">
                48-Hour Live-Arrival Guarantee
              </span>
              <p className="font-headline font-semibold text-lg text-white leading-snug mt-0.5">
                One account for your tanks, orders, and DOA protection.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-aqua shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-headline font-semibold text-base text-white">
                  OTP &amp; Role-Based Security
                </h2>
                <p className="font-body text-xs text-aqua/95 leading-relaxed mt-0.5">
                  Customers sign in with +91 phone OTP or email; staff roles unlock only their
                  assigned bays and permissions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Waves className="w-5 h-5 text-aqua shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-headline font-semibold text-base text-white">
                  Synced MyAquariums Profile
                </h2>
                <p className="font-body text-xs text-aqua/95 leading-relaxed mt-0.5">
                  Saved tank sizes power real-time fish compatibility warnings in your cart.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-sea-green flex items-center justify-between gap-2">
          <span className="font-body text-xs text-aqua">Need help signing in?</span>
          <span className="font-mono text-xs font-semibold text-white tabular-nums">
            +91 40 2345 8910
          </span>
        </div>
      </aside>

      {/* Right Authentication & Permissions Workspace */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 lg:p-10 pb-20">
        <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 lg:p-8 flex flex-col gap-6 shadow-xs">
          {/* Mode Tabs */}
          <div
            className="grid grid-cols-3 gap-1 bg-light-surface-container p-1 rounded-full"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "customer"}
              onClick={() => setAuthMode("customer")}
              className={`py-2 px-3 rounded-full font-label text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-all ${
                authMode === "customer"
                  ? "bg-light-surface-container-lowest text-light-on-surface shadow-xs"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "staff"}
              onClick={() => setAuthMode("staff")}
              className={`py-2 px-3 rounded-full font-label text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-all ${
                authMode === "staff"
                  ? "bg-light-surface-container-lowest text-light-on-surface shadow-xs"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              Staff Portal
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "signup"}
              onClick={() => setAuthMode("signup")}
              className={`py-2 px-3 rounded-full font-label text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-all ${
                authMode === "signup"
                  ? "bg-light-surface-container-lowest text-light-on-surface shadow-xs"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* PANEL 1: CUSTOMER LOGIN */}
          {authMode === "customer" && (
            <section className="flex flex-col gap-4" aria-label="Customer Sign In">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline font-bold text-2xl text-light-on-surface">
                  {customerHeading}
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  {customerSubheading}
                </p>
              </div>

              {/* Mobile OTP / Email & Password Toggle */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustomerMethod("otp")}
                  className={`px-3.5 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    customerMethod === "otp"
                      ? "bg-light-secondary-container text-light-on-secondary-container"
                      : "bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  Mobile OTP
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerMethod("email")}
                  className={`px-3.5 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    customerMethod === "email"
                      ? "bg-light-secondary-container text-light-on-secondary-container"
                      : "bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  Email &amp; Password
                </button>
              </div>

              {customerMethod === "otp" ? (
                <form className="flex flex-col gap-4" onSubmit={handleVerifyOtpSubmit}>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Mobile Number
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-2.5 rounded-xl bg-light-surface-container border border-light-outline-variant font-mono text-sm text-light-on-surface tabular-nums">
                        +91
                      </span>
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="flex-1 rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-mono text-sm tabular-nums focus:outline-none focus:border-light-primary"
                      />
                    </div>
                  </label>

                  {otpSent && (
                    <label className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-xs font-semibold text-light-on-surface">
                          6-Digit OTP
                        </span>
                        <span className="font-label text-[11px] font-semibold text-sea-green">
                          Sent via SMS &amp; WhatsApp
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        aria-label="6-Digit OTP"
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface py-2.5 px-3.5 text-light-on-surface font-mono text-base font-bold tracking-widest tabular-nums text-center focus:outline-none focus:border-light-primary"
                      />
                    </label>
                  )}

                  {!otpSent ? (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="w-full py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-sea-green font-label text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Send Verification OTP
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="w-full py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-sea-green font-label text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Verify &amp; Sign In
                    </button>
                  )}
                </form>
              ) : (
                <form className="flex flex-col gap-4" onSubmit={handleEmailSignIn}>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Email Address
                    </span>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-xs font-semibold text-light-on-surface">
                        Password
                      </span>
                      <button
                        type="button"
                        onClick={() => showToast("Password reset link sent to your email")}
                        className="font-label text-xs font-semibold text-light-primary hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showCustPass ? "text" : "password"}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 pr-10 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCustPass((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                      >
                        {showCustPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </label>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-sea-green font-label text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Sign In to Storefront
                  </button>
                </form>
              )}

              <div className="flex items-center gap-3 pt-1">
                <div className="h-px flex-1 bg-light-outline-variant" />
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                  OR CONTINUE WITH
                </span>
                <div className="h-px flex-1 bg-light-outline-variant" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 rounded-full border border-light-outline-variant hover:bg-light-surface-container flex items-center justify-center gap-2 font-label text-sm font-semibold text-light-on-surface whitespace-nowrap cursor-pointer transition-colors"
              >
                <KeyRound className="w-4 h-4 text-deep-ocean" aria-hidden="true" />
                <span>Continue with Google</span>
              </button>
            </section>
          )}

          {/* PANEL 2: STAFF & PERMISSIONS PORTAL */}
          {authMode === "staff" && (
            <section className="flex flex-col gap-4" aria-label="Staff & Aquarist Portal">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline font-bold text-2xl text-light-on-surface">
                  Staff &amp; Aquarist Portal
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  Role-based access controls which bays, DOA approvals, and GST ledgers your session
                  can open.
                </p>
              </div>

              <form className="flex flex-col gap-4" onSubmit={handleStaffSignIn}>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    Staff Role
                  </span>
                  <select
                    value={staffRole}
                    onChange={(e) => {
                      const nextRole = e.target.value as StaffRoleKey;
                      setStaffRole(nextRole);
                      setStaffEmail(STAFF_ROLES[nextRole].defaultEmail);
                    }}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                  >
                    <option value="admin">Store Admin (Full Access)</option>
                    <option value="aquarist">Senior Aquarist (Quarantine &amp; Support)</option>
                    <option value="packer">Packing &amp; Cold-Chain Lead</option>
                    <option value="rider">Delivery Van Driver</option>
                  </select>
                </label>

                {/* Live Permission Scope Preview */}
                <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2">
                  <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                    Active Permissions for Selected Role
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRoleDef.permissions.map((perm) => (
                      <span
                        key={perm}
                        className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-semibold whitespace-nowrap"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    Staff Email
                  </span>
                  <input
                    type="email"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Password
                    </span>
                    <div className="relative">
                      <input
                        type={showStaffPass ? "text" : "password"}
                        value={staffPass}
                        onChange={(e) => setStaffPass(e.target.value)}
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 pr-10 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowStaffPass((v) => !v)}
                        aria-label="Toggle staff password"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                      >
                        {showStaffPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      2FA Security PIN
                    </span>
                    <input
                      type="text"
                      maxLength={6}
                      value={staffPin}
                      onChange={(e) => setStaffPin(e.target.value)}
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-mono text-sm tabular-nums focus:outline-none focus:border-light-primary"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-deep-ocean text-white hover:bg-sea-green font-label text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Authenticate Staff Session
                </button>
              </form>
            </section>
          )}

          {/* PANEL 3: CREATE ACCOUNT */}
          {authMode === "signup" && (
            <section className="flex flex-col gap-4" aria-label="Create Account">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline font-bold text-2xl text-light-on-surface flex items-center gap-2">
                  <span>Create your account</span>
                  <UserPlus className="w-5 h-5 text-sea-green" aria-hidden="true" />
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  Save your aquarium setup for automatic tank-size compatibility alerts at checkout.
                </p>
              </div>

              <form className="flex flex-col gap-4" onSubmit={handleCreateAccount}>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    Full Name
                  </span>
                  <input
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g., Rohan Deshmukh"
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Mobile (+91)
                    </span>
                    <input
                      type="tel"
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                      placeholder="98490 00000"
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-mono text-sm tabular-nums focus:outline-none focus:border-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Primary Tank Size
                    </span>
                    <select
                      value={signupTankKey}
                      onChange={(e) => setSignupTankKey(e.target.value)}
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                    >
                      <option value="none">No tank yet (Starter)</option>
                      <option value="30L">30 Litre Nano (1 ft)</option>
                      <option value="60L">60 Litre Planted (2 ft)</option>
                      <option value="120L">120+ Litre Community (3 ft+)</option>
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="rohan@example.in"
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-sea-green font-label text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Create Account &amp; Continue
                </button>
              </form>
            </section>
          )}

          {/* Active Verified Session Banner */}
          {activeSessionNotice && (
            <div className="rounded-xl bg-light-surface-container border border-sea-green/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-sea-green shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-label text-sm font-bold text-deep-ocean">
                    {activeSessionNotice.roleLabel}
                  </p>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    {activeSessionNotice.detail}
                  </p>
                </div>
              </div>
              <Link
                href={activeSessionNotice.href}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-deep-ocean text-white hover:bg-sea-green font-label text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <span>{activeSessionNotice.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="pt-2 border-t border-light-outline-variant/60 flex items-center justify-between text-xs text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-sea-green" />
              <span>Hyderabad Cold-Chain Portal</span>
            </span>
            <Link href="/shop" className="inline-flex items-center gap-1 font-semibold text-light-primary hover:underline">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Browse Live Stock</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
