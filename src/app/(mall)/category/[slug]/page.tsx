import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd, jsonLdScript, SITE_URL } from "@/core/seo";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { FALLBACK_CATEGORIES } from "@/core/utils/fallbackShowcase";
import { ProductCardMobile } from "@/components/mall/home/ProductCardMobile";
import { ShajgojCategoryView } from "@/components/mall/category/ShajgojCategoryView";
import { AmazonResultsView } from "@/components/mall/search/AmazonResultsView";
import { MobileMallHeader } from "@/components/layout/MobileMallHeader";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import type { MallCategoryNode } from "@/core/domain/mall/Category";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.replace(/[^a-zA-Z0-9_-]/g, "") || "all";
  if (slug === "all") {
    return pageMetadata({
      title: "All Categories — Online Shopping in Bangladesh",
      description: "Browse all categories on Ekanno (একান্ন): পাঞ্জাবি, থ্রি পিস, শাড়ি, টি-শার্ট, জুতা, ঘড়ি, মোবাইল এক্সেসরিজ ও সস্তা প্রোডাক্ট — ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে অনলাইনে কেনাকাটা।",
      path: "/category/all",
    });
  }
  const nodes = await repositories.category.getAll().catch(() => []);
  const node = nodes.find((n) => n.slug === slug);
  const name = node ? `${node.nameEn}${node.nameBn && node.nameBn !== node.nameEn ? ` (${node.nameBn})` : ""}` : slug.replace(/-/g, " ");
  const banglish = slug.replace(/[-_]/g, " ");
  return pageMetadata({
    keywords: [
      name, node?.nameEn ?? banglish, node?.nameBn ?? banglish, banglish,
      `${node?.nameBn ?? banglish} দাম`, `${banglish} price in Bangladesh`,
      `${banglish} online Bangladesh`, `${node?.nameBn ?? banglish} কেনাকাটা`,
      "ক্যাশ অন ডেলিভারি", "online shopping Bangladesh", "Ekanno", "একান্ন",
    ],
    title: `${name} — Buy Online in Bangladesh`,
    description: `${name} কিনুন Ekanno (একান্ন) থেকে — ${name} দাম ও অফার দেখে ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশের ৬৪ জেলায় অর্ডার করুন। Buy ${name} online in Bangladesh with Cash on Delivery.`,
    path: `/category/${slug}`, image: node?.imageUrl,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.replace(/[^a-zA-Z0-9_-]/g, "") || "all";
  const sp = await searchParams;
  const sort =
    sp.sort === "newest" || sp.sort === "price_low" || sp.sort === "price_high"
      ? sp.sort
      : "popular";

  const allNodes = await repositories.category.getAll().catch(() => []);

  if (slug === "all") {
    const roots = allNodes.filter((n) => !n.parentSlug);
    const sections =
      roots.length > 0
        ? roots.map((root) => ({
            root,
            children: allNodes.filter((c) => c.parentSlug === root.slug),
          }))
        : FALLBACK_CATEGORIES.map((c, idx) => ({
            root: {
              slug: c.id,
              parentSlug: null,
              nameEn: c.name,
              nameBn: c.name,
              imageUrl: c.imageUrl,
              emoji: c.emoji,
              sortOrder: idx,
            } as MallCategoryNode,
            children: [],
          }));

    const allLd = {
      "@context": "https://schema.org", "@type": "ItemList",
      name: "All Categories — Ekanno একান্ন",
      itemListElement: allNodes.slice(0, 100).map((c, i) => ({
        "@type": "ListItem", position: i + 1, name: c.nameBn || c.nameEn,
        url: `${SITE_URL}/category/${c.slug}`,
      })),
    };
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(allLd)} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd([{ name: "Ekanno একান্ন", path: "/" }, { name: "All Categories", path: "/category/all" }]))} />
        <ShajgojCategoryView sections={sections} />
      </>
    );
  }

  const [children, subtree] = await Promise.all([
    repositories.category.getChildren(slug).catch(() => []),
    repositories.category.getSubtreeSlugs(slug).catch(() => [slug]),
  ]);

  const currentNode = allNodes.find((n) => n.slug === slug);
  const displaySubcategories =
    children.length > 0
      ? children
      : currentNode?.parentSlug
      ? allNodes.filter((n) => n.parentSlug === currentNode.parentSlug)
      : [];

  const live = await repositories.product
    .listProducts({ categoryIds: subtree, sort, limit: 48 })
    .catch(() => []);

  const products = live; // honest empty state, no demo products

  const sortLinks = [
    { key: "popular", label: "Popular" },
    { key: "newest", label: "Newest" },
    { key: "price_low", label: "Price ↑" },
    { key: "price_high", label: "Price ↓" },
  ];

  const displayName = slug.replace(/_/g, " ");

  const catName = currentNode ? `${currentNode.nameEn}${currentNode.nameBn && currentNode.nameBn !== currentNode.nameEn ? ` (${currentNode.nameBn})` : ""}` : displayName;
  const itemListLd = {
    "@context": "https://schema.org", "@type": "ItemList",
    name: `${catName} — Ekanno একান্ন`,
    itemListElement: products.slice(0, 48).map((pr, i) => ({
      "@type": "ListItem", position: i + 1, name: pr.title,
      url: `${SITE_URL}/product/${pr.id}`,
    })),
  };
  const parentNode = currentNode?.parentSlug ? allNodes.find((n) => n.slug === currentNode.parentSlug) : null;
  const crumbs = [
    { name: "Ekanno একান্ন", path: "/" },
    { name: "All Categories", path: "/category/all" },
    ...(parentNode ? [{ name: parentNode.nameEn, path: `/category/${parentNode.slug}` }] : []),
    { name: catName, path: `/category/${slug}` },
  ];

  return (
    <SafeBoundary>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(crumbs))} />
      {/* ───── DESKTOP VIEW (Amazon Results + Top Visual Subcategory Strip + Sidebar) ───── */}
      <div className="hidden lg:block">
        <AmazonResultsView
          products={products}
          resultLabel={displayName}
          subcategories={displaySubcategories}
          currentSlug={slug}
          parentSlug={children.length === 0 ? currentNode?.parentSlug ?? null : null}
          initialSort={sort === "price_low" || sort === "price_high" ? sort : "featured"}
        />
      </div>

      {/* ───── MOBILE VIEW (Exact Unchanged Mobile Category View) ───── */}
      <div className="lg:hidden min-h-screen bg-brand-bg">
        <MobileMallHeader overlay={false} />
        <div className="px-2.5 py-3 space-y-3">
          {children.length > 0 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar rounded-xl bg-white p-3 border">
              {children.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="flex w-16 shrink-0 flex-col items-center text-center"
                >
                  <div className="relative h-14 w-14 overflow-hidden rounded-full border border-gray-200 bg-gray-50">
                    <LazyWebPImage
                      src={c.imageUrl}
                      fallbackKey={`cat_${c.slug}`}
                      alt={c.nameEn}
                      fill
                      fallbackEmoji={c.emoji ?? "✨"}
                      className="object-cover"
                    />
                  </div>
                  <span className="mt-1 line-clamp-1 text-[10.5px] font-medium text-gray-800">
                    {c.nameEn}
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border">
            <h1 className="text-sm font-extrabold capitalize text-gray-900">
              {displayName}
            </h1>
            <div className="flex items-center gap-1.5">
              {sortLinks.map((s) => (
                <Link
                  key={s.key}
                  href={`/category/${slug}?sort=${s.key}`}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    sort === s.key
                      ? "bg-brand-red text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {products.map((p) => (
              <ProductCardMobile key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </SafeBoundary>
  );
}