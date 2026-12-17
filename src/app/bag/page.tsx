"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  MessageCircle,
  ArrowLeft,
  Heart,
  Truck,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import {
  formatCodCharge,
  formatMoney,
  formatTotalWithPaymentMode,
} from "@/lib/currency";
import { buildWhatsAppOrderUrl, OrderPaymentMode } from "@/lib/whatsapp";

export default function FullBagPage() {
  const items = useShopStore((s) => s.items);
  const wishlist = useShopStore((s) => s.wishlist);
  const updateQuantity = useShopStore((s) => s.updateQuantity);
  const removeItem = useShopStore((s) => s.removeItem);
  const clearCart = useShopStore((s) => s.clearCart);
  const currency = useShopStore((s) => s.currency);
  const whatsappNumber = useShopStore((s) => s.whatsappNumber);

  const [mounted, setMounted] = useState(false);
  const [origin, setOrigin] = useState("http://localhost:3000");
  const [paymentMode, setPaymentMode] = useState<OrderPaymentMode>("PREPAID");
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  useEffect(() => {
    setMounted(true);
    setOrigin(window.location.origin);
  }, []);

  if (!mounted) {
    return <div className="min-h-[60vh]" />;
  }

  // IF EMPTY -> CLEAN FULL-PAGE EMPTY STATE
  if (items.length === 0) {
    return (
      <div className="min-h-[68vh] max-w-6xl mx-auto px-4 flex flex-col items-center justify-center text-center py-16">
        <div className="w-16 h-16 rounded-3xl bg-white border border-[#E8E1D5] flex items-center justify-center mb-4 shadow-2xs">
          <ShoppingBag className="w-7 h-7 text-[#8A93A6]" />
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1D2A49]">
          Your bag is empty
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6478] mt-1.5 max-w-xs">
          You haven&apos;t added any kitchen utensils to your bag yet.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="h-11 px-6 rounded-2xl bg-[#1D2A49] hover:bg-[#131C33] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center transition"
          >
            Shop Kitchen Utensils
          </Link>

          {wishlist.length > 0 && (
            <Link
              href="/wishlist"
              className="h-11 px-5 rounded-2xl bg-white border border-[#E8E1D5] hover:border-[#1D2A49] text-[#1D2A49] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
            >
              <Heart className="w-4 h-4 fill-[#E11D48] text-[#E11D48]" />
              <span>View Wishlist ({wishlist.length})</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  // FULL-PAGE POPULATED BAG VIEW
  const isCod = paymentMode === "COD";
  const totalQty = items.reduce((a, b) => a + b.quantity, 0);
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.unitCents * item.quantity,
    0
  );

  const whatsappHref = buildWhatsAppOrderUrl({
    whatsappNumber,
    paymentMode,
    currency,
    origin,
    customerName,
    customerAddress,
    customerNote,
    items: items.map((it) => ({
      productName: it.productName,
      variantLabel: it.variantLabel,
      slug: it.slug,
      image: it.image,
      quantity: it.quantity,
      unitCents: it.unitCents,
    })),
  });

  const handleLogWhatsAppInquiry = () => {
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: customerName.trim() || "WhatsApp Customer",
        customerPhone: "WhatsApp Direct",
        addressLine1: customerAddress.trim() || "Shared via WhatsApp",
        city: "-",
        state: "-",
        postalCode: "000000",
        paymentMethod: isCod ? "COD" : "ONLINE",
        items: items.map((it) => ({
          variantId: it.variantId,
          quantity: it.quantity,
        })),
      }),
    }).catch(() => {});
  };

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-6 pb-24 md:pb-12 space-y-5">
      {/* Page Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6478] hover:text-[#1D2A49] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D2A49]">
            Your Bag ({totalQty})
          </h1>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-[#5B6478] hover:text-red-600 underline"
        >
          Empty Bag
        </button>
      </div>

      {/* Full-Width 2-Column Layout */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Bag Items List */}
        <div className="lg:col-span-7 space-y-3">
          {items.map((item) => (
            <div
              key={item.variantId}
              className="bg-white rounded-2xl border border-[#E8E1D5] p-3.5 sm:p-4 flex gap-3.5 shadow-2xs"
            >
              <Link href={`/product/${item.slug}`} className="shrink-0">
                <img
                  src={item.image}
                  alt={item.productName}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-[#F9F6EF] border border-[#E8E1D5]"
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-bold text-sm sm:text-base text-[#1D2A49] hover:underline line-clamp-2"
                    >
                      {item.productName}
                    </Link>
                    <span className="text-xs text-[#5B6478] block mt-0.5">
                      {item.variantLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    className="text-[#8A93A6] hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2.5 bg-[#F9F6EF] rounded-xl border border-[#E8E1D5] px-2 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity - 1)
                      }
                      className="w-6 h-6 font-bold text-base text-[#1D2A49]"
                    >
                      −
                    </button>
                    <span className="text-xs sm:text-sm font-extrabold w-5 text-center text-[#1D2A49]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity + 1)
                      }
                      className="w-6 h-6 font-bold text-base text-[#1D2A49]"
                    >
                      +
                    </button>
                  </div>

                  <div className="font-extrabold text-base text-[#1D2A49]">
                    {formatMoney(item.unitCents * item.quantity, currency)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Payment Mode + Direct WhatsApp Order Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E8E1D5] p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base sm:text-lg text-[#1D2A49]">
              Order Summary
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#15803D] bg-[#EBF7EE] px-2.5 py-1 rounded-full">
              <Truck className="w-3.5 h-3.5" />
              <span>Free Delivery</span>
            </span>
          </div>

          {/* Payment Mode Toggle */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#5B6478]">
              Select Payment Mode
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode("PREPAID")}
                className={`p-3 rounded-xl border text-left transition ${
                  !isCod
                    ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                    : "bg-[#F9F6EF] text-[#1D2A49] border-[#E8E1D5]"
                }`}
              >
                <div className="text-xs font-extrabold">UPI / Online</div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    !isCod ? "text-[#D8C7B3]" : "text-[#15803D] font-semibold"
                  }`}
                >
                  Free Delivery (₹0)
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode("COD")}
                className={`p-3 rounded-xl border text-left transition ${
                  isCod
                    ? "bg-[#1D2A49] text-white border-[#1D2A49]"
                    : "bg-[#F9F6EF] text-[#1D2A49] border-[#E8E1D5]"
                }`}
              >
                <div className="text-xs font-extrabold">Cash on Delivery</div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    isCod ? "text-[#D8C7B3]" : "text-[#5B6478]"
                  }`}
                >
                  +{formatCodCharge(currency)} extra charge
                </div>
              </button>
            </div>
          </div>

          {/* Optional Customer Details */}
          <div className="space-y-2 pt-1">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your Name (optional)"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-xs sm:text-sm text-[#1D2A49] focus:outline-none focus:border-[#1D2A49]"
            />
            <input
              type="text"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="Delivery Address / City (optional)"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-xs sm:text-sm text-[#1D2A49] focus:outline-none focus:border-[#1D2A49]"
            />
            <input
              type="text"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Note (optional)"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-xs sm:text-sm text-[#1D2A49] focus:outline-none focus:border-[#1D2A49]"
            />
          </div>

          {/* Totals */}
          <div className="space-y-1.5 text-xs sm:text-sm pt-2 border-t border-[#E8E1D5]">
            <div className="flex justify-between text-[#5B6478]">
              <span>Items Subtotal</span>
              <span className="font-semibold text-[#1D2A49]">
                {formatMoney(subtotalCents, currency)}
              </span>
            </div>
            <div className="flex justify-between text-[#5B6478]">
              <span>Delivery</span>
              <span className="font-extrabold text-[#15803D]">FREE</span>
            </div>
            {isCod && (
              <div className="flex justify-between text-[#5B6478]">
                <span>COD Extra Charge</span>
                <span className="font-semibold text-[#1D2A49]">
                  +{formatCodCharge(currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center font-extrabold text-base sm:text-lg text-[#1D2A49] pt-2 border-t border-[#E8E1D5]">
              <span>Total Payable</span>
              <span>
                {formatTotalWithPaymentMode(subtotalCents, isCod, currency)}
              </span>
            </div>
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            onClick={handleLogWhatsAppInquiry}
            className="w-full h-13 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md active:scale-99 transition"
          >
            <MessageCircle className="w-5 h-5 fill-white text-[#16A34A]" />
            <span>
              Order on WhatsApp •{" "}
              {formatTotalWithPaymentMode(subtotalCents, isCod, currency)}
            </span>
          </a>

          <p className="text-[11px] text-[#5B6478] text-center">
            Sends product pictures &amp; links straight to our WhatsApp • No
            login needed
          </p>
        </div>
      </div>
    </div>
  );
}
