"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, X, Plus } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { Product } from "@/types";
import { formatMoney } from "@/lib/currency";

const UTENSIL_CHIPS = [
  "Silicone Set",
  "Spatula",
  "Damascus Knife",
  "Tongs",
  "Soup Ladle",
  "Whisk",
  "Measuring Spoons",
  "Shears",
];

export function InstantSearchModal() {
  const isSearchOpen = useShopStore((s) => s.isSearchOpen);
  const setSearchOpen = useShopStore((s) => s.setSearchOpen);
  const addItem = useShopStore((s) => s.addItem);
  const setQuickAddProduct = useShopStore((s) => s.setQuickAddProduct);
  const currency = useShopStore((s) => s.currency);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}`
        );
        const data = await res.json();
        if (!cancelled) {
          setResults(data.products ?? []);
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 100);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center sm:pt-10"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full h-full sm:h-auto sm:max-h-[82vh] sm:max-w-xl bg-[#FAF8F5] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input */}
        <div className="p-3.5 sm:p-4 bg-white border-b border-[#E7E2DA] flex items-center gap-2.5">
          <Search className="w-5 h-5 text-[#C25E43] shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search kitchen utensils (spatulas, knives, tongs, ladles...)"
            className="w-full bg-transparent text-sm sm:text-base text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-[#78716C] px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] flex items-center justify-center shrink-0"
            aria-label="Close search"
          >
            <X className="w-4 h-4 text-[#1C1917]" />
          </button>
        </div>

        {/* Popular Utensil Chips */}
        <div className="px-4 py-3 border-b border-[#E7E2DA] bg-[#FAF8F5] space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
            Popular Kitchen Utensils
          </p>
          <div className="flex flex-wrap gap-1.5">
            {UTENSIL_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                  query.toLowerCase() === chip.toLowerCase()
                    ? "bg-[#C25E43] text-white border-[#C25E43]"
                    : "bg-white text-[#44403C] border-[#E7E2DA]"
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-2.5">
          {loading ? (
            <div className="text-center py-10 text-sm text-[#78716C]">
              Searching kitchen utensils...
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12 space-y-1.5">
              <p className="font-semibold text-sm text-[#1C1917]">
                No kitchen utensils matched &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#78716C]">
                Try &ldquo;spatula&rdquo;, &ldquo;knife&rdquo;,
                &ldquo;tongs&rdquo;, or &ldquo;ladle&rdquo;.
              </p>
            </div>
          ) : (
            results.map((p) => {
              const v = p.variants[0];
              if (!v) return null;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#E7E2DA] p-2.5 flex items-center justify-between gap-3"
                >
                  <Link
                    href={`/product/${p.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 flex-1 min-w-0"
                  >
                    <img
                      src={p.images[0] || "/icon.svg"}
                      alt={p.name}
                      className="w-14 h-14 rounded-xl object-cover bg-[#F6F2EC] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-[#8C7A6B]">
                        {p.categoryName}
                      </p>
                      <h4 className="font-semibold text-xs sm:text-sm text-[#1C1917] truncate">
                        {p.name}
                      </h4>
                      <div className="font-bold text-xs sm:text-sm text-[#1C1917] mt-0.5">
                        {formatMoney(v.priceCents, currency)}
                      </div>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      if (p.variants.length === 1) {
                        addItem(p, v, 1);
                      } else {
                        setQuickAddProduct(p);
                      }
                    }}
                    className="h-9 px-3 rounded-xl bg-[#C25E43] text-white text-xs font-extrabold flex items-center gap-1 shrink-0 active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ADD</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
