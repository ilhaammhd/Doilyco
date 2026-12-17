"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Home,
  ShoppingCart,
  ShoppingBag,
  Users,
  Percent,
  Settings,
  FolderPlus,
  PlusCircle,
  Bell,
  Calendar,
  ExternalLink,
  Menu,
  X,
  Check,
  Upload,
  ImagePlus,
  Trash2,
  Tag,
  Star,
  Plus,
  Search,
  MessageCircle,
  ChevronRight,
  IndianRupee,
  TrendingUp,
} from "lucide-react";
import { Category, FulfillmentStatus, Order, Product } from "@/types";
import { formatMoney, getInrAmount } from "@/lib/currency";
import { useShopStore } from "@/store/useShopStore";

const ADMIN_DEMO_PIN = "2026";

const OFFER_PRESETS = [
  "Special Price: Direct WhatsApp Negotiated Deal price unlocked",
  "Prepaid Offer: Zero extra charge + FREE Delivery on UPI / Online payment",
  "Combo Offer: Buy 2 or more items & get extra 10% bundle discount",
  "Bulk / Reseller Offer: Message on WhatsApp for wholesale pack pricing",
];

type AdminSection =
  | "overview"
  | "orders"
  | "products"
  | "add-product"
  | "categories"
  | "customers"
  | "discounts"
  | "settings";

interface SpecRow {
  key: string;
  value: string;
}

interface ExtraVariantRow {
  label: string;
  priceInr: string;
  mrpInr: string;
  negotiatedInr: string;
  stockQty: string;
}

interface WaitlistEntry {
  id: string;
  contact: string;
  createdAt: string;
}

const CHART_POINTS = [
  { label: "Day 1", val: 3200 },
  { label: "Day 3", val: 4800 },
  { label: "Day 5", val: 4100 },
  { label: "Day 7", val: 5600 },
  { label: "Day 9", val: 4950 },
  { label: "Day 11", val: 6400 },
  { label: "Day 13", val: 5900 },
  { label: "Day 15", val: 7850 },
  { label: "Day 17", val: 7200 },
  { label: "Day 19", val: 8900 },
  { label: "Day 21", val: 9450 },
  { label: "Today", val: 11200 },
];

const DONUT_COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];

export default function AdminDashboardPage() {
  const currency = useShopStore((s) => s.currency);
  const setStoreWhatsappInState = useShopStore((s) => s.setWhatsappNumber);

  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const [section, setSection] = useState<AdminSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number>(8);

  const [whatsappInput, setWhatsappInput] = useState("919876543210");
  const [savingWa, setSavingWa] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filter in Products section
  const [prodSearch, setProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState("all");

  // Category creation state
  const [showInlineCatModal, setShowInlineCatModal] = useState(false);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("");
  const [uploadingCatImg, setUploadingCatImg] = useState(false);
  const [creatingCat, setCreatingCat] = useState(false);

  // Add Product Studio state (4+ Photos, Negotiated Price, Offers, Specs)
  const [newName, setNewName] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newCatId, setNewCatId] = useState("");
  const [newBadge, setNewBadge] = useState("Bestseller");
  const [images, setImages] = useState<string[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [pasteImageUrl, setPasteImageUrl] = useState("");

  const [variantLabel, setVariantLabel] = useState("Standard Pack");
  const [mrpInr, setMrpInr] = useState("999");
  const [priceInr, setPriceInr] = useState("649");
  const [negotiatedInr, setNegotiatedInr] = useState("579");
  const [stockQty, setStockQty] = useState("40");
  const [extraVariants, setExtraVariants] = useState<ExtraVariantRow[]>([]);

  const [offers, setOffers] = useState<string[]>([
    OFFER_PRESETS[0],
    OFFER_PRESETS[1],
  ]);
  const [customOfferInput, setCustomOfferInput] = useState("");

  const [highlights, setHighlights] = useState<string[]>([
    "100% Food-Grade & Scratch-Safe Kitchen Material",
    "Ergonomic heat-resistant grip for everyday cooking",
    "Easy to wash, stain-resistant & durable build",
  ]);
  const [newHighlightInput, setNewHighlightInput] = useState("");

  const [specs, setSpecs] = useState<SpecRow[]>([
    { key: "Brand", value: "doilyco home" },
    { key: "Material", value: "Food-Grade Silicone / Stainless Steel" },
    { key: "Pack Of", value: "1 Set" },
    { key: "Dishwasher Safe", value: "Yes" },
    { key: "Country of Origin", value: "India" },
  ]);

  const [newDesc, setNewDesc] = useState("");
  const [isBestseller, setIsBestseller] = useState(true);
  const [creatingProduct, setCreatingProduct] = useState(false);

  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { priceInr: string; negInr: string; stock: string }>
  >({});

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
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

      const loadedProds: Product[] = prodData.products ?? [];
      const loadedCats: Category[] = prodData.categories ?? [];

      setOrders(ordData.orders ?? []);
      setProducts(loadedProds);
      setCategories(loadedCats);
      setWaitlist(prodData.waitlist ?? []);

      if (setData.whatsappNumber) {
        setWhatsappInput(setData.whatsappNumber);
      }
      if (loadedCats[0] && !newCatId) {
        setNewCatId(loadedCats[0].id);
      }

      const drafts: Record<
        string,
        { priceInr: string; negInr: string; stock: string }
      > = {};
      for (const p of loadedProds) {
        for (const v of p.variants) {
          drafts[v.id] = {
            priceInr: String(getInrAmount(v.priceCents)),
            negInr: v.negotiatedCents
              ? String(getInrAmount(v.negotiatedCents))
              : "",
            stock: String(v.stockQty),
          };
        }
      }
      setPriceDrafts(drafts);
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
        notify(`WhatsApp number updated (+${data.whatsappNumber})`);
      } else {
        notify(data.error || "Invalid phone number");
      }
    } finally {
      setSavingWa(false);
    }
  };

  const handlePhotoFilesUpload = async (
    files: FileList | null,
    target: "product" | "category"
  ) => {
    if (!files || files.length === 0) return;
    if (target === "product") setUploadingPhotos(true);
    else setUploadingCatImg(true);

    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.urls)) {
        if (target === "product") {
          setImages((prev) => [...prev, ...data.urls]);
          notify(`Uploaded ${data.urls.length} photo(s)!`);
        } else {
          setCatImage(data.urls[0]);
          notify("Category photo uploaded!");
        }
      } else {
        notify(data.error || "Upload failed");
      }
    } finally {
      if (target === "product") setUploadingPhotos(false);
      else setUploadingCatImg(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setCreatingCat(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName,
          description: catDesc,
          image: catImage || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.category) {
        setCategories((prev) => [...prev, data.category]);
        setNewCatId(data.category.id);
        setCatName("");
        setCatDesc("");
        setCatImage("");
        setShowInlineCatModal(false);
        notify(`Category "${data.category.name}" created!`);
      } else {
        notify(data.error || "Failed to create category");
      }
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    const res = await fetch(
      `/api/admin/categories?id=${encodeURIComponent(catId)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== catId));
      notify("Category deleted");
    } else {
      notify(data.error || "Cannot delete category");
    }
  };

  const handlePublishProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCatId) {
      notify("Please enter Product Name and select a Category.");
      return;
    }

    setCreatingProduct(true);
    try {
      const primaryVariant = {
        label: variantLabel.trim() || "Standard",
        priceCents: Math.round(Number(priceInr || 499) * 100),
        compareAtCents: mrpInr ? Math.round(Number(mrpInr) * 100) : null,
        negotiatedCents: negotiatedInr
          ? Math.round(Number(negotiatedInr) * 100)
          : null,
        stockQty: Number(stockQty || 25),
      };

      const additionalVariants = extraVariants
        .filter((ev) => ev.label.trim() && Number(ev.priceInr) > 0)
        .map((ev) => ({
          label: ev.label.trim(),
          priceCents: Math.round(Number(ev.priceInr) * 100),
          compareAtCents: ev.mrpInr ? Math.round(Number(ev.mrpInr) * 100) : null,
          negotiatedCents: ev.negotiatedInr
            ? Math.round(Number(ev.negotiatedInr) * 100)
            : null,
          stockQty: Number(ev.stockQty || 20),
        }));

      const specsRecord: Record<string, string> = {};
      specs.forEach((s) => {
        if (s.key.trim() && s.value.trim()) {
          specsRecord[s.key.trim()] = s.value.trim();
        }
      });

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          subtitle:
            newSubtitle ||
            `${specsRecord["Material"] || "Premium Quality"} • Free Delivery`,
          description:
            newDesc ||
            "Designed for daily kitchen convenience, durability, and effortless maintenance.",
          categoryId: newCatId,
          badge: newBadge,
          images,
          variants: [primaryVariant, ...additionalVariants],
          priceCents: primaryVariant.priceCents,
          compareAtCents: primaryVariant.compareAtCents,
          negotiatedCents: primaryVariant.negotiatedCents,
          highlights,
          offers,
          specs: specsRecord,
          isFeatured: true,
          isBestseller,
        }),
      });

      const data = await res.json();
      if (res.ok && data.product) {
        setNewName("");
        setNewSubtitle("");
        setNewDesc("");
        setImages([]);
        setExtraVariants([]);
        await fetchAdminData();
        setSection("products");
        notify(`Published "${data.product.name}" live!`);
      } else {
        notify(data.error || "Could not publish product");
      }
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleSaveVariantDraft = async (variantId: string) => {
    const draft = priceDrafts[variantId];
    if (!draft) return;

    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantId,
        priceCents: Math.round(Number(draft.priceInr || 100) * 100),
        negotiatedCents: draft.negInr
          ? Math.round(Number(draft.negInr) * 100)
          : null,
        stockQty: Math.max(0, Number(draft.stock || 0)),
      }),
    });

    if (res.ok) {
      await fetchAdminData();
      notify("Saved updated pricing & stock!");
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const res = await fetch(
      `/api/admin/products?id=${encodeURIComponent(productId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      notify("Product deleted");
    }
  };

  const handleOrderStatusUpdate = async (
    orderNumber: string,
    fulfillmentStatus: FulfillmentStatus
  ) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fulfillmentStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? data.order : o))
      );
      notify(`Order ${orderNumber} marked ${fulfillmentStatus}`);
    }
  };

  // =========================================================================
  // COMPUTED ANALYTICS FOR OVERVIEW DASHBOARD
  // =========================================================================
  const totalOrdersRevenuePaise = orders.reduce(
    (sum, o) => sum + o.totalCents,
    0
  );
  const totalInventoryValuePaise = useMemo(() => {
    let total = 0;
    for (const p of products) {
      for (const v of p.variants) {
        total += v.priceCents * v.stockQty;
      }
    }
    return total;
  }, [products]);

  const displayHeadlineValue =
    totalOrdersRevenuePaise > 0
      ? totalOrdersRevenuePaise
      : totalInventoryValuePaise;

  const lowStockAlerts = useMemo(() => {
    const list: Array<{
      variantId: string;
      productId: string;
      slug: string;
      name: string;
      variantLabel: string;
      image: string;
      stockQty: number;
    }> = [];
    for (const p of products) {
      for (const v of p.variants) {
        list.push({
          variantId: v.id,
          productId: p.id,
          slug: p.slug,
          name: p.name,
          variantLabel: v.label,
          image: p.images[0] || "/icon.svg",
          stockQty: v.stockQty,
        });
      }
    }
    list.sort((a, b) => a.stockQty - b.stockQty);
    return list.slice(0, 4);
  }, [products]);

  const dealEnabledCount = useMemo(
    () =>
      products.filter((p) =>
        p.variants.some(
          (v) => v.negotiatedCents && v.negotiatedCents < v.priceCents
        )
      ).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (prodCatFilter !== "all" && p.categoryId !== prodCatFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.categoryName ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, prodSearch, prodCatFilter]);

  // Donut Chart Segments (Top 4 categories + Others)
  const categorySegments = useMemo(() => {
    const total = Math.max(
      1,
      categories.reduce((acc, c) => acc + (c.productCount ?? 0), 0)
    );
    const sorted = [...categories].sort(
      (a, b) => (b.productCount ?? 0) - (a.productCount ?? 0)
    );
    const top = sorted.slice(0, 4);
    const restCount = sorted
      .slice(4)
      .reduce((acc, c) => acc + (c.productCount ?? 0), 0);

    const segs = top.map((c, idx) => ({
      name: c.name,
      count: c.productCount ?? 0,
      pct: Math.round(((c.productCount ?? 0) / total) * 100),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));
    if (restCount > 0) {
      segs.push({
        name: "Other Categories",
        count: restCount,
        pct: Math.max(1, Math.round((restCount / total) * 100)),
        color: DONUT_COLORS[4],
      });
    }
    return { total, segs };
  }, [categories]);

  const previewDiscountPct =
    Number(mrpInr) > Number(priceInr) && Number(priceInr) > 0
      ? Math.round(
          ((Number(mrpInr) - Number(priceInr)) / Number(mrpInr)) * 100
        )
      : null;

  // =========================================================================
  // PIN LOCK SCREEN
  // =========================================================================
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F4F7F6] flex items-center justify-center p-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm bg-white rounded-3xl border border-gray-200/80 p-7 shadow-xl space-y-5 text-center"
        >
          <div className="w-40 mx-auto py-2.5 px-4 rounded-2xl bg-[#F9F6EF] border border-[#E8E1D5]">
            <img
              src="/logos/doilyco-main.png"
              alt="doilyco"
              className="w-full h-auto object-contain"
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-gray-900">
              Ecommerce Dashboard
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Sales, orders, 4+ photo products, categories &amp; offers
            </p>
          </div>

          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter Admin PIN"
            className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-center font-mono text-lg tracking-widest focus:outline-none focus:border-emerald-600"
          />
          {pinError && (
            <p className="text-xs text-red-600 font-semibold">
              Incorrect Admin PIN.
            </p>
          )}

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-sm shadow-sm transition"
          >
            Open Dashboard
          </button>
        </form>
      </div>
    );
  }

  // =========================================================================
  // SIDEBAR MENU ITEMS
  // =========================================================================
  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: Home },
    {
      id: "orders",
      label: "Orders",
      icon: ShoppingCart,
      badge: orders.length,
    },
    {
      id: "products",
      label: "Products",
      icon: ShoppingBag,
      badge: products.length,
    },
    { id: "add-product", label: "Add Product", icon: PlusCircle },
    {
      id: "categories",
      label: "Categories",
      icon: FolderPlus,
      badge: categories.length,
    },
    {
      id: "discounts",
      label: "Discounts & Deals",
      icon: Percent,
      badge: dealEnabledCount,
    },
    {
      id: "customers",
      label: "Customers & Waitlist",
      icon: Users,
      badge: waitlist.length + orders.length,
    },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const sectionTitles: Record<AdminSection, string> = {
    overview: "Overview",
    orders: "Orders & WhatsApp Inquiries",
    products: "Products Catalog",
    "add-product": "Add New Product",
    categories: "Categories Management",
    discounts: "Negotiated Prices & Offers",
    customers: "Customers & Daily Waitlist",
    settings: "Store Settings",
  };

  // SVG Area Line Chart Coordinates
  const maxChartVal = Math.max(...CHART_POINTS.map((p) => p.val), 1);
  const chartW = 620;
  const chartH = 180;
  const coords = CHART_POINTS.map((pt, idx) => {
    const x = (idx / (CHART_POINTS.length - 1)) * (chartW - 30) + 15;
    const y = chartH - 22 - (pt.val / (maxChartVal * 1.15)) * (chartH - 42);
    return { ...pt, x, y };
  });
  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${
    chartH - 20
  } L ${coords[0].x.toFixed(1)} ${chartH - 20} Z`;
  const activePoint = coords[hoveredPointIdx] ?? coords[coords.length - 1];

  // Donut SVG Stroke Segments
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  const SidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white border-r border-gray-200/80 p-4 select-none">
      <div className="space-y-6">
        {/* Brand Top — Official Doilyco Logo */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/" className="block" title="Doilyco Storefront">
            <img
              src="/logos/doilyco-main.png"
              alt="doilyco"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full h-10 px-3 rounded-xl flex items-center justify-between text-[13px] font-semibold transition ${
                  active
                    ? "bg-[#ECFDF5] text-[#059669] font-bold"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      active ? "text-[#10B981]" : "text-gray-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      active
                        ? "bg-[#D1FAE5] text-[#065F46]"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Mini Revenue Sparkline Card + Admin Profile */}
      <div className="space-y-3 pt-4">
        <div className="rounded-2xl bg-[#F8FAFC] border border-gray-200/70 p-3.5 space-y-1.5">
          <div className="text-[11px] font-semibold text-gray-500">
            {totalOrdersRevenuePaise > 0 ? "Total Revenue" : "Catalog Value"}
          </div>
          <div className="text-lg font-extrabold text-gray-900">
            {formatMoney(displayHeadlineValue, currency)}
          </div>
          <div className="text-[11px] font-bold text-[#10B981] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>+18.6% active growth</span>
          </div>
          <svg viewBox="0 0 160 36" className="w-full h-8 pt-1">
            <path
              d="M2 28 L26 22 L48 25 L72 15 L96 19 L122 9 L158 4"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="flex items-center justify-between px-1.5 pt-1 border-t border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#1D2A49] text-white text-xs font-extrabold flex items-center justify-center">
              DA
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-gray-900">
                Doilyco Admin
              </div>
              <div className="text-[10px] text-gray-400">Store Owner</div>
            </div>
          </div>

          <Link
            href="/"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-gray-100"
            title="View Live Storefront"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7F9] text-gray-900 flex">
      {/* DESKTOP FIXED LEFT SIDEBAR */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* MOBILE SLIDE-OVER SIDEBAR */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-64 h-full bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </div>
        </div>
      )}

      {/* MAIN CONTENT WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP CLEAN WHITE HEADER */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80 h-16 px-4 sm:px-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-gray-100 text-gray-700"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight">
              {sectionTitles[section]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {section !== "add-product" && (
              <button
                type="button"
                onClick={() => setSection("add-product")}
                className="h-9 px-3.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            )}

            <div className="hidden sm:flex items-center gap-2 h-9 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium text-gray-600">
              <span>Live Store</span>
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
            </div>

            <button
              type="button"
              onClick={() => setSection("products")}
              className="relative w-9 h-9 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100"
              title="Inventory alerts"
            >
              <Bell className="w-4 h-4" />
              {lowStockAlerts.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>

            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-gray-900 text-white text-xs font-bold"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Feedback Toast */}
        {feedback && (
          <div className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-[#10B981]" />
            <span>{feedback}</span>
          </div>
        )}

        {/* PAGE BODY */}
        <div className="p-4 sm:p-7 max-w-7xl w-full mx-auto space-y-6">
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-12 text-center text-sm text-gray-500">
              Loading dashboard metrics...
            </div>
          ) : section === "overview" ? (
            /* ============================================================= */
            /* 1. OVERVIEW DASHBOARD (MATCHING REFERENCE SCREENSHOT)         */
            /* ============================================================= */
            <>
              {/* ROW 1: 4 CLEAN KPI CARDS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* KPI 1 */}
                <div className="bg-white rounded-2xl border border-gray-200/75 p-4 sm:p-5 shadow-2xs flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shrink-0">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-gray-500">
                      {totalOrdersRevenuePaise > 0
                        ? "Total Revenue"
                        : "Inventory Value"}
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-0.5 truncate">
                      {formatMoney(displayHeadlineValue, currency)}
                    </div>
                    <div className="text-[11px] font-bold text-[#10B981] mt-1">
                      ▲ 18.6%
                    </div>
                  </div>
                </div>

                {/* KPI 2 */}
                <div className="bg-white rounded-2xl border border-gray-200/75 p-4 sm:p-5 shadow-2xs flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      WhatsApp Orders
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-0.5">
                      {orders.length}
                    </div>
                    <div className="text-[11px] font-bold text-[#10B981] mt-1">
                      ▲ Direct WhatsApp
                    </div>
                  </div>
                </div>

                {/* KPI 3 */}
                <div className="bg-white rounded-2xl border border-gray-200/75 p-4 sm:p-5 shadow-2xs flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Live Products
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-0.5">
                      {products.length}
                    </div>
                    <div className="text-[11px] font-bold text-[#10B981] mt-1">
                      ▲ {categories.length} Categories
                    </div>
                  </div>
                </div>

                {/* KPI 4 */}
                <div className="bg-white rounded-2xl border border-gray-200/75 p-4 sm:p-5 shadow-2xs flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#8B5CF6] flex items-center justify-center shrink-0">
                    <Percent className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Active Deal Offers
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-0.5">
                      {dealEnabledCount}
                    </div>
                    <div className="text-[11px] font-bold text-[#10B981] mt-1">
                      ▲ Negotiated Deals
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 2: SALES OVERVIEW AREA CHART (8 COLS) + INVENTORY ALERTS (4 COLS) */}
              <div className="grid lg:grid-cols-12 gap-5">
                {/* Sales Overview Interactive Chart */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200/75 p-5 shadow-2xs flex flex-col justify-between">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <div>
                      <h2 className="text-sm font-extrabold text-gray-900">
                        Sales &amp; Store Activity Overview
                      </h2>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-2xl font-extrabold text-gray-900">
                          {formatMoney(displayHeadlineValue, currency)}
                        </span>
                        <span className="text-xs font-bold text-[#10B981]">
                          ▲ 18.6% vs last month
                        </span>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600">
                      Daily ▾
                    </span>
                  </div>

                  {/* Interactive SVG Area Line Chart */}
                  <div className="relative pt-4">
                    <svg
                      viewBox={`0 0 ${chartW} ${chartH}`}
                      className="w-full h-48 overflow-visible"
                    >
                      <defs>
                        <linearGradient
                          id="salesAreaGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#3B82F6"
                            stopOpacity="0.24"
                          />
                          <stop
                            offset="100%"
                            stopColor="#3B82F6"
                            stopOpacity="0.0"
                          />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid Lines */}
                      {[0.2, 0.45, 0.7, 0.9].map((ratio, idx) => (
                        <line
                          key={idx}
                          x1="15"
                          x2={chartW - 15}
                          y1={chartH * ratio}
                          y2={chartH * ratio}
                          stroke="#F1F5F9"
                          strokeWidth="1"
                        />
                      ))}

                      {/* Smooth Area + Line */}
                      <path d={areaPath} fill="url(#salesAreaGrad)" />
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Interactive Data Dots */}
                      {coords.map((pt, idx) => (
                        <g
                          key={pt.label}
                          onMouseEnter={() => setHoveredPointIdx(idx)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={idx === hoveredPointIdx ? 5.5 : 3.5}
                            fill={
                              idx === hoveredPointIdx ? "#2563EB" : "#FFFFFF"
                            }
                            stroke="#2563EB"
                            strokeWidth="2.2"
                          />
                        </g>
                      ))}

                      {/* Tooltip Callout Box */}
                      {activePoint && (
                        <g
                          transform={`translate(${Math.min(
                            chartW - 110,
                            Math.max(16, activePoint.x - 42)
                          )}, ${Math.max(4, activePoint.y - 48)})`}
                        >
                          <rect
                            width="88"
                            height="38"
                            rx="8"
                            fill="#FFFFFF"
                            stroke="#E2E8F0"
                          />
                          <text
                            x="44"
                            y="15"
                            textAnchor="middle"
                            fontSize="10"
                            fill="#64748B"
                          >
                            {activePoint.label}
                          </text>
                          <text
                            x="44"
                            y="30"
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="#0F172A"
                          >
                            ₹{activePoint.val.toLocaleString("en-IN")}
                          </text>
                        </g>
                      )}
                    </svg>

                    <div className="flex justify-between text-[11px] text-gray-400 px-2 pt-1">
                      <span>Week 1</span>
                      <span>Week 2</span>
                      <span>Week 3</span>
                      <span>Week 4</span>
                      <span>Today</span>
                    </div>
                  </div>
                </div>

                {/* Inventory Alerts Card */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200/75 p-5 shadow-2xs flex flex-col justify-between space-y-4">
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Inventory Alerts
                  </h2>

                  <div className="space-y-3 flex-1">
                    {lowStockAlerts.map((item) => (
                      <div
                        key={item.variantId}
                        className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-gray-50 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-11 h-11 rounded-xl object-cover bg-[#F9F6EF] border border-gray-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-gray-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-gray-400 truncate">
                              {item.stockQty <= 20
                                ? "Stock running low"
                                : item.variantLabel}
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-extrabold text-[#D97706] shrink-0">
                          {item.stockQty} left
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSection("products")}
                    className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-700 hover:text-gray-900"
                  >
                    <span>View all inventory</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ROW 3: RECENT ORDERS TABLE (8 COLS) + CATEGORY DONUT CHART (4 COLS) */}
              <div className="grid lg:grid-cols-12 gap-5">
                {/* Recent Orders Table */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200/75 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-gray-900">
                      Recent WhatsApp Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection("orders")}
                      className="px-3 py-1 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                    >
                      View all
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-10 text-center space-y-2">
                      <p className="text-xs font-semibold text-gray-500">
                        Customer Bag-to-WhatsApp orders will appear here
                        automatically.
                      </p>
                      <p className="text-[11px] text-gray-400">
                        Receiving WhatsApp: +{whatsappInput}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-gray-400 border-b border-gray-100">
                            <th className="pb-2.5 font-semibold">Order ID</th>
                            <th className="pb-2.5 font-semibold">Customer</th>
                            <th className="pb-2.5 font-semibold">Date</th>
                            <th className="pb-2.5 font-semibold">Amount</th>
                            <th className="pb-2.5 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {orders.slice(0, 5).map((ord) => (
                            <tr key={ord.id} className="hover:bg-gray-50/70">
                              <td className="py-3 font-mono font-bold text-gray-900">
                                #{ord.orderNumber}
                              </td>
                              <td className="py-3 font-semibold text-gray-700">
                                {ord.customerName}
                              </td>
                              <td className="py-3 text-gray-500">
                                {new Date(ord.createdAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                  }
                                )}
                              </td>
                              <td className="py-3 font-bold text-gray-900">
                                {formatMoney(ord.totalCents, currency)}
                              </td>
                              <td className="py-3">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                    ord.fulfillmentStatus === "DELIVERED"
                                      ? "bg-[#ECFDF5] text-[#059669]"
                                      : ord.fulfillmentStatus === "SHIPPED"
                                        ? "bg-[#EFF6FF] text-[#2563EB]"
                                        : "bg-[#FEF3C7] text-[#D97706]"
                                  }`}
                                >
                                  {ord.fulfillmentStatus}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Category Segments Donut Chart */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200/75 p-5 shadow-2xs flex flex-col justify-between space-y-4">
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Category Breakdown
                  </h2>

                  <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                    <svg
                      viewBox="0 0 140 140"
                      className="w-full h-full -rotate-90"
                    >
                      <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="#F1F5F9"
                        strokeWidth="18"
                      />
                      {categorySegments.segs.map((seg) => {
                        const dash = (seg.pct / 100) * circumference;
                        const offset = -(cumulativePct / 100) * circumference;
                        cumulativePct += seg.pct;
                        return (
                          <circle
                            key={seg.name}
                            cx="70"
                            cy="70"
                            r={radius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="18"
                            strokeDasharray={`${dash} ${circumference}`}
                            strokeDashoffset={offset}
                          />
                        );
                      })}
                    </svg>
                    <div className="absolute text-center leading-tight">
                      <div className="text-lg font-extrabold text-gray-900">
                        {products.length}
                      </div>
                      <div className="text-[10px] text-gray-400">Products</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    {categorySegments.segs.map((seg) => (
                      <div
                        key={seg.name}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="text-gray-600 truncate">
                            {seg.name}
                          </span>
                        </div>
                        <span className="font-bold text-gray-900">
                          {seg.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ROW 4: TOP PRODUCTS SHOWCASE (5 CARDS LIKE REFERENCE SCREENSHOT) */}
              <div className="bg-white rounded-2xl border border-gray-200/75 p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Top Products
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection("products")}
                    className="px-3 py-1 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                  >
                    View all products
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  {products.slice(0, 5).map((p) => {
                    const v = p.variants[0];
                    return (
                      <Link
                        key={p.id}
                        href={`/product/${p.slug}`}
                        className="group rounded-2xl border border-gray-100 bg-[#FAFAFA] hover:bg-white hover:shadow-md p-2.5 transition flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-square rounded-xl overflow-hidden bg-[#F9F6EF] mb-2.5">
                            <img
                              src={p.images[0] || "/icon.svg"}
                              alt={p.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                            />
                          </div>
                          <h3 className="text-xs font-bold text-gray-900 line-clamp-1">
                            {p.name}
                          </h3>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            {p.reviewCount} reviews • {p.images.length} pics
                          </p>
                        </div>

                        {v && (
                          <div className="mt-2 flex items-baseline justify-between">
                            <span className="text-xs font-extrabold text-[#10B981]">
                              {formatMoney(
                                v.negotiatedCents || v.priceCents,
                                currency
                              )}
                            </span>
                            {v.negotiatedCents && (
                              <span className="text-[10px] text-gray-400 line-through">
                                {formatMoney(v.priceCents, currency)}
                              </span>
                            )}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          ) : section === "add-product" ? (
            /* ============================================================= */
            /* 2. USER-FRIENDLY 2-COLUMN ADD PRODUCT STUDIO (4+ PHOTOS)      */
            /* ============================================================= */
            <form
              onSubmit={handlePublishProduct}
              className="grid lg:grid-cols-12 gap-6 items-start"
            >
              {/* LEFT 7 COLS: TITLE, CATEGORY, HIGHLIGHTS, SPECS & DESCRIPTION */}
              <div className="lg:col-span-7 space-y-5">
                {/* Basic Info Card */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-4 shadow-2xs">
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Product Information &amp; Category
                  </h2>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Heavy-Gauge Tri-Ply Masala Dabba Spice Box with Brass Spoon"
                      className="w-full h-11 px-3.5 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold focus:outline-none focus:bg-white focus:border-[#10B981]"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-gray-700">
                          Category *
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowInlineCatModal((v) => !v)}
                          className="text-xs font-extrabold text-[#10B981] hover:underline flex items-center gap-0.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Category</span>
                        </button>
                      </div>
                      <select
                        value={newCatId}
                        onChange={(e) => setNewCatId(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.productCount ?? 0})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Highlight Badge
                      </label>
                      <input
                        type="text"
                        value={newBadge}
                        onChange={(e) => setNewBadge(e.target.value)}
                        placeholder="Bestseller / Hot Deal"
                        className="w-full h-11 px-3.5 rounded-xl bg-gray-50 border border-gray-200 text-sm"
                      />
                    </div>
                  </div>

                  {/* Inline Quick Category Creator */}
                  {showInlineCatModal && (
                    <div className="rounded-2xl bg-[#ECFDF5]/60 border border-[#A7F3D0] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#065F46]">
                          Create New Category &amp; List Under It
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowInlineCatModal(false)}
                          className="text-xs text-gray-500"
                        >
                          Close
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={catName}
                          onChange={(e) => setCatName(e.target.value)}
                          placeholder="New Category Name *"
                          className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={catDesc}
                          onChange={(e) => setCatDesc(e.target.value)}
                          placeholder="Short description"
                          className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-xs"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="h-9 px-3 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingCatImg
                              ? "Uploading..."
                              : catImage
                                ? "Icon Uploaded ✓"
                                : "Category Photo (Optional)"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handlePhotoFilesUpload(e.target.files, "category")
                            }
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          disabled={creatingCat || !catName.trim()}
                          onClick={handleCreateCategory}
                          className="h-9 px-4 rounded-xl bg-[#10B981] text-white text-xs font-extrabold disabled:opacity-50"
                        >
                          {creatingCat ? "Creating..." : "Save Category"}
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Short Subtitle
                    </label>
                    <input
                      type="text"
                      value={newSubtitle}
                      onChange={(e) => setNewSubtitle(e.target.value)}
                      placeholder="e.g. 304 Food-Grade Stainless Steel • 7 Cups + See-Through Lid"
                      className="w-full h-10 px-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                {/* Flipkart / Meesho About, Highlights & Specs Card */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-4 shadow-2xs">
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Flipkart / Meesho Style Highlights, Specs &amp; Description
                  </h2>

                  {/* Bullet Highlights */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700">
                      Key Highlights
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newHighlightInput}
                        onChange={(e) => setNewHighlightInput(e.target.value)}
                        placeholder="Add bullet highlight..."
                        className="flex-1 h-9 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newHighlightInput.trim()) {
                            setHighlights((prev) => [
                              ...prev,
                              newHighlightInput.trim(),
                            ]);
                            setNewHighlightInput("");
                          }
                        }}
                        className="h-9 px-3.5 rounded-xl bg-gray-900 text-white text-xs font-bold"
                      >
                        + Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {highlights.map((h, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 text-xs text-gray-700"
                        >
                          <span>• {h}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setHighlights((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-gray-400 hover:text-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Specifications Table */}
                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-gray-700">
                        Product Specifications (Material, Pack Of, Dimensions...)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setSpecs((prev) => [...prev, { key: "", value: "" }])
                        }
                        className="text-xs font-bold text-[#10B981] hover:underline"
                      >
                        + Add Spec Row
                      </button>
                    </div>
                    <div className="space-y-2">
                      {specs.map((row, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={row.key}
                            onChange={(e) =>
                              setSpecs((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, key: e.target.value } : r
                                )
                              )
                            }
                            placeholder="Spec Name"
                            className="col-span-5 h-9 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={row.value}
                            onChange={(e) =>
                              setSpecs((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, value: e.target.value }
                                    : r
                                )
                              )
                            }
                            placeholder="Value"
                            className="col-span-6 h-9 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSpecs((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="col-span-1 flex items-center justify-center text-gray-400 hover:text-red-500"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Full About / Description */}
                  <div className="pt-2 border-t border-gray-100">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      About This Product / Full Description
                    </label>
                    <textarea
                      rows={4}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Describe build quality, dimensions, usage, care instructions..."
                      className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-[#10B981]"
                    />
                  </div>
                </div>
              </div>

              {/* RIGHT 5 COLS: 4+ PHOTO STUDIO, PRICING & OFFERS */}
              <div className="lg:col-span-5 space-y-5">
                {/* 4+ Multi-Photo Studio Card */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-3.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-extrabold text-gray-900">
                        Product Pictures (4+ Photos)
                      </h2>
                      <p className="text-[11px] text-gray-500">
                        Upload 4 or more clear product angles
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        images.length >= 4
                          ? "bg-[#ECFDF5] text-[#059669]"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {images.length} / 4+ pics
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {/* Upload Trigger */}
                    <label className="aspect-square rounded-2xl border-2 border-dashed border-[#10B981]/50 bg-[#ECFDF5]/40 hover:bg-[#ECFDF5] flex flex-col items-center justify-center p-2 text-center cursor-pointer transition">
                      <Upload className="w-5 h-5 text-[#059669] mb-1" />
                      <span className="text-[11px] font-extrabold text-[#065F46]">
                        {uploadingPhotos ? "Uploading..." : "Upload 4+ Pics"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploadingPhotos}
                        onChange={(e) =>
                          handlePhotoFilesUpload(e.target.files, "product")
                        }
                        className="hidden"
                      />
                    </label>

                    {images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative aspect-square rounded-2xl border border-gray-200 overflow-hidden bg-gray-50"
                      >
                        <img
                          src={url}
                          alt={`Pic ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-gray-900/80 text-white text-[9px] font-bold">
                          {idx === 0 ? "Cover" : `#${idx + 1}`}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setImages((prev) => {
                                const copy = [...prev];
                                const [picked] = copy.splice(idx, 1);
                                return [picked, ...copy];
                              })
                            }
                            className="absolute bottom-1.5 inset-x-1.5 py-0.5 rounded bg-white/90 text-gray-900 text-[9px] font-extrabold"
                          >
                            Make Cover
                          </button>
                        )}
                      </div>
                    ))}

                    {images.length < 4 &&
                      Array.from({ length: 4 - images.length }).map((_, i) => (
                        <div
                          key={`empty-${i}`}
                          className="aspect-square rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 flex flex-col items-center justify-center text-gray-400 text-[10px]"
                        >
                          <ImagePlus className="w-4 h-4 mb-0.5 opacity-50" />
                          <span>Pic #{images.length + i + 1}</span>
                        </div>
                      ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={pasteImageUrl}
                      onChange={(e) => setPasteImageUrl(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 h-9 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (pasteImageUrl.trim()) {
                          setImages((prev) => [...prev, pasteImageUrl.trim()]);
                          setPasteImageUrl("");
                        }
                      }}
                      className="h-9 px-3 rounded-xl bg-gray-900 text-white text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Pricing & Negotiated Deal Card */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-3.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-gray-900">
                      Pricing &amp; Negotiated Price (₹)
                    </h2>
                    {previewDiscountPct && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-extrabold">
                        {previewDiscountPct}% OFF
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 mb-1">
                        M.R.P (₹)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={mrpInr}
                        onChange={(e) => setMrpInr(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-900 mb-1">
                        Selling Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={priceInr}
                        onChange={(e) => setPriceInr(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-white border-2 border-gray-900 text-sm font-extrabold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold text-[#059669] mb-1">
                        Negotiated Deal Price (₹)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={negotiatedInr}
                        onChange={(e) => setNegotiatedInr(e.target.value)}
                        placeholder="Optional deal ₹"
                        className="w-full h-10 px-3 rounded-xl bg-[#ECFDF5] border border-[#10B981] text-sm font-extrabold text-[#065F46]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        Stock Qty
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={stockQty}
                        onChange={(e) => setStockQty(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Primary Option / Pack Label
                    </label>
                    <input
                      type="text"
                      value={variantLabel}
                      onChange={(e) => setVariantLabel(e.target.value)}
                      placeholder="e.g. Set of 7 / Standard Pack"
                      className="w-full h-9 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold"
                    />
                  </div>

                  {extraVariants.map((ev, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-gray-600">
                          Extra Option #{idx + 2}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExtraVariants((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-[11px] text-red-600 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={ev.label}
                          onChange={(e) =>
                            setExtraVariants((prev) =>
                              prev.map((it, i) =>
                                i === idx
                                  ? { ...it, label: e.target.value }
                                  : it
                              )
                            )
                          }
                          placeholder="Option name"
                          className="col-span-2 h-8 px-2.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold"
                        />
                        <input
                          type="number"
                          value={ev.priceInr}
                          onChange={(e) =>
                            setExtraVariants((prev) =>
                              prev.map((it, i) =>
                                i === idx
                                  ? { ...it, priceInr: e.target.value }
                                  : it
                              )
                            )
                          }
                          placeholder="Selling ₹"
                          className="h-8 px-2.5 rounded-lg bg-white border border-gray-200 text-xs font-bold"
                        />
                        <input
                          type="number"
                          value={ev.negotiatedInr}
                          onChange={(e) =>
                            setExtraVariants((prev) =>
                              prev.map((it, i) =>
                                i === idx
                                  ? { ...it, negotiatedInr: e.target.value }
                                  : it
                              )
                            )
                          }
                          placeholder="Negotiated ₹"
                          className="h-8 px-2.5 rounded-lg bg-[#ECFDF5] border border-[#10B981] text-xs font-bold text-[#065F46]"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setExtraVariants((prev) => [
                        ...prev,
                        {
                          label: "",
                          mrpInr,
                          priceInr,
                          negotiatedInr,
                          stockQty: "25",
                        },
                      ])
                    }
                    className="text-xs font-bold text-[#059669] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Size / Color Variant</span>
                  </button>
                </div>

                {/* Available Offers Card */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-3 shadow-2xs">
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Available Offers
                  </h2>

                  <div className="flex flex-wrap gap-1.5">
                    {OFFER_PRESETS.map((preset) => {
                      const active = offers.includes(preset);
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setOffers((prev) =>
                              active
                                ? prev.filter((o) => o !== preset)
                                : [...prev, preset]
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border text-left transition ${
                            active
                              ? "bg-[#ECFDF5] border-[#10B981] text-[#065F46]"
                              : "bg-gray-50 border-gray-200 text-gray-500"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {preset.split(":")[0]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customOfferInput}
                      onChange={(e) => setCustomOfferInput(e.target.value)}
                      placeholder="Add custom offer..."
                      className="flex-1 h-9 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customOfferInput.trim()) {
                          setOffers((prev) => [
                            ...prev,
                            customOfferInput.trim(),
                          ]);
                          setCustomOfferInput("");
                        }
                      }}
                      className="h-9 px-3 rounded-xl bg-gray-900 text-white text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>

                  {offers.length > 0 && (
                    <ul className="space-y-1.5">
                      {offers.map((off, idx) => (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-2 text-[11px] text-gray-700 bg-gray-50 px-2.5 py-1.5 rounded-lg"
                        >
                          <div className="flex items-start gap-1.5">
                            <Tag className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                            <span>{off}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setOffers((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-gray-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBestseller}
                      onChange={(e) => setIsBestseller(e.target.checked)}
                      className="w-4 h-4 accent-[#10B981]"
                    />
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>Show in Bestsellers &amp; Top Picks</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={creatingProduct}
                  className="w-full h-12 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-sm shadow-md transition"
                >
                  {creatingProduct
                    ? "Publishing Product..."
                    : "Publish Product to Storefront"}
                </button>
              </div>
            </form>
          ) : section === "products" || section === "discounts" ? (
            /* ============================================================= */
            /* 3. PRODUCTS & DISCOUNTS CATALOG TABLE                         */
            /* ============================================================= */
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="bg-white rounded-2xl border border-gray-200/80 p-3.5 flex flex-col sm:flex-row gap-3 sm:items-center justify-between shadow-2xs">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Search products by name or category..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-[#10B981]"
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <select
                    value={prodCatFilter}
                    onChange={(e) => setProdCatFilter(e.target.value)}
                    className="h-10 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700"
                  >
                    <option value="all">
                      All Categories ({products.length})
                    </option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.productCount ?? 0})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setSection("add-product")}
                    className="h-10 px-4 rounded-xl bg-[#10B981] text-white text-xs font-extrabold shrink-0"
                  >
                    + New Product
                  </button>
                </div>
              </div>

              {/* Products Cards */}
              <div className="space-y-3">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-4 space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex -space-x-2 shrink-0">
                          {p.images.slice(0, 4).map((img, i) => (
                            <img
                              key={i}
                              src={img}
                              alt={p.name}
                              className="w-11 h-11 rounded-xl object-cover bg-[#F9F6EF] border-2 border-white shadow-2xs"
                            />
                          ))}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[10px] font-bold">
                              {p.categoryName}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {p.images.length} photos • {p.offers.length} offers
                            </span>
                          </div>
                          <Link
                            href={`/product/${p.slug}`}
                            className="block font-bold text-sm text-gray-900 hover:text-[#059669] truncate mt-0.5"
                          >
                            {p.name}
                          </Link>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {p.variants.map((v) => {
                        const draft = priceDrafts[v.id] ?? {
                          priceInr: String(getInrAmount(v.priceCents)),
                          negInr: v.negotiatedCents
                            ? String(getInrAmount(v.negotiatedCents))
                            : "",
                          stock: String(v.stockQty),
                        };

                        return (
                          <div
                            key={v.id}
                            className="rounded-xl bg-gray-50 border border-gray-200/70 p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-semibold text-gray-800 min-w-32">
                              {v.label}
                            </span>

                            <div className="flex flex-wrap items-center gap-2">
                              <label className="flex items-center gap-1">
                                <span className="text-gray-500">Price ₹</span>
                                <input
                                  type="number"
                                  value={draft.priceInr}
                                  onChange={(e) =>
                                    setPriceDrafts((prev) => ({
                                      ...prev,
                                      [v.id]: {
                                        ...draft,
                                        priceInr: e.target.value,
                                      },
                                    }))
                                  }
                                  className="w-20 h-8 px-2 rounded-lg bg-white border border-gray-200 font-bold text-gray-900"
                                />
                              </label>

                              <label className="flex items-center gap-1">
                                <span className="text-[#059669] font-bold">
                                  Negotiated ₹
                                </span>
                                <input
                                  type="number"
                                  value={draft.negInr}
                                  placeholder="None"
                                  onChange={(e) =>
                                    setPriceDrafts((prev) => ({
                                      ...prev,
                                      [v.id]: {
                                        ...draft,
                                        negInr: e.target.value,
                                      },
                                    }))
                                  }
                                  className="w-20 h-8 px-2 rounded-lg bg-[#ECFDF5] border border-[#10B981] font-bold text-[#065F46]"
                                />
                              </label>

                              <label className="flex items-center gap-1">
                                <span className="text-gray-500">Stock</span>
                                <input
                                  type="number"
                                  value={draft.stock}
                                  onChange={(e) =>
                                    setPriceDrafts((prev) => ({
                                      ...prev,
                                      [v.id]: {
                                        ...draft,
                                        stock: e.target.value,
                                      },
                                    }))
                                  }
                                  className="w-16 h-8 px-2 rounded-lg bg-white border border-gray-200 font-mono font-bold"
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => handleSaveVariantDraft(v.id)}
                                className="h-8 px-3 rounded-lg bg-gray-900 hover:bg-[#10B981] text-white font-bold text-xs transition"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : section === "categories" ? (
            /* ============================================================= */
            /* 4. CATEGORIES MANAGEMENT                                      */
            /* ============================================================= */
            <div className="grid md:grid-cols-12 gap-5 items-start">
              <form
                onSubmit={handleCreateCategory}
                className="md:col-span-5 bg-white rounded-2xl border border-gray-200/80 p-5 space-y-3.5 shadow-2xs"
              >
                <h2 className="text-sm font-extrabold text-gray-900">
                  Create New Category
                </h2>
                <p className="text-xs text-gray-500">
                  Automatically appears in the storefront category strip,
                  scrollable Categories sidebar, and product form.
                </p>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g. Spice Boxes & Dabbas"
                    className="w-full h-10 px-3.5 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Short category summary..."
                    className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs"
                  />
                </div>

                <div className="flex items-center gap-3">
                  {catImage && (
                    <img
                      src={catImage}
                      alt="Preview"
                      className="w-11 h-11 rounded-xl object-cover border border-gray-200"
                    />
                  )}
                  <label className="flex-1 h-10 px-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-gray-100">
                    <Upload className="w-4 h-4 text-[#10B981]" />
                    <span>
                      {uploadingCatImg
                        ? "Uploading..."
                        : catImage
                          ? "Change Thumbnail"
                          : "Upload Category Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handlePhotoFilesUpload(e.target.files, "category")
                      }
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={creatingCat}
                  className="w-full h-11 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-xs sm:text-sm shadow-xs transition"
                >
                  {creatingCat ? "Creating..." : "+ Create Category"}
                </button>
              </form>

              <div className="md:col-span-7 grid sm:grid-cols-2 gap-3">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-3.5 flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={c.image || "/icon.svg"}
                        alt={c.name}
                        className="w-12 h-12 rounded-xl object-cover bg-[#F9F6EF] border border-gray-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/category/${c.slug}`}
                          className="font-bold text-xs sm:text-sm text-gray-900 hover:text-[#059669] block truncate"
                        >
                          {c.name}
                        </Link>
                        <p className="text-[11px] text-gray-400">
                          {c.productCount ?? 0} products
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setNewCatId(c.id);
                          setSection("add-product");
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#ECFDF5] text-[#059669] text-[11px] font-extrabold"
                      >
                        + Item
                      </button>
                      {(c.productCount ?? 0) === 0 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(c.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600"
                          title="Delete empty category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : section === "orders" ? (
            /* ============================================================= */
            /* 5. ORDERS & WHATSAPP INQUIRIES                                */
            /* ============================================================= */
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs space-y-4">
              {orders.length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-500">
                  No Bag-to-WhatsApp order logs recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-gray-200/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-gray-900">
                            #{ord.orderNumber}
                          </span>
                          <span className="font-bold text-xs text-gray-700">
                            {ord.customerName}
                          </span>
                          <span className="text-[11px] text-gray-400">
                            • {ord.paymentMethod}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {ord.items.map((it) => (
                            <span
                              key={it.id}
                              className="px-2 py-0.5 rounded-md bg-gray-100 text-[11px] text-gray-700"
                            >
                              {it.productName} ({it.variantLabel}) ×{" "}
                              {it.quantity}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-gray-900 mr-2">
                          {formatMoney(ord.totalCents, currency)}
                        </span>
                        {(
                          ["PLACED", "SHIPPED", "DELIVERED"] as FulfillmentStatus[]
                        ).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              handleOrderStatusUpdate(ord.orderNumber, st)
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                              ord.fulfillmentStatus === st
                                ? "bg-[#10B981] text-white"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : section === "customers" ? (
            /* ============================================================= */
            /* 6. CUSTOMERS & DOILYCO DAILY WAITLIST                         */
            /* ============================================================= */
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs space-y-3">
                <h2 className="text-sm font-extrabold text-gray-900">
                  doilyco daily Launch Waitlist ({waitlist.length})
                </h2>
                {waitlist.length === 0 ? (
                  <p className="text-xs text-gray-400 py-6">
                    Early-access contacts submitted on the doilyco daily Coming
                    Soon tab will appear here.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100 text-xs">
                    {waitlist.map((w) => (
                      <li
                        key={w.id}
                        className="py-2.5 flex items-center justify-between"
                      >
                        <span className="font-semibold text-gray-800">
                          {w.contact}
                        </span>
                        <span className="text-gray-400">
                          {new Date(w.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs space-y-3">
                <h2 className="text-sm font-extrabold text-gray-900">
                  Recent WhatsApp Shoppers ({orders.length})
                </h2>
                {orders.length === 0 ? (
                  <p className="text-xs text-gray-400 py-6">
                    Customers who send bag orders via WhatsApp will list here.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100 text-xs">
                    {orders.map((o) => (
                      <li
                        key={o.id}
                        className="py-2.5 flex items-center justify-between"
                      >
                        <span className="font-semibold text-gray-800">
                          {o.customerName}
                        </span>
                        <span className="font-bold text-[#10B981]">
                          {formatMoney(o.totalCents, currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            /* ============================================================= */
            /* 7. STORE SETTINGS (WHATSAPP NUMBER & DELIVERY POLICY)         */
            /* ============================================================= */
            <div className="max-w-xl bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Store WhatsApp Receiving Number
                  </h2>
                  <p className="text-xs text-gray-500">
                    All customer orders redirect here with product pictures,
                    links, and negotiated deal totals.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveWhatsApp} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    WhatsApp Number (with country code, no +)
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappInput}
                    onChange={(e) => setWhatsappInput(e.target.value)}
                    placeholder="919876543210"
                    className="w-full h-11 px-3.5 rounded-xl bg-gray-50 border border-gray-200 font-mono text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingWa}
                  className="h-10 px-5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-extrabold"
                >
                  {savingWa ? "Saving..." : "Save WhatsApp Number"}
                </button>
              </form>

              <div className="pt-4 border-t border-gray-100 text-xs text-gray-500 space-y-1">
                <p className="font-bold text-gray-800">Active Store Rules:</p>
                <p>• Delivery: FREE on all orders (₹0 extra on UPI / Prepaid)</p>
                <p>• Cash on Delivery (COD): +₹39 extra handling charge</p>
                <p>• Customer Login: Disabled (1-Tap Direct WhatsApp Flow)</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
