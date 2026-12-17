import { NextRequest, NextResponse } from "next/server";
import { createOrder, getAllOrders, getOrdersByPhone } from "@/lib/db";
import { PaymentMethod } from "@/types";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const phone = sp.get("phone");
  const adminKey = sp.get("admin");

  if (adminKey === "1") {
    return NextResponse.json({ orders: getAllOrders() });
  }

  if (phone) {
    return NextResponse.json({ orders: getOrdersByPhone(phone) });
  }

  return NextResponse.json({ orders: [] });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (
      !body.customerName?.trim() ||
      !body.customerPhone?.trim() ||
      !body.addressLine1?.trim() ||
      !body.city?.trim() ||
      !body.postalCode?.trim()
    ) {
      return NextResponse.json(
        { error: "Please fill in your name, phone number, and delivery address." },
        { status: 400 }
      );
    }

    const order = createOrder({
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerEmail: body.customerEmail,
      addressLine1: body.addressLine1,
      addressLine2: body.addressLine2,
      city: body.city,
      state: body.state || "IN",
      postalCode: body.postalCode,
      notes: body.notes,
      paymentMethod: (body.paymentMethod as PaymentMethod) || "COD",
      discountCents: Number(body.discountCents ?? 0),
      items: body.items ?? [],
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to place order right now.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
