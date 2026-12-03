import { repositories } from "@/infrastructure/RepositoryProvider";
import { FALLBACK_PRODUCTS } from "@/core/utils/fallbackShowcase";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";

export const revalidate = 60;

export default async function DealsPage() {
  const live = await repositories.product
    .listProducts({ sort: "popular", limit: 48 })
    .catch(() => []);
  const filtered = (live.length > 0 ? live : FALLBACK_PRODUCTS).filter(
    (p) => p.discountPercent || p.oldPrice || p.isCombo
  );
  const products = filtered.length > 0 ? filtered : FALLBACK_PRODUCTS;

  return (
    <SafeBoundary>
      <AmazonDealsDesktop
        products={products}
        pageTitle="🔥 Hot Deals & Mega Sale"
        pageSubtitle="Up to 70% OFF • Kushtia Express & Nationwide Cash on Delivery"
        defaultFilter="all"
      />
    </SafeBoundary>
  );
}