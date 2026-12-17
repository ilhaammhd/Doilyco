"use client";

import Link from "next/link";
import { Star, Heart, Tag } from "lucide-react";
import { Product } from "@/types";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney, getDiscountPercent } from "@/lib/currency";
import { useEffect, useState } from "react";

export function ProductCard({ product }: { product: Product }) {
  const currency = useShopStore((s) => s.currency);
  const items = useShopStore((s) => s.items);
  const wishlist = useShopStore((s) => s.wishlist);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const addItem = useShopStore((s) => s.addItem);
  const updateQuantity = useShopStore((s) => s.updateQuantity);
  const setQuickAddProduct = useShopStore((s) => s.setQuickAddProduct);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const primaryVariant = product.variants[0];
  if (!primaryVariant) return null;

  const activeCurrency = mounted ? currency : "INR";
  const discount = getDiscountPercent(
    primaryVariant.priceCents,
    primaryVariant.compareAtCents
  );

  const isSaved = mounted && wishlist.some((w) => w.id === product.id);

  const productCartItems = mounted
    ? items.filter((i) => i.productId === product.id)
    : [];
  const inBagQty = productCartItems.reduce((acc, i) => acc + i.quantity, 0);

  const handleAddTap = () => {
    if (product.variants.length === 1) {
      addItem(product, primaryVariant, 1);
    } else {
      setQuickAddProduct(product);
    }
  };

  const handleDecrement = () => {
    if (productCartItems.length === 1) {
      const target = productCartItems[0];
      updateQuantity(target.variantId, target.quantity - 1);
    } else if (productCartItems.length > 1) {
      setQuickAddProduct(product);
    }
  };

  const handleIncrement = () => {
    if (product.variants.length === 1) {
      addItem(product, primaryVariant, 1);
    } else if (productCartItems.length === 1) {
      const target = productCartItems[0];
      updateQuantity(target.variantId, target.quantity + 1);
    } else {
      setQuickAddProduct(product);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-[#E8E1D5] overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md transition">
      <div>
        {/* Product Image Container */}
        <div className="relative aspect-square bg-[#F9F6EF] overflow-hidden">
          <Link href={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={product.images[0] || "/icon.svg"}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-103 transition duration-300"
            />
          </Link>

          {/* Top-Left Navy Discount Ribbon */}
          {discount && (
            <div className="absolute top-0 left-2.5 px-2 py-1 rounded-b-lg bg-[#1D2A49] text-[#F9F6EF] text-[10px] font-extrabold leading-none shadow-2xs">
              {discount}% OFF
            </div>
          )}

          {/* Top-Right Wishlist Heart Toggle */}
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs border border-[#E8E1D5] flex items-center justify-center shadow-2xs active:scale-90 transition"
          >
            <Heart
              className={`w-4 h-4 transition ${
                isSaved
                  ? "fill-[#E11D48] text-[#E11D48]"
                  : "text-[#5B6478] hover:text-[#E11D48]"
              }`}
            />
          </button>

          {/* Compact Rating + Multi-Photo Count Pill */}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
            <div className="px-1.5 py-0.5 rounded-md bg-white/95 backdrop-blur-xs border border-[#E8E1D5] flex items-center gap-0.5 text-[10px] font-bold text-[#1D2A49]">
              <Star className="w-2.5 h-2.5 fill-[#15803D] text-[#15803D]" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-[#5B6478] font-normal">
                ({product.reviewCount})
              </span>
            </div>

            {product.images.length > 1 && (
              <span className="px-1.5 py-0.5 rounded-md bg-[#131C33]/75 text-white text-[9px] font-bold">
                {product.images.length} pics
              </span>
            )}
          </div>
        </div>

        {/* Info Body */}
        <div className="p-2.5 sm:p-3 space-y-1.5">
          <Link
            href={`/product/${product.slug}`}
            className="block font-bold text-xs sm:text-[13px] text-[#1D2A49] leading-snug line-clamp-2 min-h-[2.1rem]"
          >
            {product.name}
          </Link>

          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] text-[#5B6478] truncate">
              {primaryVariant.label}
            </span>
            <span className="text-[10px] font-bold text-[#15803D] shrink-0">
              Free Delivery
            </span>
          </div>

          {/* Meesho / Flipkart Special Negotiated Price Strip */}
          {primaryVariant.negotiatedCents &&
            primaryVariant.negotiatedCents < primaryVariant.priceCents && (
              <Link
                href={`/product/${product.slug}`}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EBF7EE] border border-[#BBE5C5] text-[10px] sm:text-[11px] font-extrabold text-[#15803D]"
              >
                <Tag className="w-3 h-3 shrink-0" />
                <span className="truncate">
                  Deal Price:{" "}
                  {formatMoney(primaryVariant.negotiatedCents, activeCurrency)}
                </span>
              </Link>
            )}
        </div>
      </div>

      {/* Price + Zepto Inline ADD / [- 1 +] Stepper */}
      <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3 pt-0.5 flex items-center justify-between gap-2">
        <div className="leading-tight">
          <div className="font-extrabold text-sm sm:text-[15px] text-[#1D2A49]">
            {formatMoney(primaryVariant.priceCents, activeCurrency)}
          </div>
          {primaryVariant.compareAtCents && (
            <div className="text-[10px] sm:text-[11px] text-[#8A93A6] line-through">
              {formatMoney(primaryVariant.compareAtCents, activeCurrency)}
            </div>
          )}
        </div>

        {inBagQty > 0 ? (
          <div className="h-9 min-w-[78px] rounded-xl bg-[#1D2A49] text-white font-extrabold text-xs flex items-center justify-between px-1.5 shadow-xs">
            <button
              type="button"
              onClick={handleDecrement}
              className="w-6 h-7 flex items-center justify-center text-base leading-none active:scale-90"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="px-1 text-xs font-extrabold">{inBagQty}</span>
            <button
              type="button"
              onClick={handleIncrement}
              className="w-6 h-7 flex items-center justify-center text-base leading-none active:scale-90"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddTap}
            className="relative h-9 min-w-[76px] px-3 rounded-xl bg-white border-2 border-[#1D2A49] text-[#1D2A49] hover:bg-[#F9F6EF] font-extrabold text-xs flex flex-col items-center justify-center active:scale-95 transition shadow-2xs"
          >
            <span>ADD</span>
            {product.variants.length > 1 && (
              <span className="absolute -bottom-2 px-1.5 bg-white text-[9px] font-semibold text-[#5B6478] leading-none">
                {product.variants.length} opts
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
