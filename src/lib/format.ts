import type { Language, BilingualText, CartItem, Product, ProductVariant } from "@/types/aquarium";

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

/** Returns an in-stock larger tank variant and any undersized tanks in the cart to replace when a fish exceeds tank size limits. */
export function getUpgradeTankPlan(
  cart: CartItem[],
  products: Product[]
): { upgradeProduct: Product; upgradeVariant: ProductVariant; undersizedItems: CartItem[] } | null {
  const maxRequiredLitres = cart.reduce((max, item) => {
    const prod = products.find((p) => p.id === item.productId);
    return prod?.species ? Math.max(max, prod.species.minTankLitres) : max;
  }, 0);
  if (maxRequiredLitres <= 0) return null;

  const undersizedItems = cart.filter((item) => {
    const prod = products.find((p) => p.id === item.productId);
    const variant = prod?.variants.find((v) => v.id === item.variantId);
    return Boolean(variant?.tankLitresIncluded && variant.tankLitresIncluded < maxRequiredLitres);
  });

  for (const prod of products) {
    for (const variant of prod.variants) {
      if (variant.tankLitresIncluded && variant.tankLitresIncluded >= maxRequiredLitres && variant.stock > 0) {
        const alreadyInCart = cart.some((c) => c.productId === prod.id && c.variantId === variant.id);
        if (!alreadyInCart) {
          return { upgradeProduct: prod, upgradeVariant: variant, undersizedItems };
        }
      }
    }
  }
  return null;
}
