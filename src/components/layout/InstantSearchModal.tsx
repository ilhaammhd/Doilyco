"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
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
  const items = useShopStore((s) => s.items);
  const addItem = useShopStore((s) => s.addItem);
  const updateQuantity = useShopStore((s) => s.updateQuantity);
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
      className="fixed inset-0 z-50 bg-[#131C33]/55 backdrop-blur-xs flex items-start justify-center sm:pt-10"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full h-full sm:h-auto sm:max-h-[82vh] sm:max-w-xl bg-[#F9F6EF] sm:rounded-3xl border border-[#E8E1D5] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navy-Themed Search Input Bar */}
        <div className="p-3.5 sm:p-4 bg-[#1D2A49] text-white flex items-center gap-2.5">
          <div className="flex-1 h-10 sm:h-11 px-3.5 rounded-2xl bg-[#F9F6EF] flex items-center gap-2.5">
            <Search className="w-4 h-4 text-[#1D2A49] shrink-0" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search kitchen utensils (spatulas, knives, tongs, ladles...)"
              className="w-full bg-transparent text-xs sm:text-sm text-[#1D2A49] placeholder:text-[#5B6478] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-xs font-semibold text-[#5B6478] hover:text-[#1D2A49] px-1.5"
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="w-10 h-10 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/15 flex items-center justify-center shrink-0 transition"
            aria-label="Close search"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Popular Utensil Chips */}
        <div className="px-4 py-3 border-b border-[#E8E1D5] bg-white space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B6478]">
            Popular Kitchen Utensils
          </p>
          <div className="flex flex-wrap gap-1.5">
            {UTENSIL_CHIPS.map((chip) => {
              const active = query.toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(active ? "" : chip)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                    active
                      ? "bg-[#1D2A49] text-[#F9F6EF] border-[#1D2A49]"
                      : "bg-[#F9F6EF] text-[#1D2A49] border-[#E8E1D5] hover:border-[#1D2A49]"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-2.5">
          {loading ? (
            <div className="text-center py-10 text-sm text-[#5B6478]">
              Searching kitchen utensils...
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12 space-y-1.5">
              <p className="font-bold text-sm text-[#1D2A49]">
                No kitchen utensils matched &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#5B6478]">
                Try &ldquo;spatula&rdquo;, &ldquo;knife&rdquo;,
                &ldquo;tongs&rdquo;, or &ldquo;ladle&rdquo;.
              </p>
            </div>
          ) : (
            results.map((p) => {
              const v = p.variants[0];
              if (!v) return null;
              const matchingCartItems = items.filter(
                (i) => i.productId === p.id
              );
              const inBagQty = matchingCartItems.reduce(
                (acc, i) => acc + i.quantity,
                0
              );

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 flex items-center justify-between gap-3 shadow-2xs"
                >
                  <Link
                    href={`/product/${p.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 flex-1 min-w-0"
                  >
                    <img
                      src={p.images[0] || "/icon.svg"}
                      alt={p.name}
                      className="w-14 h-14 rounded-xl object-cover bg-[#F9F6EF] border border-[#E8E1D5] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-[#5B6478]">
                        {p.categoryName}
                      </p>
                      <h4 className="font-bold text-xs sm:text-sm text-[#1D2A49] truncate">
                        {p.name}
                      </h4>
                      <div className="font-extrabold text-xs sm:text-sm text-[#1D2A49] mt-0.5">
                        {formatMoney(v.priceCents, currency)}
                      </div>
                    </div>
                  </Link>

                  {inBagQty > 0 ? (
                    <div className="h-9 min-w-[78px] rounded-xl bg-[#1D2A49] text-white font-extrabold text-xs flex items-center justify-between px-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (matchingCartItems.length === 1) {
                            updateQuantity(
                              matchingCartItems[0].variantId,
                              matchingCartItems[0].quantity - 1
                            );
                          } else {
                            setSearchOpen(false);
                            setQuickAddProduct(p);
                          }
                        }}
                        className="w-6 h-7 flex items-center justify-center text-base leading-none"
                      >
                        −
                      </button>
                      <span className="px-1 text-xs font-extrabold">
                        {inBagQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (p.variants.length === 1) {
                            addItem(p, v, 1);
                          } else if (matchingCartItems.length === 1) {
                            updateQuantity(
                              matchingCartItems[0].variantId,
                              matchingCartItems[0].quantity + 1
                            );
                          } else {
                            setSearchOpen(false);
                            setQuickAddProduct(p);
                          }
                        }}
                        className="w-6 h-7 flex items-center justify-center text-base leading-none"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (p.variants.length === 1) {
                          addItem(p, v, 1);
                        } else {
                          setSearchOpen(false);
                          setQuickAddProduct(p);
                        }
                      }}
                      className="h-9 min-w-[74px] px-3 rounded-xl bg-white border-2 border-[#1D2A49] text-[#1D2A49] hover:bg-[#F9F6EF] text-xs font-extrabold flex items-center justify-center shrink-0 active:scale-95 transition"
                    >
                      ADD
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
