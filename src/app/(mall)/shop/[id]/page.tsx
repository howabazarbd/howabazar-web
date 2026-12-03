import { notFound } from "next/navigation";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { VendorStoreView } from "@/components/mall/vendor/VendorStoreView";

export default async function VendorStorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [vendor, products] = await Promise.all([
    repositories.vendor.getVendor(id).catch(() => null),
    repositories.vendor.getVendorProducts(id).catch(() => []),
  ]);
  if (!vendor) notFound();
  return <VendorStoreView vendor={vendor} products={products} />;
}