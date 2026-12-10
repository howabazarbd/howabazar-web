import { repositories } from "@/infrastructure/RepositoryProvider";
import { FALLBACK_PRODUCTS } from "@/core/utils/fallbackShowcase";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";

export const revalidate = 60;

export default async function FlashDealsPage() {
  const live = await repositories.product
    .listProducts({ sort: "popular", limit: 48 })
    .catch(() => []);
  const source = live.length > 0 ? live : FALLBACK_PRODUCTS;
  const flashFiltered = source.filter((p) => (p.discountPercent ?? 0) >= 15 || p.oldPrice);
  const products = flashFiltered.length > 0 ? flashFiltered : source;

  return (
    <SafeBoundary>
      <AmazonDealsDesktop
        products={products}
        pageTitle="⚡ Flash Sale & Limited Time Offers"
        pageSubtitle="Biggest Discounts Live Now • Express Delivery in Kushtia & Nationwide COD"
        defaultFilter="all"
      />
    </SafeBoundary>
  );
}