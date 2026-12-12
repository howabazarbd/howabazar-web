import { repositories } from "@/infrastructure/RepositoryProvider";
import { MallHomeView } from "@/components/mall/home/MallHomeView";
import { FALLBACK_TABS, getFallbackSections } from "@/core/utils/fallbackShowcase";

export const revalidate = 60;

export default async function HowaMallHomePage() {
  const [tabsRaw, sectionsRaw, liveProducts, flashSale] = await Promise.all([
    repositories.home.getTabs().catch(() => []),
    repositories.home.getSections("all", "en").catch(() => []),
    repositories.product.listProducts({ sort: "popular", limit: 24 }).catch(() => []),
    repositories.product.getActiveFlashSale().catch(() => null),
  ]);

  const tabs = tabsRaw.length > 0 ? tabsRaw : FALLBACK_TABS;
  const sections = sectionsRaw.length > 0 ? sectionsRaw : getFallbackSections();
  const products = liveProducts; // honest empty state, no demo products

  return <MallHomeView tabs={tabs} sections={sections} products={products} flashSale={flashSale} />;
}