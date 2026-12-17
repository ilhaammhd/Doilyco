"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, CurrencyCode, Product, ProductVariant } from "@/types";
import { StoreDivisionSlug } from "@/lib/divisions";

interface SavedCustomerProfile {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
}

interface ShopState {
  activeStore: StoreDivisionSlug;
  whatsappNumber: string;
  items: CartItem[];
  wishlist: Product[];
  currency: CurrencyCode;
  isSearchOpen: boolean;
  quickAddProduct: Product | null;
  savedProfile: SavedCustomerProfile | null;
  toastMessage: string | null;

  setActiveStore: (store: StoreDivisionSlug) => void;
  setWhatsappNumber: (phone: string) => void;
  loadSettings: () => Promise<void>;
  setCurrency: (currency: CurrencyCode) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickAddProduct: (product: Product | null) => void;
  showToast: (msg: string) => void;

  addItem: (
    product: Product,
    variant: ProductVariant,
    qty?: number
  ) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;

  toggleWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;

  saveCustomerProfile: (profile: SavedCustomerProfile) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      activeStore: "homes",
      whatsappNumber: "919876543210",
      items: [],
      wishlist: [],
      currency: "INR",
      isSearchOpen: false,
      quickAddProduct: null,
      savedProfile: null,
      toastMessage: null,

      setActiveStore: (activeStore) => set({ activeStore }),
      setWhatsappNumber: (whatsappNumber) => set({ whatsappNumber }),
      loadSettings: async () => {
        try {
          const res = await fetch("/api/settings");
          if (res.ok) {
            const data = await res.json();
            if (data.whatsappNumber) {
              set({ whatsappNumber: data.whatsappNumber });
            }
          }
        } catch {
          // keep default
        }
      },
      setCurrency: (currency) => set({ currency }),
      setSearchOpen: (open) => set({ isSearchOpen: open }),
      setQuickAddProduct: (product) => set({ quickAddProduct: product }),

      showToast: (msg) => {
        set({ toastMessage: msg });
        setTimeout(() => {
          if (get().toastMessage === msg) {
            set({ toastMessage: null });
          }
        }, 2400);
      },

      addItem: (product, variant, qty = 1) => {
        const current = get().items;
        const existingIndex = current.findIndex(
          (i) => i.variantId === variant.id
        );
        let next: CartItem[];

        if (existingIndex >= 0) {
          next = current.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  quantity: Math.min(variant.stockQty, item.quantity + qty),
                }
              : item
          );
        } else {
          next = [
            ...current,
            {
              variantId: variant.id,
              productId: product.id,
              slug: product.slug,
              productName: product.name,
              variantLabel: variant.label,
              colorHex: variant.colorHex,
              image: product.images[0] || "/icon.svg",
              unitCents: variant.priceCents,
              compareAtCents: variant.compareAtCents,
              negotiatedCents: variant.negotiatedCents,
              quantity: Math.min(variant.stockQty, qty),
              maxStock: variant.stockQty,
            },
          ];
        }

        set({
          items: next,
          quickAddProduct: null,
        });

        get().showToast(
          `Added ${product.name.split(" ").slice(0, 3).join(" ")} to bag`
        );
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          set({
            items: get().items.filter((i) => i.variantId !== variantId),
          });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(i.maxStock, quantity) }
              : i
          ),
        });
      },

      removeItem: (variantId) =>
        set({
          items: get().items.filter((i) => i.variantId !== variantId),
        }),

      clearCart: () => set({ items: [] }),

      toggleWishlist: (product) => {
        const current = get().wishlist;
        const exists = current.some((p) => p.id === product.id);
        if (exists) {
          set({ wishlist: current.filter((p) => p.id !== product.id) });
          get().showToast("Removed from wishlist");
        } else {
          set({ wishlist: [product, ...current] });
          get().showToast("Saved to wishlist");
        }
      },

      removeFromWishlist: (productId) =>
        set({
          wishlist: get().wishlist.filter((p) => p.id !== productId),
        }),

      clearWishlist: () => set({ wishlist: [] }),

      saveCustomerProfile: (profile) => set({ savedProfile: profile }),
    }),
    {
      name: "doilyco-shop-storage",
      partialize: (state) => ({
        activeStore: state.activeStore,
        whatsappNumber: state.whatsappNumber,
        items: state.items,
        wishlist: state.wishlist,
        currency: state.currency,
        savedProfile: state.savedProfile,
      }),
    }
  )
);
