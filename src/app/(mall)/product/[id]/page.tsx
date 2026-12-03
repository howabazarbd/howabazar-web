import { notFound } from "next/navigation";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { ProductDetailView } from "@/components/mall/product/ProductDetailView";
import { FALLBACK_PRODUCTS } from "@/core/utils/fallbackShowcase";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const liveDetail = await repositories.product.getProductDetail(id).catch(() => null);
  const fallbackProd = FALLBACK_PRODUCTS.find((p) => p.id === id);

  const detail = liveDetail ?? (fallbackProd ? { product: fallbackProd, images: [], variants: [] } : null);
  if (!detail) notFound();

  const [relatedRaw, reviews] = await Promise.all([
    detail.product.categoryId
      ? repositories.product.getRelated(detail.product.categoryId, id).catch(() => [])
      : Promise.resolve([]),
    repositories.product.getReviews(id).catch(() => []),
  ]);

  const related = relatedRaw.length > 0 ? relatedRaw : FALLBACK_PRODUCTS.filter((p) => p.id !== id);

  return <ProductDetailView detail={detail} related={related} reviews={reviews} />;
}