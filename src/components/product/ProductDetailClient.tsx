"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Check,
  ShoppingBag,
  MessageCircle,
  Truck,
  Heart,
  RotateCcw,
  Tag,
  Sparkles,
} from "lucide-react";
import { Product, Review } from "@/types";
import { useShopStore } from "@/store/useShopStore";
import { getDivisionForCategorySlug } from "@/lib/divisions";
import {
  formatCodCharge,
  formatMoney,
  formatTotalWithPaymentMode,
  getDiscountPercent,
} from "@/lib/currency";
import { buildWhatsAppOrderUrl, OrderPaymentMode } from "@/lib/whatsapp";
import { ProductCard } from "@/components/product/ProductCard";

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const currency = useShopStore((s) => s.currency);
  const whatsappNumber = useShopStore((s) => s.whatsappNumber);
  const addItem = useShopStore((s) => s.addItem);
  const wishlist = useShopStore((s) => s.wishlist);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const setActiveStore = useShopStore((s) => s.setActiveStore);

  const [mounted, setMounted] = useState(false);
  const [origin, setOrigin] = useState("http://localhost:3000");

  useEffect(() => {
    setMounted(true);
    setOrigin(window.location.origin);
    setActiveStore(getDivisionForCategorySlug(product.categorySlug));
  }, [product.categorySlug, setActiveStore]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [qty, setQty] = useState(1);
  const [paymentMode, setPaymentMode] = useState<OrderPaymentMode>("PREPAID");
  const [claimNegotiated, setClaimNegotiated] = useState(true);

  const [reviews, setReviews] = useState<Review[]>(product.reviews ?? []);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revSubmitting, setRevSubmitting] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  if (!selectedVariant) return null;

  const activeCurrency = mounted ? currency : "INR";
  const isCod = paymentMode === "COD";
  const isSaved = mounted && wishlist.some((w) => w.id === product.id);

  const hasNegotiatedDeal = Boolean(
    selectedVariant.negotiatedCents &&
      selectedVariant.negotiatedCents < selectedVariant.priceCents
  );

  const effectiveUnitPrice =
    hasNegotiatedDeal && claimNegotiated && selectedVariant.negotiatedCents
      ? selectedVariant.negotiatedCents
      : selectedVariant.priceCents;

  const discount = getDiscountPercent(
    selectedVariant.priceCents,
    selectedVariant.compareAtCents
  );

  const extraNegotiatedSavings =
    hasNegotiatedDeal && selectedVariant.negotiatedCents
      ? selectedVariant.priceCents - selectedVariant.negotiatedCents
      : 0;

  const galleryImages =
    product.images.length > 0 ? product.images : ["/icon.svg"];
  const currentImage =
    galleryImages[activeImageIdx] || galleryImages[0] || "/icon.svg";

  const payableFormatted = formatTotalWithPaymentMode(
    effectiveUnitPrice * qty,
    isCod,
    activeCurrency
  );

  const whatsappHref = buildWhatsAppOrderUrl({
    whatsappNumber,
    useNegotiatedDeal: hasNegotiatedDeal && claimNegotiated,
    paymentMode,
    currency: activeCurrency,
    origin,
    items: [
      {
        productName: product.name,
        variantLabel: selectedVariant.label,
        slug: product.slug,
        image: currentImage,
        quantity: qty,
        unitCents: selectedVariant.priceCents,
        negotiatedCents: selectedVariant.negotiatedCents,
      },
    ],
  });

  const handleAddToBag = () => {
    addItem(product, selectedVariant, qty);
  };

  const handlePrevImage = () => {
    setActiveImageIdx((i) =>
      i === 0 ? galleryImages.length - 1 : i - 1
    );
  };

  const handleNextImage = () => {
    setActiveImageIdx((i) =>
      i === galleryImages.length - 1 ? 0 : i + 1
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    setRevSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          authorName: revName,
          rating: revRating,
          title: revTitle || "Great quality!",
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews([data.review, ...reviews]);
        setRevName("");
        setRevTitle("");
        setRevComment("");
        setShowReviewForm(false);
      }
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-3 pb-24 md:pb-10 space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-[#5B6478] overflow-x-auto no-scrollbar whitespace-nowrap">
        <Link href="/" className="hover:text-[#1D2A49]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        {product.categorySlug && (
          <>
            <Link
              href={`/category/${product.categorySlug}`}
              className="hover:text-[#1D2A49]"
            >
              {product.categoryName}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </>
        )}
        <span className="font-semibold text-[#1D2A49] truncate">
          {product.name}
        </span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid md:grid-cols-12 gap-6 md:gap-9 items-start">
        {/* LEFT: FLIPKART / MEESHO 4+ MULTI-PHOTO GALLERY */}
        <div className="md:col-span-6 space-y-3 md:sticky md:top-44">
          <div className="relative aspect-square rounded-3xl bg-white border border-[#E8E1D5] overflow-hidden shadow-2xs">
            <img
              src={currentImage}
              alt={`${product.name} photo ${activeImageIdx + 1}`}
              className="w-full h-full object-cover"
            />

            {product.badge && (
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#1D2A49] text-white text-xs font-bold">
                {product.badge}
              </span>
            )}

            {/* Top-Right Wishlist Button on Gallery */}
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
              className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs border border-[#E8E1D5] flex items-center justify-center shadow-xs active:scale-90 transition"
            >
              <Heart
                className={`w-5 h-5 ${
                  isSaved
                    ? "fill-[#E11D48] text-[#E11D48]"
                    : "text-[#5B6478]"
                }`}
              />
            </button>

            {/* Left / Right Gallery Arrows when 2+ Photos */}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous photo"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#E8E1D5] flex items-center justify-center shadow-xs"
                >
                  <ChevronLeft className="w-5 h-5 text-[#1D2A49]" />
                </button>

                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next photo"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#E8E1D5] flex items-center justify-center shadow-xs"
                >
                  <ChevronRight className="w-5 h-5 text-[#1D2A49]" />
                </button>

                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#131C33]/80 text-white text-[11px] font-bold">
                  {activeImageIdx + 1} / {galleryImages.length}
                </span>
              </>
            )}
          </div>

          {/* Thumbnail Strip (Supports 4, 6, 10+ Photos) */}
          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5">
              {galleryImages.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-18 h-18 rounded-2xl overflow-hidden border-2 shrink-0 transition ${
                    idx === activeImageIdx
                      ? "border-[#1D2A49] scale-[1.02]"
                      : "border-[#E8E1D5] opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: FLIPKART / MEESHO BUY BOX, NEGOTIATED PRICE, OFFERS & SPECS */}
        <div className="md:col-span-6 space-y-4">
          {/* Title & Rating Header */}
          <div className="bg-white rounded-3xl border border-[#E8E1D5] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#5B6478]">
                {product.categoryName}
              </span>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#15803D] text-white text-xs font-extrabold">
                <span>{product.rating.toFixed(1)}</span>
                <Star className="w-3 h-3 fill-white" />
                <span className="font-medium text-white/85 ml-0.5">
                  ({product.reviewCount + (reviews.length - (product.reviews?.length ?? 0))})
                </span>
              </div>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1D2A49] leading-snug">
                {product.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#5B6478] mt-1">
                {product.subtitle}
              </p>
            </div>

            {/* Selling Price + M.R.P + % Off */}
            <div className="pt-1 flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#1D2A49]">
                {formatMoney(selectedVariant.priceCents, activeCurrency)}
              </span>
              {selectedVariant.compareAtCents && (
                <span className="text-sm text-[#8A93A6] line-through">
                  M.R.P:{" "}
                  {formatMoney(selectedVariant.compareAtCents, activeCurrency)}
                </span>
              )}
              {discount && (
                <span className="text-sm font-extrabold text-[#15803D]">
                  {discount}% off
                </span>
              )}
            </div>

            {/* MEESHO / FLIPKART SPECIAL NEGOTIATED DEAL PRICE BOX */}
            {hasNegotiatedDeal && selectedVariant.negotiatedCents && (
              <div className="rounded-2xl bg-[#EBF7EE] border border-[#86EFAC] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#16A34A] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-extrabold uppercase tracking-wide text-[#15803D]">
                        Special Negotiated Price:
                      </span>
                      <span className="text-base sm:text-lg font-extrabold text-[#14532D]">
                        {formatMoney(
                          selectedVariant.negotiatedCents,
                          activeCurrency
                        )}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#166534]">
                      Save extra{" "}
                      <strong>
                        {formatMoney(extraNegotiatedSavings, activeCurrency)}
                      </strong>{" "}
                      on direct WhatsApp order!
                    </p>
                  </div>
                </div>

                <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#14532D] cursor-pointer shrink-0 bg-white px-2.5 py-1.5 rounded-xl border border-[#86EFAC]">
                  <input
                    type="checkbox"
                    checked={claimNegotiated}
                    onChange={(e) => setClaimNegotiated(e.target.checked)}
                    className="w-4 h-4 accent-[#16A34A]"
                  />
                  <span>Apply Deal</span>
                </label>
              </div>
            )}

            <div className="text-xs font-bold text-[#15803D] flex items-center gap-1.5">
              <Truck className="w-4 h-4" />
              <span>FREE Doorstep Delivery on All Orders</span>
            </div>
          </div>

          {/* FLIPKART STYLE "AVAILABLE OFFERS" CARD */}
          {product.offers && product.offers.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#E8E1D5] p-4 sm:p-5 space-y-2.5">
              <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#1D2A49]">
                Available Offers
              </h2>
              <ul className="space-y-2">
                {product.offers.map((offer, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs sm:text-[13px] text-[#1D2A49] leading-snug"
                  >
                    <Tag className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{offer}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* VARIANT / PACK SELECTOR + PAYMENT MODE + WHATSAPP ORDER */}
          <div className="bg-white rounded-3xl border border-[#E8E1D5] p-4 sm:p-5 space-y-4">
            {/* Variant Pills */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5B6478]">
                  Select Option:{" "}
                  <strong className="text-[#1D2A49] normal-case">
                    {selectedVariant.label}
                  </strong>
                </span>
                <span className="text-xs font-semibold text-[#15803D]">
                  {selectedVariant.stockQty > 0 ? "In stock" : "Out of stock"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isSelected = v.id === selectedVariant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3.5 py-2 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center gap-2 transition ${
                        isSelected
                          ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                          : "bg-[#F9F6EF] text-[#1D2A49] border-[#E8E1D5] hover:border-[#1D2A49]"
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Delivery & Payment Mode */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#1D2A49] block">
                Payment Mode
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode("PREPAID")}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    !isCod
                      ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                      : "bg-[#F9F6EF] text-[#1D2A49] border-[#E8E1D5]"
                  }`}
                >
                  <div className="text-xs font-extrabold">UPI / Online</div>
                  <div
                    className={`text-[10px] ${
                      !isCod ? "text-[#D8C7B3]" : "text-[#15803D] font-semibold"
                    }`}
                  >
                    Free Delivery (₹0 extra)
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode("COD")}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    isCod
                      ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                      : "bg-[#F9F6EF] text-[#1D2A49] border-[#E8E1D5]"
                  }`}
                >
                  <div className="text-xs font-extrabold">Cash on Delivery</div>
                  <div
                    className={`text-[10px] ${
                      isCod ? "text-[#D8C7B3]" : "text-[#5B6478]"
                    }`}
                  >
                    Free Delivery + {formatCodCharge(activeCurrency)} COD fee
                  </div>
                </button>
              </div>
            </div>

            {/* Quantity + Bag + WhatsApp CTA */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2.5 bg-[#F9F6EF] rounded-2xl border border-[#E8E1D5] px-3 h-12">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 font-bold text-lg text-[#1D2A49]"
                  >
                    −
                  </button>
                  <span className="font-bold text-sm w-5 text-center">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(selectedVariant.stockQty, q + 1))
                    }
                    className="w-7 h-7 font-bold text-lg text-[#1D2A49]"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={selectedVariant.stockQty === 0}
                  onClick={handleAddToBag}
                  className="flex-1 h-12 rounded-2xl bg-white border-2 border-[#1D2A49] text-[#1D2A49] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#F9F6EF] active:scale-99 transition disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Wishlist"
                  className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 transition ${
                    isSaved
                      ? "bg-[#FFF1F2] border-[#E11D48] text-[#E11D48]"
                      : "bg-white border-[#E8E1D5] text-[#1D2A49]"
                  }`}
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isSaved ? "fill-[#E11D48] text-[#E11D48]" : ""
                    }`}
                  />
                </button>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="w-full h-13 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md active:scale-99 transition"
              >
                <MessageCircle className="w-5 h-5 fill-white text-[#16A34A]" />
                <span>
                  Order on WhatsApp — {payableFormatted}
                  {hasNegotiatedDeal && claimNegotiated ? " (Deal Price)" : ""}
                </span>
              </a>
            </div>
          </div>

          {/* FLIPKART / MEESHO "PRODUCT HIGHLIGHTS & DETAILS" CARD */}
          <div className="bg-white rounded-3xl border border-[#E8E1D5] overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-[#F9F6EF] border-b border-[#E8E1D5] font-extrabold text-xs uppercase tracking-wider text-[#1D2A49]">
              Product Highlights &amp; Specifications
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {/* Highlights Bullets */}
              {product.highlights.length > 0 && (
                <ul className="space-y-1.5">
                  {product.highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#1D2A49]"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#EBF7EE] text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Key : Value Specification Rows */}
              <dl className="divide-y divide-[#E8E1D5] border-t border-[#E8E1D5] text-xs sm:text-sm">
                {Object.entries(product.specs).map(([k, val]) => (
                  <div
                    key={k}
                    className="py-2.5 grid grid-cols-5 gap-2 items-start"
                  >
                    <dt className="col-span-2 font-semibold text-[#5B6478]">
                      {k}
                    </dt>
                    <dd className="col-span-3 font-medium text-[#1D2A49]">
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* About This Product Paragraph */}
              <div className="pt-3 border-t border-[#E8E1D5] space-y-1.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5B6478]">
                  About This Product
                </h3>
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            </div>
          </div>

          {/* Trust Micro-Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 text-center">
              <Truck className="w-4 h-4 text-[#15803D] mx-auto mb-1" />
              <p className="text-[11px] font-semibold text-[#1D2A49]">
                Free Delivery
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 text-center">
              <MessageCircle className="w-4 h-4 text-[#16A34A] mx-auto mb-1" />
              <p className="text-[11px] font-semibold text-[#1D2A49]">
                COD (+₹39)
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8E1D5] p-2.5 text-center">
              <RotateCcw className="w-4 h-4 text-[#5B6478] mx-auto mb-1" />
              <p className="text-[11px] font-semibold text-[#1D2A49]">
                Quality Checked
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="bg-white rounded-3xl border border-[#E8E1D5] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#1D2A49]">
              Ratings &amp; Reviews
            </h2>
            <p className="text-xs text-[#5B6478]">
              Verified feedback from doilyco home customers
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewForm((v) => !v)}
            className="h-9 px-4 rounded-full bg-[#F9F6EF] border border-[#E8E1D5] hover:border-[#1D2A49] text-xs font-bold text-[#1D2A49]"
          >
            {showReviewForm ? "Cancel" : "Rate Product"}
          </button>
        </div>

        {showReviewForm && (
          <form
            onSubmit={handleSubmitReview}
            className="bg-[#F9F6EF] rounded-2xl border border-[#E8E1D5] p-4 space-y-3"
          >
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name *"
                className="h-10 px-3 rounded-xl bg-white border border-[#E8E1D5] text-xs sm:text-sm"
              />
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Short Headline"
                className="h-10 px-3 rounded-xl bg-white border border-[#E8E1D5] text-xs sm:text-sm"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="h-10 px-3 rounded-xl bg-white border border-[#E8E1D5] text-xs sm:text-sm font-semibold"
              >
                <option value={5}>★★★★★ (5/5)</option>
                <option value={4}>★★★★☆ (4/5)</option>
                <option value={3}>★★★☆☆ (3/5)</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share your experience with this product *"
              className="w-full p-3 rounded-xl bg-white border border-[#E8E1D5] text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={revSubmitting}
              className="h-10 px-5 rounded-xl bg-[#1D2A49] text-white text-xs font-bold"
            >
              {revSubmitting ? "Posting..." : "Submit Review"}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="text-xs text-[#5B6478] py-3">
            No written reviews yet—be the first to rate this product!
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl bg-[#F9F6EF] border border-[#E8E1D5] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-[#F59E0B]">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-[#F59E0B]"
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF7EE] text-[#15803D]">
                    Verified Buyer
                  </span>
                </div>
                <h4 className="font-bold text-xs sm:text-sm text-[#1D2A49]">
                  {r.title}
                </h4>
                <p className="text-xs text-[#5B6478] leading-relaxed">
                  {r.comment}
                </p>
                <p className="text-[11px] font-semibold text-[#5B6478] pt-1">
                  — {r.authorName}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="text-lg font-extrabold text-[#1D2A49]">
            Similar Products
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom WhatsApp Order Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E1D5] px-3.5 pt-2.5 pb-safe flex items-center gap-2 shadow-lg">
        <div className="leading-tight mr-1">
          <div className="text-[10px] text-[#15803D] font-bold truncate max-w-24">
            {hasNegotiatedDeal && claimNegotiated
              ? "Deal Applied"
              : isCod
                ? "COD (+₹39)"
                : "Free Delivery"}
          </div>
          <div className="font-extrabold text-base text-[#1D2A49]">
            {payableFormatted}
          </div>
        </div>

        <button
          type="button"
          disabled={selectedVariant.stockQty === 0}
          onClick={handleAddToBag}
          className="h-11 px-3 rounded-xl bg-[#F9F6EF] border border-[#1D2A49] text-[#1D2A49] font-bold text-xs flex items-center justify-center gap-1 active:scale-97 shrink-0"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>+ Bag</span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex-1 h-11 rounded-xl bg-[#16A34A] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 active:scale-97 shadow-xs"
        >
          <MessageCircle className="w-4 h-4 fill-white text-[#16A34A]" />
          <span>Order on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
