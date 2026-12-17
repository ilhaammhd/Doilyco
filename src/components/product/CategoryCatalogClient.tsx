"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, Search } from "lucide-react";
import { Category, Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";

interface Props {
  title: string;
  subtitle?: string;
  categories: Category[];
  initialProducts: Product[];
  activeCategorySlug: string;
}

export function CategoryCatalogClient({
  title,
  subtitle,
  categories,
  initialProducts,
  activeCategorySlug,
}: Props) {
  const [sortBy, setSortBy] = useState<
    "featured" | "price-asc" | "price-desc" | "rating"
  >("featured");
  const [filterText, setFilterText] = useState("");

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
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
  }, [initialProducts, filterText, sortBy]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1D2A49]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#5B6478] mt-1">{subtitle}</p>
        )}
      </div>

      {/* Category Switcher Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        <Link
          href="/categories"
          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
            activeCategorySlug === "all"
              ? "bg-[#1D2A49] text-white border-[#1D2A49]"
              : "bg-white text-[#1D2A49] border-[#E8E1D5]"
          }`}
        >
          All Utensils
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/category/${c.slug}`}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
              activeCategorySlug === c.slug
                ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                : "bg-white text-[#1D2A49] border-[#E8E1D5]"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {/* Sticky Filter & Sort Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8A93A6] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter within this collection..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-xs sm:text-sm text-[#1D2A49] focus:outline-none focus:border-[#1D2A49]"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#5B6478]">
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
            className="h-9 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-xs font-bold text-[#1D2A49] focus:outline-none"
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
        <div className="bg-white rounded-2xl border border-[#E8E1D5] py-12 text-center">
          <p className="font-semibold text-sm text-[#1D2A49]">
            No products matched your filter.
          </p>
          <button
            type="button"
            onClick={() => setFilterText("")}
            className="mt-2 text-xs font-bold text-[#1D2A49] underline"
          >
            Reset filter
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
