import { NextRequest, NextResponse } from "next/server";
import {
  createProduct,
  deleteProduct,
  getCategories,
  getDailyWaitlist,
  getProducts,
  updateVariantStockAndPrice,
} from "@/lib/db";

export async function GET() {
  const products = getProducts({ includeInactive: true });
  const categories = getCategories();
  const waitlist = getDailyWaitlist();
  return NextResponse.json({ products, categories, waitlist });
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
      subtitle: body.subtitle || "Curated doilyco home Essential",
      description:
        body.description ||
        "Thoughtfully selected for daily comfort, durability, and effortless cooking.",
      categoryId: body.categoryId,
      badge: body.badge,
      images: Array.isArray(body.images) ? body.images : undefined,
      imageUrl: body.imageUrl,
      priceCents: Number(body.priceCents ?? 49900),
      compareAtCents: body.compareAtCents
        ? Number(body.compareAtCents)
        : null,
      negotiatedCents: body.negotiatedCents
        ? Number(body.negotiatedCents)
        : null,
      variantLabel: body.variantLabel || "Standard",
      colorHex: body.colorHex,
      stockQty: Number(body.stockQty ?? 25),
      variants: Array.isArray(body.variants) ? body.variants : undefined,
      highlights: Array.isArray(body.highlights) ? body.highlights : undefined,
      offers: Array.isArray(body.offers) ? body.offers : undefined,
      specs:
        body.specs && typeof body.specs === "object" ? body.specs : undefined,
      isFeatured: Boolean(body.isFeatured),
      isBestseller: Boolean(body.isBestseller),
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
      compareAtCents:
        body.compareAtCents !== undefined
          ? body.compareAtCents
            ? Number(body.compareAtCents)
            : null
          : undefined,
      negotiatedCents:
        body.negotiatedCents !== undefined
          ? body.negotiatedCents
            ? Number(body.negotiatedCents)
            : null
          : undefined,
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
      err instanceof Error ? err.message : "Failed to update product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Product id is required." },
        { status: 400 }
      );
    }
    deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
