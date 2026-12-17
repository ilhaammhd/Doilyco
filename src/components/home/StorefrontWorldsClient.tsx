"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Tag, Zap, ShieldCheck, Truck } from "lucide-react";
import { Category, Product } from "@/types";
import { useShopStore } from "@/store/useShopStore";
import { ProductCard } from "@/components/product/ProductCard";
import { DoilycoDailyComingSoon } from "@/components/home/DoilycoDailyComingSoon";
import { UTENSIL_CATEGORY_THUMBNAILS } from "@/components/product/ZeptoSplitCategoriesClient";

interface Props {
  categories: Category[];
  products: Product[];
}

export function StorefrontWorldsClient({ categories, products }: Props) {
  const activeStore = useShopStore((s) => s.activeStore);
  const setActiveStore = useShopStore((s) => s.setActiveStore);

  const [mounted, setMounted] = useState(false);
  const [selectedCatSlug, setSelectedCatSlug] = useState<string>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSelectedCatSlug("all");
  }, [activeStore]);

  const currentStore = mounted ? activeStore : "homes";

  if (currentStore === "daily") {
    return <DoilycoDailyComingSoon />;
  }

  // Dynamic categories & products: includes ALL admin-added categories & products!
  const storeCategories = categories;
  const storeProducts = products;

  const filteredProducts =
    selectedCatSlug === "all"
      ? storeProducts
      : storeProducts.filter((p) => p.categorySlug === selectedCatSlug);

  const bestsellers = storeProducts.filter(
    (p) => p.isBestseller || p.isFeatured
  );

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-3.5 pb-12 space-y-5">
      {/* 1. HORIZONTAL SCROLLABLE DYNAMIC CATEGORY TILES */}
      <section aria-label="Shop by category">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-extrabold text-sm sm:text-base text-[#1D2A49] tracking-tight">
            Shop by Category
          </h2>
          <Link
            href="/categories"
            className="text-xs font-bold text-[#1D2A49] flex items-center gap-0.5"
          >
            <span>All Categories ({storeCategories.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex items-start gap-2.5 sm:gap-3.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setSelectedCatSlug("all")}
            className="w-[82px] sm:w-[96px] shrink-0 flex flex-col items-center gap-1.5 text-center group"
          >
            <div
              className={`w-full aspect-square rounded-2xl p-1.5 flex items-center justify-center border-2 transition ${
                selectedCatSlug === "all"
                  ? "bg-white border-[#1D2A49] shadow-xs"
                  : "bg-white border-[#E8E1D5]"
              }`}
            >
              <img
                src="/api/art/artisan-silicone-acacia-utensil-set?v=1"
                alt="All Products"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <span
              className={`text-[11px] sm:text-xs leading-tight line-clamp-2 ${
                selectedCatSlug === "all"
                  ? "font-extrabold text-[#1D2A49]"
                  : "font-semibold text-[#5B6478]"
              }`}
            >
              All Items
            </span>
          </button>

          {storeCategories.map((cat) => {
            const active = selectedCatSlug === cat.slug;
            const thumb =
              cat.image ||
              UTENSIL_CATEGORY_THUMBNAILS[cat.slug] ||
              "/icon.svg";
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatSlug(cat.slug)}
                className="w-[82px] sm:w-[96px] shrink-0 flex flex-col items-center gap-1.5 text-center group"
              >
                <div
                  className={`w-full aspect-square rounded-2xl p-1.5 flex items-center justify-center border-2 transition ${
                    active
                      ? "bg-white border-[#1D2A49] shadow-xs"
                      : "bg-white border-[#E8E1D5] group-hover:border-[#C8B7A1]"
                  }`}
                >
                  <img
                    src={thumb}
                    alt={cat.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
                <span
                  className={`text-[11px] sm:text-xs leading-tight line-clamp-2 ${
                    active
                      ? "font-extrabold text-[#1D2A49]"
                      : "font-semibold text-[#5B6478]"
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. DOILYCO HOME HERO BANNER */}
      <section className="rounded-3xl bg-gradient-to-r from-[#131C33] via-[#1D2A49] to-[#2B3E6B] text-white p-4 sm:p-6 shadow-sm flex items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-lg">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/12 text-[10px] font-extrabold uppercase tracking-wider text-[#E5D3BE]">
            <Zap className="w-3.5 h-3.5 fill-[#E5D3BE] text-[#E5D3BE]" />
            <span>DOILYCO HOME • SPECIAL NEGOTIATED DEALS</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold leading-snug tracking-tight">
            Special Deal Prices on Silicone Spatulas, Damascus Knives &amp;
            Kitchen Essentials
          </h1>
          <p className="text-[11px] sm:text-xs text-white/85">
            <strong className="bg-[#D8C7B3] text-[#131C33] px-1.5 py-0.5 rounded font-extrabold">
              FREE DELIVERY
            </strong>{" "}
            on all orders • COD available (+₹39)
          </p>
        </div>

        <img
          src="/api/art/artisan-silicone-acacia-utensil-set?v=1"
          alt="Doilyco Home"
          className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-[#D8C7B3]/40 shrink-0"
        />
      </section>

      {/* 3. FILTERED VIEW OR DYNAMIC CATEGORY SHELVES */}
      {selectedCatSlug !== "all" ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base sm:text-lg text-[#1D2A49]">
              {storeCategories.find((c) => c.slug === selectedCatSlug)?.name} (
              {filteredProducts.length})
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCatSlug("all")}
              className="text-xs font-bold text-[#1D2A49] underline"
            >
              Show All Products
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E8E1D5] py-10 text-center text-xs text-[#5B6478]">
              No products listed in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Bestsellers Shelf */}
          {bestsellers.length > 0 && (
            <section className="space-y-2.5">
              <div>
                <h2 className="font-extrabold text-base sm:text-lg text-[#1D2A49]">
                  Bestselling Picks &amp; Top Offers
                </h2>
                <p className="text-[11px] text-[#5B6478]">
                  Check product pages for Special Negotiated Deal prices &amp;
                  4+ photos
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
                {bestsellers.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {/* Individual Dynamic Category Shelves */}
          {storeCategories.map((cat) => {
            const catItems = storeProducts.filter(
              (p) => p.categorySlug === cat.slug
            );
            if (catItems.length === 0) return null;

            return (
              <section key={cat.id} className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-[#1D2A49]">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-[#5B6478] line-clamp-1">
                      {cat.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCatSlug(cat.slug)}
                    className="text-xs font-bold text-[#1D2A49] shrink-0 flex items-center gap-0.5"
                  >
                    <span>See all</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
                  {catItems.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}

      {/* 4. TRUST MICRO-STRIP */}
      <section className="grid grid-cols-3 gap-2">
        <div className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#15803D] shrink-0" />
          <span className="text-[11px] font-bold text-[#1D2A49]">
            Free Delivery
          </span>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1D2A49] shrink-0" />
          <span className="text-[11px] font-bold text-[#1D2A49]">
            COD (+₹39)
          </span>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#15803D] shrink-0" />
          <span className="text-[11px] font-bold text-[#1D2A49]">
            Deal Offers
          </span>
        </div>
      </section>

      {/* 5. OFFICIAL DOILYCO DAILY COMING SOON TEASER CARD */}
      <section>
        <button
          type="button"
          onClick={() => {
            setActiveStore("daily");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="w-full rounded-2xl p-4 bg-white border border-[#E8E1D5] hover:border-[#1D2A49] flex items-center justify-between gap-3 text-left transition active:scale-[0.99] shadow-2xs"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-24 sm:w-28 py-1.5 px-2.5 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] shrink-0">
              <img
                src="/logos/doilyco-daily.png"
                alt="doilyco daily"
                className="w-full h-7 object-contain"
              />
            </div>
            <div>
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#1D2A49] text-[#F9F6EF] text-[9px] font-extrabold uppercase tracking-wider mb-1">
                Coming Soon
              </span>
              <p className="text-[11px] sm:text-xs text-[#5B6478]">
                Tap to preview &amp; join early access for launch day!
              </p>
            </div>
          </div>

          <span className="px-3 py-1.5 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-[#1D2A49] text-xs font-bold shrink-0 flex items-center gap-1">
            <span>Preview</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>
    </div>
  );
}
