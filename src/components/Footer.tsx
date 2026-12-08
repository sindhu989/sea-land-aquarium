"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ui } from "@/data/i18n";

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-deep-ocean text-white pt-12 pb-24 lg:pb-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-sea-green">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/images/sea-land-logo.jpg"
                alt="Sea Land Aquariums"
                className="w-12 h-12 rounded-full object-cover border border-sea-green bg-black shrink-0 shadow-xs"
              />
              <span className="font-headline font-semibold text-lg text-white">
                {ui("brandName")}
              </span>
            </div>
            <p className="font-body text-sm text-aqua leading-relaxed">
              Your trusted destination for healthy freshwater &amp; marine fish, aquatic plants, rimless tanks, and precision aquarium equipment.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-title font-semibold text-base text-white">Shop</h3>
            <ul className="flex flex-col gap-1.5 font-body text-sm text-aqua">
              <li><Link href="/shop?category=freshwater-fish" className="hover:text-white transition">Freshwater Fish</Link></li>
              <li><Link href="/shop?category=marine-fish" className="hover:text-white transition">Marine Fish</Link></li>
              <li><Link href="/shop?category=aquatic-plants" className="hover:text-white transition">Aquatic Plants</Link></li>
              <li><Link href="/shop?category=aquariums-tanks" className="hover:text-white transition">Aquarium Tanks</Link></li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-title font-semibold text-base text-white">Tools &amp; Care</h3>
            <ul className="flex flex-col gap-1.5 font-body text-sm text-aqua">
              <li><Link href="/tank-builder" className="hover:text-white transition">Custom Tank Builder</Link></li>
              <li><Link href="/disease-identifier" className="hover:text-white transition">Fish Disease Identifier</Link></li>
              <li><Link href="/learn" className="hover:text-white transition">Beginner Guides</Link></li>
              <li><Link href="/calculators" className="hover:text-white transition">Tank &amp; Stocking Calculators</Link></li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-title font-semibold text-base text-white">Customer Support</h3>
            <ul className="flex flex-col gap-1.5 font-body text-sm text-aqua">
              <li><Link href="/help" className="hover:text-white transition">Live Aquarist Chat &amp; Tickets</Link></li>
              <li><Link href="/help?tab=notifications" className="hover:text-white transition">Notification Centre &amp; Alerts</Link></li>
              <li><Link href="/account" className="hover:text-white transition">My Orders, DOA &amp; MyAquariums</Link></li>
              <li><Link href="/login" className="hover:text-white transition">Customer &amp; Staff Login</Link></li>
              <li>support@sealandaquarium.in</li>
              <li><Link href="/admin" className="hover:text-white font-semibold underline">Admin Portal →</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 font-body text-xs text-aqua">
          <p>© 2026 Sea Land Aquarium. GSTIN: 36AABCS1429M1Z5. All rights reserved.</p>
          <p>Prices shown in Indian Rupees (₹)</p>
        </div>
      </div>
    </footer>
  );
}
