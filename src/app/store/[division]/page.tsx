import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/db";
import { STORE_DIVISIONS, StoreDivisionSlug } from "@/lib/divisions";
import { DivisionStoreClient } from "@/components/product/DivisionStoreClient";
import { DoilycoDailyComingSoon } from "@/components/home/DoilycoDailyComingSoon";

export const dynamic = "force-dynamic";

export default async function DivisionStorePage({
  params,
}: {
  params: Promise<{ division: string }>;
}) {
  const { division } = await params;
  if (division !== "homes" && division !== "daily") {
    notFound();
  }

  if (division === "daily") {
    return <DoilycoDailyComingSoon />;
  }

  const slug: StoreDivisionSlug = "homes";
  const config = STORE_DIVISIONS.homes;
  const allCategories = getCategories();
  const divisionCategories = allCategories.filter((c) =>
    config.categorySlugs.includes(c.slug)
  );
  const divisionProducts = getProducts().filter(
    (p) => p.categorySlug && config.categorySlugs.includes(p.categorySlug)
  );

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-4 space-y-5">
      <section
        className={`rounded-3xl bg-gradient-to-br ${config.heroGradient} text-white p-5 sm:p-8 shadow-md`}
      >
        <span className="inline-block text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-white/15">
          {config.eyebrow}
        </span>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold mt-2.5 leading-tight max-w-2xl">
          {config.name} — {config.tagline}
        </h1>
        <p className="text-xs sm:text-sm text-white/85 mt-2 max-w-xl leading-relaxed">
          {config.description}
        </p>
      </section>

      <DivisionStoreClient
        divisionSlug={slug}
        accentColor={config.accentColor}
        categories={divisionCategories}
        products={divisionProducts}
      />
    </div>
  );
}
