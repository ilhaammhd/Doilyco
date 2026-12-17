import { CurrencyCode } from "@/types";

export const COD_EXTRA_INR = 39;
const USD_TO_INR_RATE = 85;

export function getInrAmount(centsUSD: number): number {
  return Math.round((centsUSD / 100) * USD_TO_INR_RATE);
}

export function formatInrDirect(rupees: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function formatMoney(
  centsUSD: number,
  currency: CurrencyCode = "INR"
): string {
  if (currency === "INR") {
    return formatInrDirect(getInrAmount(centsUSD));
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(centsUSD / 100);
}

export function formatCodCharge(currency: CurrencyCode = "INR"): string {
  if (currency === "INR") {
    return formatInrDirect(COD_EXTRA_INR);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(COD_EXTRA_INR / USD_TO_INR_RATE);
}

export function formatTotalWithPaymentMode(
  subtotalCentsUSD: number,
  isCod: boolean,
  currency: CurrencyCode = "INR"
): string {
  if (currency === "INR") {
    const baseInr = getInrAmount(subtotalCentsUSD);
    return formatInrDirect(baseInr + (isCod ? COD_EXTRA_INR : 0));
  }

  const baseUsd = subtotalCentsUSD / 100;
  const codUsd = isCod ? COD_EXTRA_INR / USD_TO_INR_RATE : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(baseUsd + codUsd);
}

export function getDiscountPercent(
  priceCents: number,
  compareAtCents: number | null
): number | null {
  if (!compareAtCents || compareAtCents <= priceCents) return null;
  return Math.round(((compareAtCents - priceCents) / compareAtCents) * 100);
}
