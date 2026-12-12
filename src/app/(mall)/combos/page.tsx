import { repositories } from "@/infrastructure/RepositoryProvider";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";

export const revalidate = 60;

export default async function CombosPage() {
  const live = await repositories.product
    .listProducts({ isComboOnly: true, limit: 48 })
    .catch(() => []);
  // Honest empty state: never show demo products with invented ratings/sold counts.
  const products = live;

  return (
    <SafeBoundary>
      <AmazonDealsDesktop
        products={products}
        pageTitle="⚡ Super Combo Zone"
        pageSubtitle="Bundle packages with maximum savings for Man, Woman, Kids & Family"
        defaultFilter="combo"
      />
    </SafeBoundary>
  );
}