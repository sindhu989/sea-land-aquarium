"use client";

import React from "react";
import Link from "next/link";
import { ShoppingCart, Star, Heart } from "lucide-react";
import type { Product } from "@/types/aquarium";
import { useStore } from "@/context/StoreContext";
import { calcDiscountPercent, formatPaise, tText } from "@/lib/format";

export function ProductCard({
  product,
  layout = "grid",
}: {
  product: Product;
  layout?: "grid" | "list";
}) {
  const { lang, categories, addToCart, wishlists, toggleWishlistItem } = useStore();
  const primaryVariant = product.variants[0];
  const discount = calcDiscountPercent(primaryVariant.mrpPaise, primaryVariant.pricePaise);
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const inStock = primaryVariant.stock > 0;
  const isLowStock = inStock && totalStock <= 4;

  const defaultWishlist = wishlists[0];
  const isWishlisted = defaultWishlist?.productIds.includes(product.id);
  const catObj = categories.find((c) => c.slug === product.category);
  const catLabel = catObj ? tText(catObj.name, lang) : product.brand;

  const specLine = product.species
    ? `${product.species.scientificName} • ${product.species.minTankLitres}L+ Tank`
    : tText(product.shortDesc, lang);

  if (layout === "list") {
    return (
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col sm:flex-row gap-4 hover:shadow-md hover:border-sea-green/60 transition">
        <Link
          href={`/product/${product.slug}`}
          className="relative w-full sm:w-48 h-44 rounded-lg overflow-hidden bg-light-surface-container shrink-0 group"
        >
          <img
            src={product.images[0]}
            alt={tText(product.name, lang)}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
          {discount > 0 && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-xs font-semibold">
              Save {discount}%
            </span>
          )}
        </Link>

        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-sea-green">{catLabel}</span>
              <div className="flex items-center gap-1 text-sea-green text-xs font-label font-semibold">
                <Star className="w-3.5 h-3.5 fill-sea-green text-sea-green" />
                <span className="text-light-on-surface tabular-nums">{product.rating.toFixed(1)}</span>
                <span className="text-light-on-surface-variant font-normal">({product.reviewCount})</span>
              </div>
            </div>
            <Link href={`/product/${product.slug}`}>
              <h3 className="font-title font-semibold text-base text-light-on-surface hover:text-light-primary transition">
                {tText(product.name, lang)}
              </h3>
            </Link>
            <p className="font-body text-sm text-light-on-surface-variant line-clamp-2">{specLine}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-light-surface-container">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg font-semibold text-deep-ocean tabular-nums">
                  {formatPaise(primaryVariant.pricePaise)}
                </span>
                {discount > 0 && (
                  <span className="font-mono text-xs text-light-on-surface-variant line-through tabular-nums">
                    {formatPaise(primaryVariant.mrpPaise)}
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant">
                <span
                  className={`w-2 h-2 rounded-full ${
                    !inStock ? "bg-light-error" : isLowStock ? "bg-light-tertiary" : "bg-sea-green"
                  }`}
                />
                <span>
                  {!inStock ? "Sold Out" : isLowStock ? `Only ${totalStock} left` : "In Stock"}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {defaultWishlist && (
                <button
                  type="button"
                  onClick={() => toggleWishlistItem(defaultWishlist.id, product.id)}
                  className="w-10 h-10 rounded-full border border-light-outline-variant bg-white hover:bg-light-secondary-container flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Save to wishlist"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? "fill-light-error text-light-error" : "text-deep-ocean"
                    }`}
                  />
                </button>
              )}
              <button
                type="button"
                disabled={!inStock}
                onClick={() => addToCart(product.id, primaryVariant.id)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-light-primary hover:bg-sea-green disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant text-white font-label text-xs font-semibold transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{inStock ? "Add to Cart" : "Sold Out"}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden shadow-xs hover:shadow-md hover:border-sea-green/60 hover:-translate-y-0.5 transition-all duration-150 flex flex-col justify-between">
      <div>
        <div className="relative h-52 bg-light-surface-container overflow-hidden">
          <Link href={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={product.images[0]}
              alt={tText(product.name, lang)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          {discount > 0 && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-xs font-semibold">
              Save {discount}%
            </span>
          )}

          {defaultWishlist && (
            <button
              type="button"
              onClick={() => toggleWishlistItem(defaultWishlist.id, product.id)}
              aria-label={`Toggle wishlist for ${product.name.en}`}
              className="absolute top-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/95 text-deep-ocean shadow-xs hover:bg-aqua transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? "fill-light-error text-light-error" : "text-deep-ocean"
                }`}
              />
            </button>
          )}
        </div>

        <div className="p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-sea-green truncate">{catLabel}</span>
            <div className="flex items-center gap-1 text-sea-green shrink-0">
              <Star className="w-3.5 h-3.5 fill-sea-green text-sea-green" />
              <span className="font-label text-xs font-semibold text-light-on-surface tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="font-body text-xs text-light-on-surface-variant tabular-nums">
                ({product.reviewCount})
              </span>
            </div>
          </div>

          <Link href={`/product/${product.slug}`}>
            <h3 className="font-title font-semibold text-base text-light-on-surface group-hover:text-light-primary transition-colors line-clamp-2">
              {tText(product.name, lang)}
            </h3>
          </Link>

          <p className="font-body text-xs text-light-on-surface-variant line-clamp-1">{specLine}</p>
        </div>
      </div>

      <footer className="px-4 pb-4 pt-3 flex items-center justify-between gap-2 border-t border-light-surface-container">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-base font-semibold text-deep-ocean tabular-nums">
              {formatPaise(primaryVariant.pricePaise)}
            </span>
            {discount > 0 && (
              <span className="font-mono text-xs text-light-on-surface-variant line-through tabular-nums">
                {formatPaise(primaryVariant.mrpPaise)}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 font-body text-xs text-light-on-surface-variant">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                !inStock ? "bg-light-error" : isLowStock ? "bg-light-tertiary" : "bg-sea-green"
              }`}
            />
            <span className={!inStock ? "text-light-error font-semibold" : ""}>
              {!inStock ? "Out of Stock" : isLowStock ? `Only ${totalStock} left` : "In Stock"}
            </span>
          </span>
        </div>

        <button
          type="button"
          disabled={!inStock}
          onClick={() => addToCart(product.id, primaryVariant.id)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-light-primary hover:bg-sea-green disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant text-white font-label text-xs font-semibold transition-colors cursor-pointer"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>{inStock ? "Add to Cart" : "Sold Out"}</span>
        </button>
      </footer>
    </article>
  );
}
