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
  const isFiltered = Boolean(q || cat);

  const live = await repositories.product
    .listProducts({ query: q || undefined, categoryId: cat, limit: 48 })
    .catch(() => []);

  const fallback = FALLBACK_PRODUCTS.filter(
    (p) =>
      (!q || p.title.toLowerCase().includes(q.toLowerCase())) &&
      (!cat || p.categoryId === cat || p.comboTarget === cat || (cat === "combo" && p.isCombo))
  );
  // Honest empty state: a real query with no matches must not show unrelated products.
  const products = live.length > 0 ? live : fallback.length > 0 ? fallback : isFiltered ? [] : FALLBACK_PRODUCTS;

  const resultLabel = q || (cat ? cat.replace(/_/g, " ") : "All Products");

  return (
    <SafeBoundary>
      {/* Search input (mobile + desktop) */}
      <div className="px-3 pt-3 lg:mx-auto lg:max-w-[1100px] lg:px-0">
        <form action="/search" method="get" className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 border">
          {cat && <input type="hidden" name="cat" value={cat} />}
          <input
            type="search"
            name="q"
            defaultValue={q}
            maxLength={60}
            placeholder="Search products… / পণ্য খুঁজুন…"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
          />
          <button type="submit" className="shrink-0 rounded-lg bg-brand-red px-4 py-2 text-xs font-extrabold text-white">
            Search
          </button>
        </form>
      </div>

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

      {products.length === 0 ? (
        <div className="mx-auto max-w-[1100px] px-3 py-10">
          <div className="rounded-xl bg-white border border-gray-200 p-10 text-center">
            <p className="text-base font-extrabold text-gray-900">কোনো পণ্য পাওয়া যায়নি</p>
            <p className="mt-1 text-sm text-gray-500">
              {q
                ? `"${q}" দিয়ে কোনো পণ্য মেলেনি। বানান বদলে বা অন্য শব্দে আবার খুঁজুন।`
                : "এই ক্যাটাগরিতে এখনো কোনো পণ্য নেই।"}
            </p>
            <Link href="/category/all" className="mt-4 inline-block rounded-lg bg-brand-red px-6 py-2.5 text-sm font-bold text-white">
              সব পণ্য দেখুন
            </Link>
          </div>
        </div>
      ) : (
        <AmazonResultsView products={products} resultLabel={resultLabel} />
      )}
    </SafeBoundary>
  );
}
