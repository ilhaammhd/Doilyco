import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/db";
import { formatMoney } from "@/lib/currency";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found — doilyco" };
  }

  const price = product.variants[0]
    ? formatMoney(product.variants[0].priceCents, "INR")
    : "";
  const image = product.images[0] || "/logos/doilyco-home-full.jpg";

  return {
    title: `${product.name} (${price}) — doilyco home`,
    description: product.subtitle,
    openGraph: {
      title: `${product.name} — ${price}`,
      description: product.subtitle,
      images: [{ url: image, width: 800, height: 800, alt: product.name }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getProducts({ categorySlug: product.categorySlug })
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return <ProductDetailClient product={product} relatedProducts={related} />;
}
