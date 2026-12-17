import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumber, updateOrderStatus } from "@/lib/db";
import { FulfillmentStatus, PaymentStatus } from "@/types";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const body = await request.json();

  const updated = updateOrderStatus(orderNumber, {
    fulfillmentStatus: body.fulfillmentStatus as FulfillmentStatus | undefined,
    paymentStatus: body.paymentStatus as PaymentStatus | undefined,
  });

  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order: updated });
}
