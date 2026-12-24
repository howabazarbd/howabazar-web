import { repositories } from "@/infrastructure/RepositoryProvider";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";
import { AmazonResultsView } from "@/components/mall/search/AmazonResultsView";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import {
  SearchBoxWithSuggestions,
  SearchEmptyState,
  SearchMobileSummary,
} from "@/components/mall/search/SearchSuggestions";
import { HistoryRails } from "@/components/mall/history/HistoryRails";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const sp = await searchParams;
  const q = sanitizeSearchQuery(sp.q ?? "", 60);
  const rawCat = sp.cat?.replace(/[^a-zA-Z0-9_-]/g, "");
  const cat = rawCat && rawCat !== "all" ? rawCat : undefined;

  const categoryIds = cat
    ? await repositories.category.getSubtreeSlugs(cat).catch(() => [cat])
    : undefined;

  const live = await repositories.product
    .listProducts({ query: q || undefined, categoryIds, limit: 48 })
    .catch(() => []);

  const products = live;
  const resultLabel = q || (cat ? cat.replace(/_/g, " ") : "All Products");

  return (
    <SafeBoundary>
      <div className="px-3 pt-3 lg:mx-auto lg:max-w-[1100px] lg:px-0">
        <SearchBoxWithSuggestions defaultValue={q} cat={cat} />
      </div>
      <HistoryRails query={q || undefined} />
      <SearchMobileSummary q={q} count={products.length} />

      {products.length === 0 ? (
        <SearchEmptyState q={q} />
      ) : (
        <AmazonResultsView products={products} resultLabel={resultLabel} />
      )}
    </SafeBoundary>
  );
}