import { NextRequest, NextResponse } from "next/server";
import { createCategory, deleteCategory, getCategories } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ categories: getCategories() });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const category = createCategory({
      name: body.name,
      description: body.description,
      image: body.image,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to create category.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Category id is required." },
        { status: 400 }
      );
    }
    deleteCategory(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to delete category.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
