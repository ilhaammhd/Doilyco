import { NextRequest, NextResponse } from "next/server";
import { getStoreWhatsAppNumber, setStoreWhatsAppNumber } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    whatsappNumber: getStoreWhatsAppNumber(),
  });
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const updated = setStoreWhatsAppNumber(String(body.whatsappNumber ?? ""));
    return NextResponse.json({ whatsappNumber: updated });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to update WhatsApp number.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
