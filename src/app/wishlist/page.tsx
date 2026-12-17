"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, ArrowLeft } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { ProductCard } from "@/components/product/ProductCard";

export default function WishlistPage() {
  const wishlist = useShopStore((s) => s.wishlist);
  const addItem = useShopStore((s) => s.addItem);
  const clearWishlist = useShopStore((s) => s.clearWishlist);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-[60vh]" />;
  }

  // IF EMPTY -> CLEAN FULL-PAGE EMPTY WISHLIST
  if (wishlist.length === 0) {
    return (
      <div className="min-h-[68vh] max-w-6xl mx-auto px-4 flex flex-col items-center justify-center text-center py-16">
        <div className="w-16 h-16 rounded-3xl bg-white border border-[#E8E1D5] flex items-center justify-center mb-4 shadow-2xs">
          <Heart className="w-7 h-7 text-[#8A93A6]" />
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1D2A49]">
          Your wishlist is empty
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6478] mt-1.5 max-w-xs">
          Tap the heart icon on any kitchen utensil to save it here for later.
        </p>

        <div className="mt-6">
          <Link
            href="/"
            className="h-11 px-6 rounded-2xl bg-[#1D2A49] hover:bg-[#131C33] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center transition"
          >
            Explore Kitchen Utensils
          </Link>
        </div>
      </div>
    );
  }

  const handleMoveAllToBag = () => {
    for (const prod of wishlist) {
      if (prod.variants[0]) {
        addItem(prod, prod.variants[0], 1);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-6 pb-24 md:pb-12 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6478] hover:text-[#1D2A49] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D2A49]">
            Saved Wishlist ({wishlist.length})
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleMoveAllToBag}
            className="h-10 px-4 rounded-xl bg-[#1D2A49] hover:bg-[#131C33] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add All to Bag</span>
          </button>

          <button
            type="button"
            onClick={clearWishlist}
            className="text-xs font-bold text-[#5B6478] hover:text-red-600 underline px-2"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
