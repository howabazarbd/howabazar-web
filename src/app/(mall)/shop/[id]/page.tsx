import { notFound } from "next/navigation";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { VendorStoreView } from "@/components/mall/vendor/VendorStoreView";

// Public catalogue data: ISR cache so repeat visits/prefetch are instant.
export const revalidate = 60;

// Empty params + dynamicParams (default) enables on-demand ISR caching
// for detail pages visited/prefetched at runtime.
export function generateStaticParams() {
  return [];
}

export default async function VendorStorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [vendor, products] = await Promise.all([
    repositories.vendor.getVendor(id).catch(() => null),
    repositories.vendor.getVendorProducts(id).catch(() => []),
  ]);
  if (!vendor) notFound();
  return <VendorStoreView vendor={vendor} products={products} />;
}