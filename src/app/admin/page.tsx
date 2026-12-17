"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  PlusCircle,
  ClipboardList,
  ArrowLeft,
  Check,
  MessageCircle,
  AlertTriangle,
} from "lucide-react";
import { Category, Order, Product } from "@/types";
import { formatMoney } from "@/lib/currency";
import { useShopStore } from "@/store/useShopStore";

const ADMIN_DEMO_PIN = "2026";

export default function AdminDashboardPage() {
  const currency = useShopStore((s) => s.currency);
  const setStoreWhatsappInState = useShopStore((s) => s.setWhatsappNumber);

  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const [tab, setTab] = useState<"inventory" | "add" | "inquiries">("inventory");
  const [whatsappInput, setWhatsappInput] = useState("919876543210");
  const [savingWa, setSavingWa] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add Product Form State
  const [newName, setNewName] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCatId, setNewCatId] = useState("cat_sets");
  const [newBadge, setNewBadge] = useState("New Arrival");
  const [newVariantLabel, setNewVariantLabel] = useState("Standard");
  const [newPriceUsd, setNewPriceUsd] = useState("29");
  const [newCompareUsd, setNewCompareUsd] = useState("38");
  const [newStock, setNewStock] = useState("30");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [creating, setCreating] = useState(false);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2800);
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [ordRes, prodRes, setRes] = await Promise.all([
        fetch("/api/orders?admin=1"),
        fetch("/api/admin/products"),
        fetch("/api/settings"),
      ]);
      const ordData = await ordRes.json();
      const prodData = await prodRes.json();
      const setData = await setRes.json();

      setOrders(ordData.orders ?? []);
      setProducts(prodData.products ?? []);
      setCategories(prodData.categories ?? []);
      if (setData.whatsappNumber) {
        setWhatsappInput(setData.whatsappNumber);
      }
      if (prodData.categories?.[0] && !newCatId) {
        setNewCatId(prodData.categories[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked) {
      fetchAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === ADMIN_DEMO_PIN) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleSaveWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWa(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappNumber: whatsappInput }),
      });
      const data = await res.json();
      if (res.ok && data.whatsappNumber) {
        setWhatsappInput(data.whatsappNumber);
        setStoreWhatsappInState(data.whatsappNumber);
        notify(`WhatsApp number saved (+${data.whatsappNumber})`);
      } else {
        notify(data.error || "Invalid phone number");
      }
    } finally {
      setSavingWa(false);
    }
  };

  const handleStockAdjust = async (variantId: string, nextStock: number) => {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, stockQty: Math.max(0, nextStock) }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => ({
          ...p,
          variants: p.variants.map((v) =>
            v.id === variantId
              ? { ...v, stockQty: Math.max(0, nextStock) }
              : v
          ),
        }))
      );
      notify("Inventory updated");
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          subtitle: newSubtitle || "Curated Doilyco Kitchen Utensil",
          description:
            newDesc ||
            "Crafted for effortless daily cooking and lasting durability.",
          categoryId: newCatId,
          badge: newBadge,
          variantLabel: newVariantLabel || "Standard",
          priceCents: Math.round(Number(newPriceUsd || 25) * 100),
          compareAtCents: newCompareUsd
            ? Math.round(Number(newCompareUsd) * 100)
            : undefined,
          stockQty: Number(newStock || 25),
          imageUrl: newImageUrl || undefined,
          isFeatured: true,
        }),
      });
      if (res.ok) {
        setNewName("");
        setNewSubtitle("");
        setNewDesc("");
        setNewImageUrl("");
        await fetchAdminData();
        setTab("inventory");
        notify("New product published to storefront!");
      }
    } finally {
      setCreating(false);
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F9F6EF] flex items-center justify-center p-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm bg-white rounded-3xl border border-[#E8E1D5] p-6 shadow-md space-y-4 text-center"
        >
          <div className="w-40 mx-auto py-2 px-4 rounded-2xl bg-[#F9F6EF] border border-[#E8E1D5]">
            <img
              src="/logos/doilyco-main.png"
              alt="doilyco"
              className="w-full h-auto object-contain"
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#1D2A49]">
              Admin Only Login
            </h1>
            <p className="text-xs text-[#5B6478] mt-1">
              Staff-only portal for managing products &amp; WhatsApp order
              routing.
            </p>
          </div>

          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter Admin PIN"
            className="w-full h-11 px-4 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-center font-mono text-lg tracking-widest"
          />
          {pinError && (
            <p className="text-xs text-red-600 font-semibold">
              Incorrect Admin PIN.
            </p>
          )}

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#1D2A49] text-white font-bold text-sm"
          >
            Sign In to Admin
          </button>
        </form>
      </div>
    );
  }

  const lowStockCount = products.reduce(
    (acc, p) => acc + p.variants.filter((v) => v.stockQty <= 15).length,
    0
  );

  return (
    <div className="min-h-screen bg-[#F9F6EF] pb-16">
      <header className="sticky top-0 z-30 bg-[#131C33] text-white px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/logos/doilyco-main-light.png"
            alt="doilyco"
            className="h-7 w-auto object-contain"
          />
          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/12 text-[#D8C7B3]">
            Admin
          </span>
        </div>

        <Link
          href="/"
          className="px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>View Storefront</span>
        </Link>
      </header>

      {feedback && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#131C33] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-[#4ADE80]" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-5 space-y-5">
        {/* Direct WhatsApp Receiving Number Configuration */}
        <form
          onSubmit={handleSaveWhatsApp}
          className="bg-white rounded-3xl border border-[#E8E1D5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EBF7EE] text-[#16A34A] flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-[#1D2A49]">
                Store WhatsApp Order Number
              </h2>
              <p className="text-xs text-[#5B6478]">
                All customer orders redirect to this WhatsApp number with the
                product photo &amp; link (include country code, e.g.{" "}
                <code>919876543210</code>).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              type="tel"
              required
              value={whatsappInput}
              onChange={(e) => setWhatsappInput(e.target.value)}
              placeholder="919876543210"
              className="h-10 w-44 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] font-mono text-sm text-[#1D2A49]"
            />
            <button
              type="submit"
              disabled={savingWa}
              className="h-10 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold"
            >
              {savingWa ? "Saving..." : "Save Number"}
            </button>
          </div>
        </form>

        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-[#E8E1D5] p-4">
            <div className="text-xs text-[#5B6478]">Live Utensil Products</div>
            <p className="font-extrabold text-xl text-[#1D2A49] mt-1">
              {products.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E1D5] p-4">
            <div className="flex items-center justify-between text-xs text-[#5B6478]">
              <span>Low-Stock SKUs</span>
              <AlertTriangle className="w-4 h-4 text-[#D97706]" />
            </div>
            <p className="font-extrabold text-xl text-[#1D2A49] mt-1">
              {lowStockCount}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E1D5] p-4">
            <div className="text-xs text-[#5B6478]">Bag WhatsApp Logs</div>
            <p className="font-extrabold text-xl text-[#16A34A] mt-1">
              {orders.length}
            </p>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setTab("inventory")}
            className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0 ${
              tab === "inventory"
                ? "bg-[#1D2A49] text-white"
                : "bg-white border border-[#E8E1D5] text-[#1D2A49]"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Catalog &amp; Stock ({products.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("add")}
            className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0 ${
              tab === "add"
                ? "bg-[#1D2A49] text-white"
                : "bg-white border border-[#E8E1D5] text-[#1D2A49]"
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Product</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("inquiries")}
            className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0 ${
              tab === "inquiries"
                ? "bg-[#1D2A49] text-white"
                : "bg-white border border-[#E8E1D5] text-[#1D2A49]"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>WhatsApp Bag Logs ({orders.length})</span>
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-[#E8E1D5] p-10 text-center text-sm text-[#5B6478]">
            Loading admin data...
          </div>
        ) : tab === "inventory" ? (
          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-[#E8E1D5] p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.images[0] || "/icon.svg"}
                    alt={p.name}
                    className="w-14 h-14 rounded-xl object-cover bg-[#F9F6EF]"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6478]">
                      {p.categoryName}
                    </span>
                    <Link
                      href={`/product/${p.slug}`}
                      className="block font-bold text-sm text-[#1D2A49] hover:underline truncate"
                    >
                      {p.name}
                    </Link>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {p.variants.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] p-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1D2A49] truncate">
                          {v.label}
                        </div>
                        <div className="text-[#5B6478]">
                          {formatMoney(v.priceCents, currency)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleStockAdjust(v.id, v.stockQty - 5)
                          }
                          className="w-7 h-7 rounded-lg bg-white border border-[#E8E1D5] font-bold"
                        >
                          −5
                        </button>
                        <span className="font-mono font-bold px-2 text-[#1D2A49]">
                          {v.stockQty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleStockAdjust(v.id, v.stockQty + 5)
                          }
                          className="w-7 h-7 rounded-lg bg-white border border-[#E8E1D5] font-bold"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "add" ? (
          <form
            onSubmit={handleCreateProduct}
            className="bg-white rounded-3xl border border-[#E8E1D5] p-5 sm:p-6 max-w-2xl space-y-4"
          >
            <h2 className="text-xl font-extrabold text-[#1D2A49]">
              Add Kitchen Utensil to Storefront
            </h2>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Stainless Mortar & Pestle"
                  className="w-full h-11 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                  Category *
                </label>
                <select
                  value={newCatId}
                  onChange={(e) => setNewCatId(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm font-semibold"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                Short Subtitle
              </label>
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Heavy-gauge brushed steel • Non-slip silicone base"
                className="w-full h-11 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Describe materials, heat resistance, dimensions..."
                className="w-full p-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                  Price (USD Base)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={newPriceUsd}
                  onChange={(e) => setNewPriceUsd(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                  Compare Price
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={newCompareUsd}
                  onChange={(e) => setNewCompareUsd(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                  Stock
                </label>
                <input
                  type="number"
                  min="0"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                  Badge
                </label>
                <input
                  type="text"
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1D2A49] mb-1">
                  Option / Variant Label
                </label>
                <input
                  type="text"
                  value={newVariantLabel}
                  onChange={(e) => setNewVariantLabel(e.target.value)}
                  placeholder="e.g. 7-Pc Set / Brushed Steel"
                  className="w-full h-10 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5B6478] mb-1">
                  Product Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://... (auto-art if blank)"
                  className="w-full h-10 px-3 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="h-12 px-6 rounded-2xl bg-[#1D2A49] text-white font-extrabold text-sm"
            >
              {creating ? "Publishing..." : "Publish Product Now"}
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E8E1D5] p-10 text-center text-xs text-[#5B6478]">
                Bag-to-WhatsApp order inquiries will appear here for reference.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl border border-[#E8E1D5] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1D2A49]">
                      {ord.customerName}
                    </span>
                    <span className="font-extrabold text-[#1D2A49]">
                      {formatMoney(ord.totalCents, currency)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ord.items.map((it) => (
                      <span
                        key={it.id}
                        className="px-2.5 py-1 rounded-lg bg-[#F9F6EF] border border-[#E8E1D5] text-xs text-[#1D2A49]"
                      >
                        {it.productName} ({it.variantLabel}) × {it.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
