import type { HomePort } from "@/core/ports/HomePort";
import type { MallTab } from "@/core/domain/mall/Category";
import type { MallBanner, MallSection } from "@/core/domain/mall/HomeSection";
import { getSupabasePublicClient } from "../server";
import { mapProductDto, mapTabDto } from "../mappers/mallMappers";
import { filterRetailVisible } from "@/core/utils/retailVisibility";
import { SupabaseCategoryRepo } from "./SupabaseCategoryRepo";
import { SupabaseProductRepo } from "./SupabaseProductRepo";

function rebrandTitle(title: string | null): string | null {
  if (!title) return title;
  return title.replace(/HowaMall|HowaBazar|Howa Mall/g, "Ekanno").replace(/হাওয়ামল|হাওয়ামল|হাওয়াবাজার|হাওয়াবাজার/g, "একান্ন");
}

function defaultTabBanners(slug: string): MallBanner[] {
  return [1, 2, 3, 4, 5].map((i) => ({
    id: `auto_banner_${slug}_${i}`,
    imageUrl: `drawable:banner_${slug}_${i}`,
    title: null,
    actionType: slug === "all" ? "open_product_list" : "open_category",
    actionValue: slug === "all" ? "deals" : slug,
  }));
}

function defaultStyleCards(slug: string): MallBanner[] {
  const items: Array<[string, string]> =
    slug === "shoes"
      ? [["Party", "s_party"], ["Sport", "s_sport"], ["Cool", "s_cool"], ["Men", "s_men"], ["Brands", "shoes"]]
      : slug === "man"
      ? [["Trends Store", "man_panjabi"], ["Quality Picks", "man_shirt"], ["Fall & Winter", "man_jacket"], ["Plus-Size", "man_tshirt"], ["New In", "man"]]
      : slug === "woman"
      ? [["Modest", "w_abaya"], ["Everyday", "w_threepiece"], ["Party Wear", "w_saree"], ["Work", "w_tops"], ["New In", "woman"]]
      : slug === "beauty"
      ? [["Everyday Deals", "b_makeup"], ["Gift Guide", "b_skincare"], ["K-Beauty", "b_kbeauty"], ["Quality Brands", "b_fragrance"], ["Skincare", "b_skincare"]]
      : slug === "bags"
      ? [["Travel", "g_travel"], ["Work", "g_laptop"], ["Brands", "bags"], ["Party", "g_clutch"], ["Sport", "g_backpack"]]
      : slug === "electronics"
      ? [["Trust Pick", "e_mobile"], ["Chic Cases", "e_accessories"], ["Big Savings", "electronics"], ["Hot Sales", "e_gadget"], ["New Arrivals", "e_new"]]
      : slug === "sports"
      ? [["Brands", "sports"], ["Running", "sp_running"], ["Gym", "sp_gym"], ["Fitness", "sp_fitness"], ["Outdoor", "sp_outdoor"]]
      : slug === "home"
      ? [["Trust Pick", "h_bedroom"], ["Bedroom", "h_bedroom"], ["Kitchen", "h_kitchen"], ["Home Textile", "h_textile"], ["Decor", "h_decor"]]
      : slug === "jewellery"
      ? [["Activities", "j_gift"], ["New In", "jewellery"], ["Trendy Stores", "j_trendy"], ["Gift Zone", "j_gift"], ["Bridal", "j_bridal"]]
      : slug === "kids"
      ? [["Baby Girls", "k_girls"], ["Baby Boys", "k_boys"], ["School", "k_school"], ["Toys", "k_toys"], ["New In", "kids"]]
      : [["Combo Zone", "combo"], ["Best Sellers", slug], ["Flash Sale", slug], ["New Arrivals", slug], ["Top Stores", slug]];

  return items.map(([title, target], idx) => ({
    id: `auto_style_${slug}_${idx + 1}`,
    imageUrl: `drawable:style_${slug}_${idx + 1}`,
    title,
    actionType: "open_category",
    actionValue: target,
  }));
}

export class SupabaseHomeRepo implements HomePort {
  private catRepo = new SupabaseCategoryRepo();
  private prodRepo = new SupabaseProductRepo();

  async getTabs(): Promise<MallTab[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from("mall_tabs")
      .select("slug, title, icon_url, emoji")
      .eq("active", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data.map(mapTabDto);
  }

  async getSections(tabSlug: string, lang: "en" | "bn" = "en"): Promise<MallSection[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];

    const [secRes, children, liveProducts] = await Promise.all([
      sb.from("mall_home_sections").select("id, type, title, columns, ends_at, action_type, action_value").eq("tab_slug", tabSlug).eq("active", true).order("sort_order", { ascending: true }),
      tabSlug === "all" ? Promise.resolve([]) : this.catRepo.getChildren(tabSlug),
      (async () => {
        if (tabSlug === "all") return this.prodRepo.listProducts({ sort: "popular", limit: 24 });
        const keys = await this.catRepo.getSubtreeSlugs(tabSlug);
        return this.prodRepo.listProducts({ categoryIds: keys, sort: "popular", limit: 24 });
      })(),
    ]);

    const rawSections = secRes.data ?? [];
    const ids = rawSections.map((s) => String(s.id));

    const [banRes, catRes, linkRes] =
      ids.length === 0
        ? [{ data: [] }, { data: [] }, { data: [] }]
        : await Promise.all([
            sb.from("mall_home_banners").select("*").in("section_id", ids).eq("active", true).order("sort_order", { ascending: true }).limit(100),
            sb.from("mall_home_categories").select("*").in("section_id", ids).eq("active", true).order("sort_order", { ascending: true }).limit(200),
            sb.from("mall_home_section_products").select("section_id, product_id").in("section_id", ids).order("sort_order", { ascending: true }).limit(500),
          ]);

    const linkedIds = Array.from(new Set((linkRes.data ?? []).map((l) => String(l.product_id))));
    const linkedProductsRes =
      linkedIds.length > 0
        ? await sb.from("mall_products").select("id, title, image_url, price, old_price, rating, sold_count, review_count, wholesale_only, is_combo, combo_target, combo_items, free_delivery").eq("active", true).eq("wholesale_only", false).in("id", linkedIds.slice(0, 200)).limit(200)
        : { data: [] };

    const productMap = new Map<string, ReturnType<typeof mapProductDto>>();
    for (const p of filterRetailVisible([...liveProducts, ...(linkedProductsRes.data ?? []).map(mapProductDto)])) {
      productMap.set(p.id, p);
    }

    /* Admin category images live on mall_categories.image_url; home category rows may have no image_url, so prefer the admin image and let the circle fall back to its static cat_<slug> asset. */ const homeCatKeys = Array.from(new Set((catRes.data ?? []).map((c) => String(c.category_key ?? "")).filter(Boolean))); const adminCatImage = new Map<string, string>(); if (homeCatKeys.length > 0) { const adminCatRes = await sb.from("mall_categories").select("slug, image_url").in("slug", homeCatKeys); for (const c of adminCatRes.data ?? []) { const url = typeof c.image_url === "string" ? c.image_url.trim() : ""; if (url) adminCatImage.set(String(c.slug), url); } } const sections: MallSection[] = rawSections.map((s) => {
      const sid = String(s.id);
      const banners = (banRes.data ?? [])
        .filter((b) => String(b.section_id) === sid)
        .map((b) => ({
          id: String(b.id),
          imageUrl: (b.image_url as string | null) ?? null,
          title: rebrandTitle((b.title as string | null) ?? null),
          actionType: (b.action_type as string | null) ?? null,
          actionValue: (b.action_value as string | null) ?? null,
        }));

      const categories = (catRes.data ?? [])
        .filter((c) => String(c.section_id) === sid)
        .map((c) => ({
          id: String(c.id),
          categoryKey: String(c.category_key ?? ""),
          name: String(c.name ?? ""),
          imageUrl: adminCatImage.get(String(c.category_key ?? "")) ?? ((c.image_url as string | null)?.trim() ? (c.image_url as string) : null),
          emoji: (c.emoji as string | null) ?? null,
          actionType: "open_category",
          actionValue: String(c.category_key ?? ""),
        }));

      const products = (linkRes.data ?? [])
        .filter((l) => String(l.section_id) === sid)
        .map((l) => productMap.get(String(l.product_id)))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));

      return {
        id: sid,
        type: (s.type as MallSection["type"]) ?? "product_grid",
        title: rebrandTitle((s.title as string | null) ?? null),
        columns: Number(s.columns ?? 5),
        endsAt: (s.ends_at as string | null) ?? null,
        actionType: (s.action_type as string | null) ?? null,
        actionValue: (s.action_value as string | null) ?? null,
        banners,
        categories,
        products,
      };
    });

    // 1. Ensure 5 sliding banners per tab (using local drawable:banner_<slug>_1..5 fallback)
    const defaults = defaultTabBanners(tabSlug);
    const existingBannerIdx = sections.findIndex((s) => s.type === "banner_carousel");
    if (existingBannerIdx === -1) {
      sections.unshift({
        id: `auto_banner_${tabSlug}`,
        type: "banner_carousel",
        title: null,
        columns: 1,
        endsAt: null,
        actionType: null,
        actionValue: null,
        banners: defaults,
        categories: [],
        products: [],
      });
    } else {
      const ex = sections[existingBannerIdx];
      if (ex) {
        const merged: MallBanner[] = [];
        const total = Math.max(5, ex.banners.length);
        for (let i = 0; i < total; i++) {
          const r = ex.banners[i];
          const f = defaults[i];
          if (r && r.imageUrl) merged.push(r);
          else if (r && f) merged.push({ ...r, imageUrl: f.imageUrl });
          else if (f) merged.push(f);
        }
        sections[existingBannerIdx] = { ...ex, banners: merged };
      }
    }

    // 2. Non-"all" tabs get SHEIN Style Cards strip
    if (tabSlug !== "all" && !sections.some((s) => s.type === "style_cards")) {
      sections.splice(Math.min(1, sections.length), 0, {
        id: `auto_style_${tabSlug}`,
        type: "style_cards",
        title: null,
        columns: 5,
        endsAt: null,
        actionType: null,
        actionValue: null,
        banners: defaultStyleCards(tabSlug),
        categories: [],
        products: [],
      });
    }

    // 3. Non-"all" tabs get 15 (5x3) Subcategories grid
    if (tabSlug !== "all" && children.length > 0) {
      const catTiles = children.slice(0, 15).map((c) => ({
        id: c.slug,
        categoryKey: c.slug,
        name: lang === "bn" && c.nameBn ? c.nameBn : c.nameEn,
        imageUrl: c.imageUrl,
        emoji: c.emoji,
        actionType: "open_category",
        actionValue: c.slug,
      }));
      const catIdx = sections.findIndex((s) => s.type === "category_grid");
      if (catIdx >= 0 && sections[catIdx]) {
        sections[catIdx] = { ...sections[catIdx], columns: 5, categories: catTiles };
      } else {
        const insertAt = sections.findIndex((s) => s.type === "style_cards");
        sections.splice(insertAt >= 0 ? insertAt + 1 : 1, 0, {
          id: `auto_cats_${tabSlug}`,
          type: "category_grid",
          title: null,
          columns: 5,
          endsAt: null,
          actionType: null,
          actionValue: null,
          banners: [],
          categories: catTiles,
          products: [],
        });
      }
    }

    // 4. Live Just For You Product Grid
    if (liveProducts.length > 0 && !sections.some((s) => s.type === "product_grid")) {
      sections.push({
        id: `live_grid_${tabSlug}`,
        type: "product_grid",
        title: "Just For You",
        columns: 2,
        endsAt: null,
        actionType: null,
        actionValue: null,
        banners: [],
        categories: [],
        products: liveProducts,
      });
    }

    return sections;
  }
}
