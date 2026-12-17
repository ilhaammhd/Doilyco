import { CurrencyCode } from "@/types";
import {
  formatCodCharge,
  formatMoney,
  formatTotalWithPaymentMode,
} from "@/lib/currency";

export type OrderPaymentMode = "PREPAID" | "COD";

export interface WhatsAppLineItem {
  productName: string;
  variantLabel: string;
  slug: string;
  image: string;
  quantity: number;
  unitCents: number;
  negotiatedCents?: number | null;
}

export function toAbsoluteUrl(pathOrUrl: string, origin: string): string {
  if (!pathOrUrl) return origin;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const base = origin.replace(/\/$/, "");
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${path}`;
}

export function buildWhatsAppOrderUrl(params: {
  whatsappNumber: string;
  items: WhatsAppLineItem[];
  useNegotiatedDeal?: boolean;
  paymentMode?: OrderPaymentMode;
  currency?: CurrencyCode;
  origin?: string;
  customerName?: string;
  customerAddress?: string;
  customerNote?: string;
}): string {
  const origin =
    params.origin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000");
  const currency = params.currency ?? "INR";
  const paymentMode = params.paymentMode ?? "PREPAID";
  const isCod = paymentMode === "COD";
  const digits = params.whatsappNumber.replace(/[^\d]/g, "");

  const lines: string[] = [];
  lines.push("Hello *doilyco*! I would like to place an order:");
  lines.push("");

  let subtotalCents = 0;

  params.items.forEach((item, index) => {
    const effectiveUnit =
      params.useNegotiatedDeal &&
      item.negotiatedCents &&
      item.negotiatedCents > 0
        ? item.negotiatedCents
        : item.unitCents;

    const lineTotal = effectiveUnit * item.quantity;
    subtotalCents += lineTotal;
    const productUrl = toAbsoluteUrl(`/product/${item.slug}`, origin);
    const imageUrl = toAbsoluteUrl(item.image, origin);

    lines.push(`${index + 1}. *${item.productName}*`);
    lines.push(
      `   Option: ${item.variantLabel} | Qty: ${item.quantity} | ${formatMoney(
        lineTotal,
        currency
      )}${
        params.useNegotiatedDeal && item.negotiatedCents
          ? " (Special Negotiated Deal Price)"
          : ""
      }`
    );
    lines.push(`   Product Link: ${productUrl}`);
    lines.push(`   Product Picture: ${imageUrl}`);
    lines.push("");
  });

  lines.push(`Delivery: *FREE*`);
  if (isCod) {
    lines.push(
      `Payment Mode: *Cash on Delivery (+${formatCodCharge(currency)} COD charge)*`
    );
  } else {
    lines.push(`Payment Mode: *UPI / Online Prepaid (No extra charge)*`);
  }
  lines.push(
    `*Total Payable: ${formatTotalWithPaymentMode(
      subtotalCents,
      isCod,
      currency
    )}*`
  );

  if (
    params.customerName?.trim() ||
    params.customerAddress?.trim() ||
    params.customerNote?.trim()
  ) {
    lines.push("");
    if (params.customerName?.trim()) {
      lines.push(`Name: ${params.customerName.trim()}`);
    }
    if (params.customerAddress?.trim()) {
      lines.push(`Delivery Address: ${params.customerAddress.trim()}`);
    }
    if (params.customerNote?.trim()) {
      lines.push(`Note: ${params.customerNote.trim()}`);
    }
  }

  const encoded = encodeURIComponent(lines.join("\n").trim());
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}
