import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Admin Panel — Sea Land Aquarium",
  description:
    "Manage Sea Land Aquarium catalog products, categories, pricing, inventory, orders, coupons, GST finance, and media library.",
  icons: {
    icon: "/images/sea-land-logo.jpg",
    apple: "/images/sea-land-logo.jpg",
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${inter.variable} admin-shell bg-[#F3F5F9] text-[#0F172A] min-h-screen antialiased`}>
      {children}
    </div>
  );
}
