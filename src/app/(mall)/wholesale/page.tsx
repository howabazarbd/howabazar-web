import { getSupabasePublicClient } from "@/infrastructure/supabase/server";
import {
  WholesaleHubView,
  type WholesaleProductItem,
  type WholesaleCouponItem,
} from "@/components/mall/wholesale/WholesaleHubView";

export const revalidate = 30;

export default async function WholesalePage() {
  const sb = getSupabasePublicClient();
  let products: WholesaleProductItem[] = [];
  let coupons: WholesaleCouponItem[] = [];

  if (sb) {
    const [prodRes, cpnRes] = await Promise.all([
      sb.rpc("get_wholesale_products", {
        p_category: null,
        p_query: null,
        p_sort: "featured",
        p_limit: 60,
        p_offset: 0,
      }),
      sb.rpc("get_public_coupons"),
    ]);
    if (Array.isArray(prodRes.data)) products = prodRes.data as WholesaleProductItem[];
    if (Array.isArray(cpnRes.data)) coupons = cpnRes.data as WholesaleCouponItem[];
  }

  return <WholesaleHubView initialProducts={products} initialCoupons={coupons} />;
}