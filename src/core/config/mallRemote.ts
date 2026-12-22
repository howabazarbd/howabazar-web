import { getSupabasePublicClient } from "@/infrastructure/supabase/server";
import type { HomeCoupon, HomeWholesaleItem } from "@/components/mall/home/AppMallSections";

export interface PromoBannerItem {
  id: number;
  image_url: string;
  title: string | null;
  countdown_to_ms: number | null;
  countdown_label: string | null;
  link_type: string | null;
  link_value: string | null;
  server_now_ms: number | null;
}

export interface HeroBannerSlide {
  id: string;
  imageUrl: string;
  title: string | null;
  actionType: string | null;
  actionValue: string | null;
}

export interface RootCategoryItem {
  slug: string;
  nameEn: string;
  nameBn: string | null;
  imageUrl: string | null;
  emoji: string | null;
}

export interface MegaSaleConfig {
  heroTitle: string;
  heroBadge: string;
  heroSubtitle: string;
  heroDiscount: string;
  heroImageUrl: string | null;
  partnerOffer: string;
  partnerSub: string;
  festivalTitle: string;
  festivalSub: string;
}

export interface MallRemoteBundle {
  freeDeliveryThreshold: number;
  promoTickerText: string;
  promoBanners: PromoBannerItem[];
  coupons: HomeCoupon[];
  wholesale: HomeWholesaleItem[];
  megaSale: MegaSaleConfig;
  tabBanners: Record<string, string[]>;
  allHeroBanners: HeroBannerSlide[];
  categoryImages: Record<string, string>;
  rootCategories: RootCategoryItem[];
}

const DEFAULT_MEGA_SALE: MegaSaleConfig = {
  heroTitle: "EKANNO",
  heroBadge: "GRAND SALE",
  heroSubtitle: "GREAT DEALS • NATIONWIDE",
  heroDiscount: "SALE",
  heroImageUrl: null,
  partnerOffer: "EASY COD",
  partnerSub: "Cash on Delivery",
  festivalTitle: "Ekanno Festival Deals",
  festivalSub: "BEST VALUE PICKS",
};

export async function getMallRemoteBundle(): Promise<MallRemoteBundle> {
  const sb = getSupabasePublicClient();
  if (!sb) {
    return {
      freeDeliveryThreshold: 0,
      promoTickerText: "",
      promoBanners: [],
      coupons: [],
      wholesale: [],
      megaSale: DEFAULT_MEGA_SALE,
      tabBanners: {},
      allHeroBanners: [],
      categoryImages: {},
      rootCategories: [],
    };
  }

  try {
    const [appRes, mallRes, promoRes, couponRes, wsRes, secRes, banRes, catRes] = await Promise.all([
      sb.from("app_settings").select("key, value"),
      sb.from("mall_settings").select("key, value"),
      sb.rpc("active_promo_banners"),
      sb
        .from("mall_coupons")
        .select("code, type, value, min_order")
        .eq("active", true)
        .order("value", { ascending: false })
        .limit(12),
      sb
        .from("mall_products")
        .select("id, title, image_url, wholesale_price, price, wholesale_min_qty, wholesale_unit, sold_count")
        .eq("active", true)
        .eq("wholesale_status", "approved")
        .order("sold_count", { ascending: false })
        .limit(12),
      sb.from("mall_home_sections").select("id, tab_slug, type").eq("active", true),
      sb
        .from("mall_home_banners")
        .select("id, section_id, image_url, title, action_type, action_value, sort_order")
        .eq("active", true)
        .order("sort_order", { ascending: true })
        .limit(200),
      sb
        .from("mall_categories")
        .select("slug, parent_slug, name_en, name_bn, image_url, emoji, sort_order")
        .eq("active", true)
        .order("sort_order", { ascending: true })
        .limit(500),
    ]);

    const appMap: Record<string, string> = {};
    for (const r of (appRes.data ?? []) as Array<{ key: string; value: string }>) {
      appMap[r.key] = r.value ?? "";
    }

    const mallMap: Record<string, string> = {};
    for (const r of (mallRes.data ?? []) as Array<{ key: string; value: string }>) {
      mallMap[r.key] = r.value ?? "";
    }

    const rawThreshold = mallMap.free_delivery_threshold ?? appMap.free_delivery_threshold ?? "0";
    const rawEnabled = mallMap.free_delivery_enabled ?? appMap.free_delivery_enabled;
    const parsedThreshold = Math.max(0, Number(rawThreshold) || 0);
    const freeDeliveryThreshold = rawEnabled === "false" ? 0 : parsedThreshold;

    const wholesale: HomeWholesaleItem[] = Array.isArray(wsRes.data)
      ? (wsRes.data as Array<Record<string, unknown>>)
          .filter((w) => Number(w.wholesale_price ?? 0) > 0)
          .map((w) => ({
            id: String(w.id),
            title: String(w.title ?? ""),
            image_url: (w.image_url as string | null) ?? null,
            wholesale_price: Number(w.wholesale_price ?? 0),
            retail_price: Number(w.price ?? 0),
            wholesale_min_qty: Number(w.wholesale_min_qty ?? 5),
            wholesale_unit: String(w.wholesale_unit ?? "pcs"),
            sold_count: Number(w.sold_count ?? 0),
          }))
      : [];

    const secMap = new Map<string, { tabSlug: string; type: string }>();
    for (const s of (secRes.data ?? []) as Array<{ id: string; tab_slug: string; type: string }>) {
      secMap.set(String(s.id), { tabSlug: String(s.tab_slug ?? "all"), type: String(s.type ?? "") });
    }

    const tabBanners: Record<string, string[]> = {};
    const allHeroBanners: HeroBannerSlide[] = [];
    for (const b of (banRes.data ?? []) as Array<Record<string, unknown>>) {
      const sec = secMap.get(String(b.section_id ?? ""));
      const img = typeof b.image_url === "string" ? b.image_url.trim() : "";
      if (!sec || !img || sec.type !== "banner_carousel") continue;
      if (img.startsWith("http")) {
        if (!tabBanners[sec.tabSlug]) tabBanners[sec.tabSlug] = [];
        tabBanners[sec.tabSlug]?.push(img);
        if (sec.tabSlug === "all") {
          allHeroBanners.push({
            id: String(b.id),
            imageUrl: img,
            title: (b.title as string | null) ?? null,
            actionType: (b.action_type as string | null) ?? null,
            actionValue: (b.action_value as string | null) ?? null,
          });
        }
      }
    }

    const categoryImages: Record<string, string> = {};
    const rootCategories: RootCategoryItem[] = [];
    for (const c of (catRes.data ?? []) as Array<Record<string, unknown>>) {
      const slug = String(c.slug ?? "");
      const img = typeof c.image_url === "string" ? c.image_url.trim() : "";
      if (slug && img) {
        categoryImages[slug] = img;
      }
      if (!c.parent_slug && slug && slug !== "all") {
        rootCategories.push({
          slug,
          nameEn: String(c.name_en ?? slug),
          nameBn: (c.name_bn as string | null) ?? null,
          imageUrl: img || null,
          emoji: (c.emoji as string | null) ?? null,
        });
      }
    }

    return {
      freeDeliveryThreshold,
      promoTickerText: mallMap.promo_ticker_text || appMap.promo_ticker_text || "",
      promoBanners: Array.isArray(promoRes.data) ? (promoRes.data as PromoBannerItem[]) : [],
      coupons: Array.isArray(couponRes.data) ? (couponRes.data as HomeCoupon[]) : [],
      wholesale,
      tabBanners,
      allHeroBanners,
      categoryImages,
      rootCategories,
      megaSale: {
        heroTitle: appMap.mega_sale_hero_title?.trim() || DEFAULT_MEGA_SALE.heroTitle,
        heroBadge: appMap.mega_sale_hero_badge?.trim() || DEFAULT_MEGA_SALE.heroBadge,
        heroSubtitle: appMap.mega_sale_hero_subtitle?.trim() || DEFAULT_MEGA_SALE.heroSubtitle,
        heroDiscount: appMap.mega_sale_hero_discount?.trim() || DEFAULT_MEGA_SALE.heroDiscount,
        heroImageUrl: appMap.mega_sale_hero_image_url?.startsWith("http")
          ? appMap.mega_sale_hero_image_url
          : null,
        partnerOffer: appMap.mega_sale_partner_offer?.trim() || DEFAULT_MEGA_SALE.partnerOffer,
        partnerSub: appMap.mega_sale_partner_sub?.trim() || DEFAULT_MEGA_SALE.partnerSub,
        festivalTitle: appMap.mega_sale_festival_title?.trim() || DEFAULT_MEGA_SALE.festivalTitle,
        festivalSub: appMap.mega_sale_festival_sub?.trim() || DEFAULT_MEGA_SALE.festivalSub,
      },
    };
  } catch {
    return {
      freeDeliveryThreshold: 0,
      promoTickerText: "",
      promoBanners: [],
      coupons: [],
      wholesale: [],
      megaSale: DEFAULT_MEGA_SALE,
      tabBanners: {},
      allHeroBanners: [],
      categoryImages: {},
      rootCategories: [],
    };
  }
}