import { repositories } from "@/infrastructure/RepositoryProvider";
import { MallHomeView } from "@/components/mall/home/MallHomeView";
import { FALLBACK_TABS, getFallbackSections } from "@/core/utils/fallbackShowcase";
import { getSupabasePublicClient } from "@/infrastructure/supabase/server";
import type { HomeWholesaleItem, HomeCoupon } from "@/components/mall/home/AppMallSections";

export const revalidate = 60;

export default async function EkannoHomePage() {
  const sb = getSupabasePublicClient();
  const [tabsRaw, sectionsRaw, liveProducts, flashSale, shops, wholesaleRes, couponRes] = await Promise.all([
    repositories.home.getTabs().catch(() => []),
    repositories.home.getSections("all", "en").catch(() => []),
    repositories.product.listProducts({ sort: "popular", limit: 24 }).catch(() => []),
    repositories.product.getActiveFlashSale().catch(() => null),
    repositories.vendor.getShops({ limit: 12 }).catch(() => []),
    sb ? sb.rpc("get_wholesale_products", { p_category: null, p_query: null, p_sort: "featured", p_limit: 12, p_offset: 0 }) : Promise.resolve({ data: null }),
    sb ? sb.rpc("get_public_coupons") : Promise.resolve({ data: null }),
  ]);

  const tabs = tabsRaw.length > 0 ? tabsRaw : FALLBACK_TABS;
  const sections = sectionsRaw.length > 0 ? sectionsRaw : getFallbackSections();
  const wholesale = (Array.isArray(wholesaleRes.data) ? wholesaleRes.data : []) as HomeWholesaleItem[];
  const coupons = (Array.isArray(couponRes.data) ? couponRes.data : []) as HomeCoupon[];

  return <MallHomeView tabs={tabs} sections={sections} products={liveProducts} flashSale={flashSale} wholesale={wholesale} shops={shops} coupons={coupons} />;
}
