import { NextRequest, NextResponse } from "next/server";
import {
  createProduct,
  getCategories,
  getProducts,
  updateVariantStockAndPrice,
} from "@/lib/db";

export async function GET() {
  const products = getProducts({ includeInactive: true });
  const categories = getCategories();
  return NextResponse.json({ products, categories });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name?.trim() || !body.categoryId) {
      return NextResponse.json(
        { error: "Product name and category are required." },
        { status: 400 }
      );
    }

    const product = createProduct({
      name: body.name,
      subtitle: body.subtitle || "Curated Doilyco Essential",
      description:
        body.description ||
        "Thoughtfully selected for daily comfort, durability, and effortless living.",
      categoryId: body.categoryId,
      badge: body.badge,
      imageUrl: body.imageUrl,
      priceCents: Number(body.priceCents ?? 2500),
      compareAtCents: body.compareAtCents
        ? Number(body.compareAtCents)
        : undefined,
      variantLabel: body.variantLabel || "Standard",
      colorHex: body.colorHex,
      stockQty: Number(body.stockQty ?? 25),
      highlights: Array.isArray(body.highlights) ? body.highlights : undefined,
      specs: typeof body.specs === "object" ? body.specs : undefined,
      isFeatured: Boolean(body.isFeatured),
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.variantId) {
      return NextResponse.json(
        { error: "variantId is required." },
        { status: 400 }
      );
    }
    const ok = updateVariantStockAndPrice(body.variantId, {
      stockQty:
        body.stockQty !== undefined ? Number(body.stockQty) : undefined,
      priceCents:
        body.priceCents !== undefined ? Number(body.priceCents) : undefined,
    });

    if (!ok) {
      return NextResponse.json(
        { error: "Variant not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update inventory.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
