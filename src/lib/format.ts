import type { Language, BilingualText } from "@/types/aquarium";

/** Formats integer paise into Indian Rupee display (e.g. 49900 -> "₹499"). */
export function formatPaise(paise: number): string {
  const rupees = Math.round(paise) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

export function calcDiscountPercent(mrpPaise: number, pricePaise: number): number {
  if (mrpPaise <= 0 || pricePaise >= mrpPaise) return 0;
  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
}

export function tText(text: BilingualText, lang: Language): string {
  return lang === "te" ? text.te : text.en;
}
