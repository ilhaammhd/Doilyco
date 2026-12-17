import { NextRequest, NextResponse } from "next/server";
import { addDailyWaitlistContact } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.contact?.trim()) {
      return NextResponse.json(
        { error: "Please enter your WhatsApp number or email." },
        { status: 400 }
      );
    }
    addDailyWaitlistContact(body.contact);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Could not join launch list.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
