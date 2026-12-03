import { repositories } from "@/infrastructure/RepositoryProvider";
import { FALLBACK_PRODUCTS } from "@/core/utils/fallbackShowcase";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";

export const revalidate = 60;

export default async function CombosPage() {
  const live = await repositories.product
    .listProducts({ isComboOnly: true, limit: 48 })
    .catch(() => []);
  const products =
    live.length > 0 ? live : FALLBACK_PRODUCTS.filter((p) => p.isCombo);

  return (
    <SafeBoundary>
      <AmazonDealsDesktop
        products={products.length > 0 ? products : FALLBACK_PRODUCTS}
        pageTitle="⚡ Super Combo Zone"
        pageSubtitle="Bundle packages with maximum savings for Man, Woman, Kids & Family"
        defaultFilter="combo"
      />
    </SafeBoundary>
  );
}