import { CurrencyCode } from "@/types";

export const COD_EXTRA_INR = 39;
const INR_TO_USD_RATE = 85;

// Note: All product prices (priceCents, compareAtCents, negotiatedCents)
// are stored in exact INR Paise (₹1 = 100 paise) so ₹499 is stored as 49900
// and always displays as exact ₹499 with zero rounding drift.
export function getInrAmount(paiseINR: number): number {
  return Math.round(paiseINR / 100);
}

export function formatInrDirect(rupees: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function formatMoney(
  paiseINR: number,
  currency: CurrencyCode = "INR"
): string {
  const rupees = getInrAmount(paiseINR);
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(rupees / INR_TO_USD_RATE);
  }
  return formatInrDirect(rupees);
}

export function formatCodCharge(currency: CurrencyCode = "INR"): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(COD_EXTRA_INR / INR_TO_USD_RATE);
  }
  return formatInrDirect(COD_EXTRA_INR);
}

export function formatTotalWithPaymentMode(
  subtotalPaiseINR: number,
  isCod: boolean,
  currency: CurrencyCode = "INR"
): string {
  const baseInr = getInrAmount(subtotalPaiseINR) + (isCod ? COD_EXTRA_INR : 0);
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(baseInr / INR_TO_USD_RATE);
  }
  return formatInrDirect(baseInr);
}

export function getDiscountPercent(
  pricePaise: number,
  compareAtPaise: number | null
): number | null {
  if (!compareAtPaise || compareAtPaise <= pricePaise) return null;
  return Math.round(((compareAtPaise - pricePaise) / compareAtPaise) * 100);
}
