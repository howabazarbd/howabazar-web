import type { MetadataRoute } from "next";
import { getSupabasePublicClient } from "@/infrastructure/supabase/server";

const SITE_URL = "https://ekanno.com";

export const revalidate = 3600;

const STATIC_PATHS: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1, changeFrequency: "daily" },
  { path: "/category/all", priority: 0.9, changeFrequency: "daily" },
  { path: "/shop", priority: 0.9, changeFrequency: "daily" },
  { path: "/deals", priority: 0.8, changeFrequency: "daily" },
  { path: "/flash-deals", priority: 0.8, changeFrequency: "daily" },
  { path: "/combos", priority: 0.8, changeFrequency: "daily" },
  { path: "/trending", priority: 0.8, changeFrequency: "daily" },
  { path: "/top-rankings", priority: 0.7, changeFrequency: "weekly" },
  { path: "/wholesale", priority: 0.9, changeFrequency: "daily" },
  { path: "/sell", priority: 0.8, changeFrequency: "weekly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
  { path: "/help", priority: 0.7, changeFrequency: "monthly" },
  { path: "/returns", priority: 0.6, changeFrequency: "monthly" },
  { path: "/refund-policy", priority: 0.5, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.5, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.5, changeFrequency: "monthly" },
  { path: "/account-deletion", priority: 0.4, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((s) => ({
    url: `${SITE_URL}${s.path}`,
    lastModified: now,
    changeFrequency: s.changeFrequency,
    priority: s.priority,
  }));

  const sb = getSupabasePublicClient();
  if (!sb) return entries;

  try {
    const [products, categories, vendors] = await Promise.all([
      sb.from("mall_products").select("id, category_id, created_at").eq("active", true).order("created_at", { ascending: false }).limit(5000),
      sb.from("mall_categories").select("slug, parent_slug").eq("active", true).limit(1000),
      sb.from("mall_vendors").select("id").eq("status", "approved").limit(2000),
    ]);

    for (const p of products.data ?? []) {
      entries.push({
        url: `${SITE_URL}/product/${p.id}`,
        lastModified: p.created_at ? new Date(p.created_at) : now,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    // Only list category pages that have at least one active product, in
    // the category itself or a subcategory (matching the category page's
    // subtree lookup via parent_slug). Empty category pages cause
    // duplicate-without-canonical issues in Search Console.
    const parentBySlug = new Map<string, string | null>();
    for (const c of categories.data ?? []) {
      if (c.slug) parentBySlug.set(c.slug, c.parent_slug ?? null);
    }
    const categoriesWithProducts = new Set<string>();
    for (const p of products.data ?? []) {
      let slug: string | null = p.category_id ?? null;
      while (slug && parentBySlug.has(slug) && !categoriesWithProducts.has(slug)) {
        categoriesWithProducts.add(slug);
        slug = parentBySlug.get(slug) ?? null;
      }
    }
    for (const c of categories.data ?? []) {
      if (!c.slug || !categoriesWithProducts.has(c.slug)) continue;
      entries.push({ url: `${SITE_URL}/category/${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
    }
    for (const v of vendors.data ?? []) {
      entries.push({ url: `${SITE_URL}/shop/${v.id}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
    }
  } catch {
    // Static sitemap still served if catalogue query fails.
  }

  return entries;
}
