"use client";

import { useEffect, useState } from "react";
import { X, ShoppingBag, MessageCircle, Check } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import {
  formatCodCharge,
  formatMoney,
  formatTotalWithPaymentMode,
  getDiscountPercent,
} from "@/lib/currency";
import { buildWhatsAppOrderUrl, OrderPaymentMode } from "@/lib/whatsapp";

export function QuickAddSheet() {
  const product = useShopStore((s) => s.quickAddProduct);
  const setQuickAddProduct = useShopStore((s) => s.setQuickAddProduct);
  const addItem = useShopStore((s) => s.addItem);
  const currency = useShopStore((s) => s.currency);
  const whatsappNumber = useShopStore((s) => s.whatsappNumber);

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [qty, setQty] = useState<number>(1);
  const [paymentMode, setPaymentMode] = useState<OrderPaymentMode>("PREPAID");
  const [origin, setOrigin] = useState("http://localhost:3000");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
    if (product && product.variants[0]) {
      setSelectedVariantId(product.variants[0].id);
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  if (!selectedVariant) return null;

  const isCod = paymentMode === "COD";
  const discount = getDiscountPercent(
    selectedVariant.priceCents,
    selectedVariant.compareAtCents
  );

  const hasNegotiatedDeal = Boolean(
    selectedVariant.negotiatedCents &&
      selectedVariant.negotiatedCents < selectedVariant.priceCents
  );
  const effectiveUnitCents =
    hasNegotiatedDeal && selectedVariant.negotiatedCents
      ? selectedVariant.negotiatedCents
      : selectedVariant.priceCents;

  const whatsappHref = buildWhatsAppOrderUrl({
    whatsappNumber,
    useNegotiatedDeal: hasNegotiatedDeal,
    paymentMode,
    currency,
    origin,
    items: [
      {
        productName: product.name,
        variantLabel: selectedVariant.label,
        slug: product.slug,
        image: product.images[0] || "/icon.svg",
        quantity: qty,
        unitCents: selectedVariant.priceCents,
        negotiatedCents: selectedVariant.negotiatedCents,
      },
    ],
  });

  const handleAddToBag = () => {
    addItem(product, selectedVariant, qty);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={() => setQuickAddProduct(null)}
    >
      <div
        className="w-full sm:max-w-md bg-[#F9F6EF] rounded-t-3xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl border-t sm:border border-[#E8E1D5] animate-slide-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 rounded-full bg-[#D8C7B3] mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={product.images[0] || "/icon.svg"}
              alt={product.name}
              className="w-16 h-16 rounded-2xl object-cover border border-[#E8E1D5] bg-white shrink-0"
            />
            <div>
              <h3 className="font-bold text-sm sm:text-base text-[#1D2A49] leading-snug">
                {product.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-extrabold text-base text-[#1D2A49]">
                  {formatMoney(selectedVariant.priceCents, currency)}
                </span>
                {selectedVariant.compareAtCents && (
                  <span className="text-xs text-[#8A93A6] line-through">
                    {formatMoney(selectedVariant.compareAtCents, currency)}
                  </span>
                )}
                {discount && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EBF7EE] text-[#15803D]">
                    Save {discount}%
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setQuickAddProduct(null)}
            className="w-8 h-8 rounded-full bg-white border border-[#E8E1D5] flex items-center justify-center text-[#5B6478]"
            aria-label="Close options"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Variant Selection */}
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5B6478] mb-2">
            Select Option
          </p>
          <div className="grid grid-cols-1 gap-2 max-h-44 overflow-y-auto">
            {product.variants.map((v) => {
              const active = v.id === selectedVariant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition ${
                    active
                      ? "bg-white border-[#1D2A49] ring-1 ring-[#1D2A49]"
                      : "bg-white/70 border-[#E8E1D5] hover:border-[#1D2A49]/50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {v.colorHex && (
                      <span
                        className="w-5 h-5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: v.colorHex }}
                      />
                    )}
                    <div className="text-sm font-semibold text-[#1D2A49]">
                      {v.label}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#1D2A49]">
                      {formatMoney(v.priceCents, currency)}
                    </span>
                    {active && (
                      <span className="w-5 h-5 rounded-full bg-[#1D2A49] text-white flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity + Payment Mode */}
        <div className="mt-3 flex items-center justify-between bg-white rounded-2xl border border-[#E8E1D5] px-3.5 py-2">
          <span className="text-xs font-semibold text-[#5B6478]">Quantity</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-8 h-8 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] font-bold text-base text-[#1D2A49]"
            >
              −
            </button>
            <span className="font-bold text-sm w-5 text-center">{qty}</span>
            <button
              type="button"
              onClick={() =>
                setQty((q) => Math.min(selectedVariant.stockQty, q + 1))
              }
              className="w-8 h-8 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] font-bold text-base text-[#1D2A49]"
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPaymentMode("PREPAID")}
            className={`py-2 px-3 rounded-xl border text-left transition ${
              !isCod
                ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                : "bg-white text-[#1D2A49] border-[#E8E1D5]"
            }`}
          >
            <div className="text-[11px] font-extrabold">UPI / Prepaid</div>
            <div
              className={`text-[10px] ${
                !isCod ? "text-[#D8C7B3]" : "text-[#15803D] font-semibold"
              }`}
            >
              Free Delivery (₹0)
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMode("COD")}
            className={`py-2 px-3 rounded-xl border text-left transition ${
              isCod
                ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                : "bg-white text-[#1D2A49] border-[#E8E1D5]"
            }`}
          >
            <div className="text-[11px] font-extrabold">Cash on Delivery</div>
            <div
              className={`text-[10px] ${
                isCod ? "text-[#D8C7B3]" : "text-[#5B6478]"
              }`}
            >
              +{formatCodCharge(currency)} COD charge
            </div>
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={selectedVariant.stockQty === 0}
            onClick={handleAddToBag}
            className="h-12 rounded-2xl bg-white border-2 border-[#1D2A49] text-[#1D2A49] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-98 transition disabled:opacity-40"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add to Bag</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => setQuickAddProduct(null)}
            className="h-12 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-98 transition shadow-sm"
          >
            <MessageCircle className="w-4 h-4 fill-white text-[#16A34A]" />
            <span>
              WhatsApp •{" "}
              {formatTotalWithPaymentMode(
                effectiveUnitCents * qty,
                isCod,
                currency
              )}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
