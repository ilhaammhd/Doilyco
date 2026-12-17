"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Category, Product } from "@/types";
import { STORE_DIVISIONS } from "@/lib/divisions";
import { useShopStore } from "@/store/useShopStore";
import { ProductCard } from "@/components/product/ProductCard";
import { DoilycoDailyComingSoon } from "@/components/home/DoilycoDailyComingSoon";

export const UTENSIL_CATEGORY_THUMBNAILS: Record<string, string> = {
  "utensil-sets-holders": "/api/art/artisan-silicone-acacia-utensil-set?v=1",
  "spatulas-turners": "/api/art/seamless-unibody-silicone-spatula-trio?v=1",
  "knives-chopping": "/api/art/forged-8-inch-damascus-chefs-knife?v=1",
  "tongs-grabbers": "/api/art/one-hand-locking-silicone-tongs-duo?v=1",
  "ladles-serving-spoons": "/api/art/drip-free-pour-spout-soup-ladle-set?v=1",
  "whisks-baking-tools": "/api/art/french-balloon-whisk-basting-brush-duo?v=1",
  "strainers-skimmers": "/api/art/woven-spider-skimmer-fine-strainer-duo?v=1",
  "measuring-prep-tools": "/api/art/engraved-measuring-cups-spoons-peeler-kit?v=1",
};

interface Props {
  categories: Category[];
  products: Product[];
}

export function ZeptoSplitCategoriesClient({ categories, products }: Props) {
  const activeStore = useShopStore((s) => s.activeStore);
  const [mounted, setMounted] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );

  const shellRef = useRef<HTMLDivElement>(null);
  const rightPaneRef = useRef<HTMLDivElement>(null);
  const [paneHeight, setPaneHeight] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Measure exact remaining viewport height so Left Sidebar & Right Grid scroll 100% independently
  useEffect(() => {
    function updateHeight() {
      if (!shellRef.current) return;
      const top = shellRef.current.getBoundingClientRect().top;
      const isMobile = window.innerWidth < 768;
      const bottomNavOffset = isMobile ? 56 : 0;
      const available = Math.max(320, window.innerHeight - top - bottomNavOffset);
      setPaneHeight(available);
    }

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, [mounted, activeStore]);

  // Reset right product pane scroll position to top when switching category in left sidebar
  useEffect(() => {
    if (rightPaneRef.current) {
      rightPaneRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [selectedSlug]);

  const currentStore = mounted ? activeStore : "homes";

  const division = STORE_DIVISIONS.homes;
  const storeCategories = useMemo(
    () => categories.filter((c) => division.categorySlugs.includes(c.slug)),
    [categories, division]
  );

  const storeProducts = useMemo(
    () =>
      products.filter(
        (p) => p.categorySlug && division.categorySlugs.includes(p.categorySlug)
      ),
    [products, division]
  );

  const visibleProducts = useMemo(() => {
    const base =
      selectedSlug === "all"
        ? storeProducts
        : storeProducts.filter((p) => p.categorySlug === selectedSlug);

    const list = [...base];
    if (sortBy === "price-asc") {
      list.sort(
        (a, b) =>
          (a.variants[0]?.priceCents ?? 0) - (b.variants[0]?.priceCents ?? 0)
      );
    } else if (sortBy === "price-desc") {
      list.sort(
        (a, b) =>
          (b.variants[0]?.priceCents ?? 0) - (a.variants[0]?.priceCents ?? 0)
      );
    }
    return list;
  }, [storeProducts, selectedSlug, sortBy]);

  if (currentStore === "daily") {
    return <DoilycoDailyComingSoon />;
  }

  const activeCategoryName =
    selectedSlug === "all"
      ? "All Kitchen Utensils"
      : storeCategories.find((c) => c.slug === selectedSlug)?.name ??
        "Kitchen Utensils";

  return (
    <div
      ref={shellRef}
      style={paneHeight ? { height: `${paneHeight}px` } : undefined}
      className="max-w-6xl mx-auto flex h-[calc(100dvh-212px)] md:h-[calc(100dvh-166px)] overflow-hidden"
    >
      {/* INDEPENDENT SCROLL CONTAINER #1: LEFT CATEGORY SIDEBAR */}
      <aside
        aria-label="Utensil category rail"
        className="w-[88px] sm:w-52 h-full shrink-0 bg-white border-r border-[#E8E1D5] overflow-y-auto overscroll-contain py-2 pb-16 space-y-1"
      >
        <button
          type="button"
          onClick={() => setSelectedSlug("all")}
          className={`relative w-full py-2.5 px-1.5 sm:px-3 flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 text-center sm:text-left transition ${
            selectedSlug === "all" ? "bg-[#F9F6EF]" : "hover:bg-[#FAF8F4]"
          }`}
        >
          {selectedSlug === "all" && (
            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#1D2A49]" />
          )}
          <img
            src="/api/art/artisan-silicone-acacia-utensil-set?v=1"
            alt="All Kitchen Utensils"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl object-cover bg-[#F9F6EF] border border-[#E8E1D5] shrink-0"
          />
          <span
            className={`text-[10px] sm:text-xs leading-tight ${
              selectedSlug === "all"
                ? "font-extrabold text-[#1D2A49]"
                : "font-medium text-[#5B6478]"
            }`}
          >
            All Utensils
          </span>
        </button>

        {storeCategories.map((cat) => {
          const active = selectedSlug === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedSlug(cat.slug)}
              className={`relative w-full py-2.5 px-1.5 sm:px-3 flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 text-center sm:text-left transition ${
                active ? "bg-[#F9F6EF]" : "hover:bg-[#FAF8F4]"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#1D2A49]" />
              )}
              <img
                src={UTENSIL_CATEGORY_THUMBNAILS[cat.slug] || "/icon.svg"}
                alt={cat.name}
                className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl object-cover bg-[#F9F6EF] border border-[#E8E1D5] shrink-0"
              />
              <span
                className={`text-[10px] sm:text-xs leading-tight line-clamp-2 ${
                  active
                    ? "font-extrabold text-[#1D2A49]"
                    : "font-medium text-[#5B6478]"
                }`}
              >
                {cat.name}
              </span>
            </button>
          );
        })}
      </aside>

      {/* INDEPENDENT SCROLL CONTAINER #2: RIGHT PRODUCT GRID */}
      <div
        ref={rightPaneRef}
        className="flex-1 h-full overflow-y-auto overscroll-contain p-2.5 sm:p-5 pb-24 space-y-3"
      >
        {/* Sticky Sub-Header inside Right Scroll Pane */}
        <div className="sticky top-0 z-10 bg-[#F9F6EF]/95 backdrop-blur-xs pb-2 flex items-center justify-between gap-2">
          <div>
            <h1 className="font-extrabold text-sm sm:text-lg text-[#1D2A49]">
              {activeCategoryName}
            </h1>
            <p className="text-[11px] text-[#5B6478]">
              {visibleProducts.length} kitchen utensils ready to ship
            </p>
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as "featured" | "price-asc" | "price-desc"
              )
            }
            aria-label="Sort items"
            className="h-8 px-2.5 rounded-xl bg-white border border-[#E8E1D5] text-[11px] sm:text-xs font-bold text-[#1D2A49]"
          >
            <option value="featured">Recommended</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
          </select>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
