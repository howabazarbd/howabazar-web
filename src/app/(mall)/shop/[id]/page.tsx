import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL, pageMetadata, breadcrumbJsonLd, jsonLdScript } from "@/core/seo";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { VendorStoreView } from "@/components/mall/vendor/VendorStoreView";

// Public catalogue data: ISR cache so repeat visits/prefetch are instant.
export const revalidate = 60;

// Empty params + dynamicParams (default) enables on-demand ISR caching
// for detail pages visited/prefetched at runtime.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const vendor = await repositories.vendor.getVendor(id).catch(() => null);
  if (!vendor) return { title: "Shop", robots: { index: false, follow: false } };
  const place = [vendor.upazila, vendor.district].filter(Boolean).join(", ");
  return pageMetadata({
    title: `${vendor.storeName}${place ? ` — ${place}` : ""}`,
    description: vendor.description?.trim() || `Shop from ${vendor.storeName}${place ? ` in ${place}` : ""} on Ekanno (একান্ন), Bangladesh online shopping mall with Cash on Delivery.`,
    path: `/shop/${id}`, image: vendor.bannerUrl || vendor.logoUrl,
  });
}

export default async function VendorStorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [vendor, products] = await Promise.all([
    repositories.vendor.getVendor(id).catch(() => null),
    repositories.vendor.getVendorProducts(id).catch(() => []),
  ]);
  if (!vendor) notFound();
  const storeJsonLd = {
    "@context": "https://schema.org", "@type": "Store",
    name: vendor.storeName, url: `${SITE_URL}/shop/${id}`,
    description: vendor.description || undefined,
    image: vendor.bannerUrl || vendor.logoUrl || undefined,
    address: { "@type": "PostalAddress", addressLocality: vendor.district || "Kushtia", addressCountry: "BD" },
    parentOrganization: { "@type": "Organization", name: "Ekanno", url: SITE_URL },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(storeJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd([
        { name: "Ekanno একান্ন", path: "/" }, { name: "Shops", path: "/shop" }, { name: vendor.storeName, path: `/shop/${id}` },
      ]))} />
      <VendorStoreView vendor={vendor} products={products} />
    </>
  );
}