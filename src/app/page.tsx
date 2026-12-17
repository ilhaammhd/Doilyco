import { getCategories, getProducts } from "@/lib/db";
import { StorefrontWorldsClient } from "@/components/home/StorefrontWorldsClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const categories = getCategories();
  const products = getProducts();

  return <StorefrontWorldsClient categories={categories} products={products} />;
}
