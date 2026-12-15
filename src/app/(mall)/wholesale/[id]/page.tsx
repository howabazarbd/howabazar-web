import { notFound } from "next/navigation";
import { getSupabasePublicClient } from "@/infrastructure/supabase/server";
import { repositories } from "@/infrastructure/RepositoryProvider";
import {
  WholesaleProductDetailView,
  type WholesaleDetailData,
} from "@/components/mall/wholesale/WholesaleProductDetailView";
import type { WholesaleProductItem } from "@/components/mall/wholesale/WholesaleHubView";

// Public catalogue data: ISR cache so repeat visits/prefetch are instant.
export const revalidate = 60;

// Empty params + dynamicParams (default) enables on-demand ISR caching
// for detail pages visited/prefetched at runtime.
export function generateStaticParams() {
  return [];
}

export default async function WholesaleProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sb = getSupabasePublicClient();
  if (!sb) notFound();

  const { data } = await sb.rpc("get_wholesale_product_detail", { p_id: id });
  const detail = data as WholesaleDetailData | null;
  if (!detail?.product) notFound();

  const [reviews, relRes] = await Promise.all([
    repositories.product.getReviews(id).catch(() => []),
    sb.rpc("get_wholesale_products", {
      p_category: detail.product.category_id,
      p_query: null,
      p_sort: "popular",
      p_limit: 12,
      p_offset: 0,
    }),
  ]);

  const related = Array.isArray(relRes.data)
    ? (relRes.data as WholesaleProductItem[]).filter((x) => x.id !== id)
    : [];

  return (
    <WholesaleProductDetailView
      detail={detail}
      reviews={reviews}
      related={related}
    />
  );
}