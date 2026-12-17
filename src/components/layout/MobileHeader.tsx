"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  MessageCircle,
  ChevronRight,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { StoreDivisionSlug } from "@/lib/divisions";
import { useEffect, useState } from "react";

export function MobileHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const activeStore = useShopStore((s) => s.activeStore);
  const setActiveStore = useShopStore((s) => s.setActiveStore);
  const items = useShopStore((s) => s.items);
  const wishlist = useShopStore((s) => s.wishlist);
  const setSearchOpen = useShopStore((s) => s.setSearchOpen);
  const loadSettings = useShopStore((s) => s.loadSettings);
  const toastMessage = useShopStore((s) => s.toastMessage);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    loadSettings();
  }, [loadSettings]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const currentStore: StoreDivisionSlug = mounted ? activeStore : "homes";
  const isHomes = currentStore === "homes";
  const totalBagCount = mounted
    ? items.reduce((acc, it) => acc + it.quantity, 0)
    : 0;
  const wishlistCount = mounted ? wishlist.length : 0;

  const handleSwitchStore = (nextStore: StoreDivisionSlug) => {
    setActiveStore(nextStore);
    if (pathname !== "/" && pathname !== "/categories") {
      router.push("/");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-gradient-to-b from-[#131C33] via-[#1D2A49] to-[#24345A] text-white shadow-md">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-2.5 pb-3 space-y-2.5">
          {/* ROW 1: Zepto-Style Dual Official Logo Switcher (Full-width on mobile) */}
          <div className="flex items-center justify-between gap-3">
            <div className="w-full md:max-w-md grid grid-cols-2 gap-1.5 bg-[#0E1526]/65 p-1.5 rounded-2xl border border-white/10">
              {/* Tab 1: Official doilyco home Logo */}
              <button
                type="button"
                onClick={() => handleSwitchStore("homes")}
                aria-label="Switch to Doilyco Home"
                className={`h-13 sm:h-14 px-3 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  isHomes
                    ? "bg-[#F9F6EF] shadow-sm scale-[1.01]"
                    : "hover:bg-white/8 opacity-80 hover:opacity-100"
                }`}
              >
                <img
                  src={
                    isHomes
                      ? "/logos/doilyco-home.png"
                      : "/logos/doilyco-home-light.png"
                  }
                  alt="doilyco home"
                  className="h-9 sm:h-10 w-auto object-contain select-none"
                />
              </button>

              {/* Tab 2: Official doilyco daily Logo + SOON Badge */}
              <button
                type="button"
                onClick={() => handleSwitchStore("daily")}
                aria-label="Switch to Doilyco Daily (Coming Soon)"
                className={`relative h-13 sm:h-14 px-3 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  !isHomes
                    ? "bg-[#F9F6EF] shadow-sm scale-[1.01]"
                    : "hover:bg-white/8 opacity-80 hover:opacity-100"
                }`}
              >
                <img
                  src={
                    !isHomes
                      ? "/logos/doilyco-daily.png"
                      : "/logos/doilyco-daily-light.png"
                  }
                  alt="doilyco daily"
                  className="h-9 sm:h-10 w-auto object-contain select-none"
                />
                <span
                  className={`absolute top-1 right-1.5 px-1.5 py-0.5 rounded-md text-[8px] font-extrabold uppercase tracking-wider leading-none ${
                    !isHomes
                      ? "bg-[#1D2A49] text-[#F9F6EF]"
                      : "bg-[#D8C7B3] text-[#131C33]"
                  }`}
                >
                  Soon
                </span>
              </button>
            </div>

            {/* Desktop-Only Full-Page Wishlist & Bag Links (Hidden on mobile view) */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <Link
                href="/wishlist"
                className={`h-10 px-3.5 rounded-xl flex items-center gap-1.5 text-xs font-extrabold border transition ${
                  pathname === "/wishlist"
                    ? "bg-[#F9F6EF] text-[#1D2A49] border-[#F9F6EF]"
                    : "bg-white/10 hover:bg-white/18 text-white border-white/15"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    wishlistCount > 0
                      ? "fill-[#FB7185] text-[#FB7185]"
                      : "text-current"
                  }`}
                />
                <span>Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="min-w-5 h-5 px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-extrabold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href="/bag"
                className="relative h-10 px-4 rounded-xl bg-[#F9F6EF] text-[#1D2A49] hover:bg-white flex items-center gap-1.5 text-xs font-extrabold shadow-xs"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Bag</span>
                {totalBagCount > 0 && (
                  <span className="min-w-5 h-5 px-1 rounded-full bg-[#1D2A49] text-white text-[10px] font-extrabold flex items-center justify-center">
                    {totalBagCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* ROW 2: Free Delivery & COD Policy Strip */}
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-white/90 px-0.5">
            <Link href="/" className="flex items-center gap-1.5 truncate">
              <span className="inline-flex items-center gap-1 font-extrabold text-[#4ADE80]">
                <MessageCircle className="w-3.5 h-3.5 fill-[#4ADE80] text-[#131C33]" />
                <span>{isHomes ? "FREE DELIVERY" : "COMING SOON"}</span>
              </span>
              <span className="font-medium truncate">
                {isHomes
                  ? "Free Delivery on All Orders • COD Available (+₹39)"
                  : "doilyco daily — Launching Soon • Join Early Access"}
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-75 shrink-0" />
            </Link>

            <span className="hidden md:inline text-[11px] text-[#E5D3BE] font-medium shrink-0">
              1-Tap WhatsApp Order • No Login Needed
            </span>
          </div>

          {/* ROW 3: Zepto-Style Full-Width Embedded Search Bar */}
          {isHomes && !pathname?.startsWith("/bag") && (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-full h-10 sm:h-11 px-3.5 rounded-2xl bg-[#F9F6EF] text-left flex items-center justify-between gap-2.5 shadow-sm active:scale-[0.995] transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search className="w-4 h-4 text-[#1D2A49] shrink-0" />
                <span className="text-xs sm:text-sm text-[#5B6478] truncate">
                  Search kitchen utensils &ldquo;spatulas, chef knife, tongs,
                  ladle...&rdquo;
                </span>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#1D2A49]/10 text-[#1D2A49] shrink-0">
                HOME
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Feedback Toast */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#131C33] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#4ADE80]" />
          <span>{toastMessage}</span>
          {toastMessage.includes("bag") && (
            <Link
              href="/bag"
              className="text-[#D8C7B3] font-extrabold underline ml-1"
            >
              Open Bag
            </Link>
          )}
          {toastMessage.includes("wishlist") && (
            <Link
              href="/wishlist"
              className="text-[#D8C7B3] font-extrabold underline ml-1"
            >
              View
            </Link>
          )}
        </div>
      )}
    </>
  );
}
