import { repositories } from "@/infrastructure/RepositoryProvider";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";

export const revalidate = 60;

export default async function FlashDealsPage() {
  const live = await repositories.product
    .listProducts({ sort: "popular", limit: 48 })
    .catch(() => []);
  // Honest empty state: never show demo products with invented ratings/sold counts.
  const flashFiltered = live.filter((p) => (p.discountPercent ?? 0) >= 15 || p.oldPrice);
  const products = flashFiltered.length > 0 ? flashFiltered : live;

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