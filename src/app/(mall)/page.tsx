import { repositories } from "@/infrastructure/RepositoryProvider";
import { MallHomeView } from "@/components/mall/home/MallHomeView";
import { FALLBACK_TABS, getFallbackSections } from "@/core/utils/fallbackShowcase";
import { getMallRemoteBundle } from "@/core/config/mallRemote";

export const dynamic = "force-dynamic";

export default async function EkannoHomePage() {
  const [tabsRaw, sectionsRaw, liveProducts, flashSale, remote, shops] = await Promise.all([
    repositories.home.getTabs().catch(() => []),
    repositories.home.getSections("all", "en").catch(() => []),
    repositories.product.listProducts({ sort: "popular", limit: 24 }).catch(() => []),
    repositories.product.getActiveFlashSale().catch(() => null),
    getMallRemoteBundle(),
    repositories.vendor.getShops({ filter: "popular", limit: 12 }).catch(() => []),
  ]);

  const tabs = tabsRaw.length > 0 ? tabsRaw : FALLBACK_TABS;
  const sections = sectionsRaw.length > 0 ? sectionsRaw : getFallbackSections();

  return (
    <MallHomeView
      tabs={tabs}
      sections={sections}
      products={liveProducts}
      flashSale={flashSale}
      promoBanners={remote.promoBanners}
      coupons={remote.coupons}
      shops={shops}
      wholesale={remote.wholesale}
      freeDeliveryThreshold={remote.freeDeliveryThreshold}
      promoTickerText={remote.promoTickerText}
      megaSale={remote.megaSale}
      tabBanners={remote.tabBanners}
      allHeroBanners={remote.allHeroBanners}
      categoryImages={remote.categoryImages}
      rootCategories={remote.rootCategories}
    />
  );
}