import Link from "next/link";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";
import { FALLBACK_PRODUCTS } from "@/core/utils/fallbackShowcase";
import { AmazonResultsView } from "@/components/mall/search/AmazonResultsView";
import { SafeBoundary } from "@/components/common/SafeBoundary";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const sp = await searchParams;
  const q = sanitizeSearchQuery(sp.q ?? "", 60);
  const rawCat = sp.cat?.replace(/[^a-zA-Z0-9_-]/g, "");
  const cat = rawCat && rawCat !== "all" ? rawCat : undefined;

  const live = await repositories.product
    .listProducts({ query: q || undefined, categoryId: cat, limit: 48 })
    .catch(() => []);

  const fallback = FALLBACK_PRODUCTS.filter(
    (p) =>
      (!q || p.title.toLowerCase().includes(q.toLowerCase())) &&
      (!cat || p.categoryId === cat || p.comboTarget === cat || (cat === "combo" && p.isCombo))
  );
  const products = live.length > 0 ? live : fallback.length > 0 ? fallback : FALLBACK_PRODUCTS;

  const resultLabel = q || (cat ? cat.replace(/_/g, " ") : "All Products");

  return (
    <SafeBoundary>
      {/* Mobile Header Summary */}
      <div className="lg:hidden px-3 pt-3">
        <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 border">
          <div>
            <h1 className="text-sm font-extrabold text-gray-900">
              {q ? `Search: "${q}"` : "Explore All Products"}
            </h1>
            <p className="text-[11px] text-gray-500">{products.length} items found</p>
          </div>
          <Link href="/" className="text-xs font-bold text-brand-red">
            Home
          </Link>
        </div>
      </div>

      <AmazonResultsView products={products} resultLabel={resultLabel} />
    </SafeBoundary>
  );
}