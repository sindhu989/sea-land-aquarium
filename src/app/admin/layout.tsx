import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel (Products & Media) — Sea Land Aquarium",
  description:
    "Manage Sea Land Aquarium catalog products, categories, pricing, inventory, quarantine batches, and media library images.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
