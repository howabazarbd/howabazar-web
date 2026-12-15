import { repositories } from "@/infrastructure/RepositoryProvider";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { AppMallSections } from "@/components/mall/home/AppMallSections";

export const revalidate = 60;

export default async function DealsPage() {
  const live = await repositories.product
    .listProducts({ sort: "popular", limit: 48 })
    .catch(() => []);
  // Honest empty state: never show demo products with invented ratings/sold counts.
  const products = live.filter((p) => p.discountPercent || p.oldPrice || p.isCombo);

  return (
    <SafeBoundary>
      <AppMallSections only="mega" products={live} />
      <AmazonDealsDesktop
        products={products}
        pageTitle="🔥 Hot Deals & Mega Sale"
        pageSubtitle="Up to 70% OFF • Kushtia Express & Nationwide Cash on Delivery"
        defaultFilter="all"
        hideMobileHeader
      />
    </SafeBoundary>
  );
}