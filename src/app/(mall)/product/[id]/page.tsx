import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { RecordViewed } from "@/components/mall/history/HistoryRails";
import { ProductDetailView } from "@/components/mall/product/ProductDetailView";
import { SITE_URL, pageMetadata, breadcrumbJsonLd, jsonLdScript } from "@/core/seo";

// Public catalogue data: ISR cache so repeat visits/prefetch are instant.
export const revalidate = 60;

// Empty params + dynamicParams (default) enables on-demand ISR caching
// for detail pages visited/prefetched at runtime.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const detail = await repositories.product.getProductDetail(id).catch(() => null);
  if (!detail) return { title: "Product", robots: { index: false, follow: false } };
  const p = detail.product;
  const desc = `${p.description?.trim() || `Buy ${p.title} online in Bangladesh at ৳${p.price}`}. ${p.title} — দাম ৳${p.price}, ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে ডেলিভারি Ekanno (একান্ন) থেকে। Online shopping BD with Cash on Delivery.`.slice(0, 300);
  const base = pageMetadata({ title: `${p.title} — ৳${p.price}`, description: desc, path: `/product/${id}`, image: p.imageUrl });
  return {
    ...base,
    openGraph: { ...base.openGraph, type: "website" },
    other: {
      "product:price:amount": String(p.price),
      "product:price:currency": "BDT",
      "product:availability": (p.stock ?? 1) > 0 ? "in stock" : "out of stock",
    },
  };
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
  const p = detail.product;
  const images = detail.images.map((i) => i.url).filter(Boolean);
  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org", "@type": "Product",
    name: p.title,
    description: p.description?.trim() || `Buy ${p.title} online in Bangladesh with Cash on Delivery from Ekanno (একান্ন).`,
    image: images.length ? images : p.imageUrl ? [p.imageUrl] : [`${SITE_URL}/og-image`],
    sku: id, url: `${SITE_URL}/product/${id}`,
    brand: { "@type": "Brand", name: "Ekanno" },
    offers: {
      "@type": "Offer", url: `${SITE_URL}/product/${id}`,
      priceCurrency: "BDT", price: p.price,
      // Google Merchant listings: price validity window (rolls forward on ISR revalidate)
      priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      availability: (p.stock ?? 1) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Ekanno", url: SITE_URL },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", currency: "BDT", value: 120 },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "BD" },
        deliveryTime: { "@type": "ShippingDeliveryTime", handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" }, transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 4, unitCode: "DAY" } },
      },
      ...(typeof p.stock === "number" ? { inventoryLevel: { "@type": "QuantitativeValue", value: Math.max(p.stock, 0) } } : {}),
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy", applicableCountry: "BD",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7, returnMethod: "https://schema.org/ReturnByMail", returnFees: "https://schema.org/FreeReturn",
      },
    },
  };
  if (p.reviewCount && p.reviewCount > 0 && p.rating && p.rating > 0) {
    productJsonLd.aggregateRating = { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount, bestRating: 5, worstRating: 1 };
  }

  const realReviews = reviews.filter((r) => r.rating > 0 && (r.comment?.trim() || r.userName?.trim())).slice(0, 5);
  if (realReviews.length) {
    productJsonLd.review = realReviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.userName?.trim() || "Ekanno customer" },
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
      ...(r.comment?.trim() ? { reviewBody: r.comment.trim().slice(0, 500) } : {}),
      ...(r.createdAt ? { datePublished: r.createdAt.slice(0, 10) } : {}),
    }));
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(productJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd([
        { name: "Ekanno একান্ন", path: "/" }, { name: "Mall", path: "/category/all" }, { name: p.title, path: `/product/${id}` },
      ]))} />
      <RecordViewed item={{ id: p.id, title: p.title, price: p.price, image: p.imageUrl }} />
      <ProductDetailView detail={detail} related={related} reviews={reviews} />
    </>
  );
}
