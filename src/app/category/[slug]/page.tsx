import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/db";
import { CategoryCatalogClient } from "@/components/product/CategoryCatalogClient";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const categories = getCategories();
  const products = getProducts({ categorySlug: slug });

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-4 space-y-4">
      <nav className="flex items-center gap-1.5 text-xs text-[#78716C]">
        <Link href="/" className="hover:text-[#1C1917]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/categories" className="hover:text-[#1C1917]">
          Departments
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#1C1917]">{category.name}</span>
      </nav>

      <CategoryCatalogClient
        title={category.name}
        subtitle={category.description}
        categories={categories}
        initialProducts={products}
        activeCategorySlug={category.slug}
      />
    </div>
  );
}
