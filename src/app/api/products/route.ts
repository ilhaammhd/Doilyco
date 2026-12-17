import { NextRequest, NextResponse } from "next/server";
import { getCategories, getProducts } from "@/lib/db";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const category = sp.get("category") ?? undefined;
  const search = sp.get("q") ?? undefined;
  const sort = (sp.get("sort") as
    | "featured"
    | "price-asc"
    | "price-desc"
    | "rating"
    | null) ?? "featured";

  const products = getProducts({
    categorySlug: category,
    search,
    sort,
  });
  const categories = getCategories();

  return NextResponse.json({ products, categories });
}
