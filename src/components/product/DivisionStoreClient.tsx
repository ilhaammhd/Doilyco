"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Category, Product } from "@/types";
import { StoreDivisionSlug } from "@/lib/divisions";
import { useShopStore } from "@/store/useShopStore";
import { ProductCard } from "@/components/product/ProductCard";

interface Props {
  divisionSlug: StoreDivisionSlug;
  accentColor: string;
  categories: Category[];
  products: Product[];
}

export function DivisionStoreClient({
  divisionSlug,
  accentColor,
  categories,
  products,
}: Props) {
  const setActiveStore = useShopStore((s) => s.setActiveStore);
  useEffect(() => {
    setActiveStore(divisionSlug);
  }, [divisionSlug, setActiveStore]);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "featured" | "price-asc" | "price-desc" | "rating"
  >("featured");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort(
        (a, b) =>
          (a.variants[0]?.priceCents ?? 0) - (b.variants[0]?.priceCents ?? 0)
      );
    } else if (sortBy === "price-desc") {
      sorted.sort(
        (a, b) =>
          (b.variants[0]?.priceCents ?? 0) - (a.variants[0]?.priceCents ?? 0)
      );
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="space-y-4">
      {/* Sub-category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          style={
            selectedCategory === "all"
              ? { backgroundColor: accentColor, borderColor: accentColor }
              : undefined
          }
          className={`shrink-0 h-9 px-4 rounded-full text-xs font-bold border whitespace-nowrap transition ${
            selectedCategory === "all"
              ? "text-white"
              : "bg-white text-[#44403C] border-[#E7E2DA]"
          }`}
        >
          All {divisionSlug === "homes" ? "Doilyco Homes" : "Doilyco Daily"} (
          {products.length})
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              style={
                active
                  ? { backgroundColor: accentColor, borderColor: accentColor }
                  : undefined
              }
              className={`shrink-0 h-9 px-4 rounded-full text-xs font-bold border whitespace-nowrap transition ${
                active
                  ? "text-white"
                  : "bg-white text-[#44403C] border-[#E7E2DA]"
              }`}
            >
              {cat.name} ({cat.productCount ?? 0})
            </button>
          );
        })}
      </div>

      {/* Filter & Sort Bar */}
      <div className="bg-white rounded-2xl border border-[#E7E2DA] p-2.5 flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search inside ${
              divisionSlug === "homes" ? "Doilyco Homes" : "Doilyco Daily"
            }...`}
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-xs sm:text-sm text-[#1D2A49] focus:outline-none focus:border-[#1D2A49]"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#78716C]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{filtered.length} items</span>
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | "featured"
                  | "price-asc"
                  | "price-desc"
                  | "rating"
              )
            }
            aria-label="Sort products"
            className="h-9 px-3 rounded-xl bg-[#FAF8F5] border border-[#E7E2DA] text-xs font-semibold text-[#1C1917] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E7E2DA] py-12 text-center">
          <p className="font-semibold text-sm text-[#1C1917]">
            No products matched your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-2 text-xs font-bold text-[#1D2A49] underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
