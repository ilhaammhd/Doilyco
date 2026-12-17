"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, Heart, ShoppingBag } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { useEffect, useState } from "react";

export function BottomNavBar() {
  const pathname = usePathname();
  const items = useShopStore((s) => s.items);
  const wishlist = useShopStore((s) => s.wishlist);
  const setSearchOpen = useShopStore((s) => s.setSearchOpen);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/product/")
  ) {
    return null;
  }

  const totalBagCount = mounted
    ? items.reduce((acc, it) => acc + it.quantity, 0)
    : 0;
  const wishlistCount = mounted ? wishlist.length : 0;

  const isCategoriesActive =
    pathname?.startsWith("/categor") || pathname?.startsWith("/store");

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E1D5] pb-safe"
    >
      <div className="grid grid-cols-5 h-14 max-w-md mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] transition ${
            pathname === "/"
              ? "text-[#1D2A49] font-extrabold"
              : "text-[#5B6478] font-medium"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/categories"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] transition ${
            isCategoriesActive
              ? "text-[#1D2A49] font-extrabold"
              : "text-[#5B6478] font-medium"
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>Categories</span>
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#5B6478]"
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>

        <Link
          href="/wishlist"
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] transition ${
            pathname === "/wishlist"
              ? "text-[#1D2A49] font-extrabold"
              : "text-[#5B6478] font-medium"
          }`}
        >
          <div className="relative">
            <Heart
              className={`w-5 h-5 ${
                pathname === "/wishlist" && wishlistCount > 0
                  ? "fill-[#E11D48] text-[#E11D48]"
                  : ""
              }`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </div>
          <span>Wishlist</span>
        </Link>

        <Link
          href="/bag"
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] transition ${
            pathname === "/bag"
              ? "text-[#1D2A49] font-extrabold"
              : "text-[#5B6478] font-medium"
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalBagCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#1D2A49] text-white text-[10px] font-bold flex items-center justify-center">
                {totalBagCount}
              </span>
            )}
          </div>
          <span>Bag</span>
        </Link>
      </div>
    </nav>
  );
}
