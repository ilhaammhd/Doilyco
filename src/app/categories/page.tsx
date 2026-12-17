import { getCategories, getProducts } from "@/lib/db";
import { ZeptoSplitCategoriesClient } from "@/components/product/ZeptoSplitCategoriesClient";

export const dynamic = "force-dynamic";

export default function AllCategoriesPage() {
  const categories = getCategories();
  const products = getProducts();

  return (
    <ZeptoSplitCategoriesClient categories={categories} products={products} />
  );
}
