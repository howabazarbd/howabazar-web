import { notFound } from "next/navigation";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { ProductDetailView } from "@/components/mall/product/ProductDetailView";

// Public catalogue data: ISR cache so repeat visits/prefetch are instant.
export const revalidate = 60;

// Empty params + dynamicParams (default) enables on-demand ISR caching
// for detail pages visited/prefetched at runtime.
export function generateStaticParams() {
  return [];
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await repositories.product.getProductDetail(id).catch(() => null);
  if (!detail) notFound();

  const [relatedRaw, reviews] = await Promise.all([
    detail.product.categoryId
      ? repositories.product.getRelated(detail.product.categoryId, id).catch(() => [])
      : Promise.resolve([]),
    repositories.product.getReviews(id).catch(() => []),
  ]);

  const related = relatedRaw; // honest empty state, no demo products

  return <ProductDetailView detail={detail} related={related} reviews={reviews} />;
}