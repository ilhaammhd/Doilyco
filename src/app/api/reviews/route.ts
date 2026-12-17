import { NextRequest, NextResponse } from "next/server";
import { addProductReview } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (
      !body.productSlug ||
      !body.authorName?.trim() ||
      !body.comment?.trim()
    ) {
      return NextResponse.json(
        { error: "Name and review comment are required." },
        { status: 400 }
      );
    }

    const review = addProductReview({
      productSlug: body.productSlug,
      authorName: body.authorName,
      rating: Number(body.rating ?? 5),
      title: body.title || "Loved it!",
      comment: body.comment,
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to submit review.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
