import { getSupabasePublicClient } from "../server";

export interface MarketCategory {
  id: number;
  nameEn: string;
  nameBn: string;
  iconUrl: string | null;
}

export interface MarketAd {
  id: number;
  title: string;
  price: number;
  location: string;
  images: string[];
  subCategory: string | null;
  isBoosted: boolean;
}

export class SupabaseMarketRepo {
  async getCategories(): Promise<MarketCategory[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];
    const { data } = await sb.from("categories").select("id, name_en, name_bn, icon_url").order("id", { ascending: true });
    return (data ?? []).map((r) => ({
      id: Number(r.id),
      nameEn: String(r.name_en ?? ""),
      nameBn: String(r.name_bn ?? r.name_en ?? ""),
      iconUrl: (r.icon_url as string | null) ?? null,
    }));
  }

  async getRecentAds(limit = 24): Promise<MarketAd[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];
    const { data } = await sb
      .from("ads")
      .select("id, title, price, location, images, sub_category, is_boosted")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data ?? []).map((r) => ({
      id: Number(r.id),
      title: String(r.title ?? ""),
      price: Number(r.price ?? 0),
      location: String(r.location ?? ""),
      images: Array.isArray(r.images) ? r.images.map(String) : [],
      subCategory: (r.sub_category as string | null) ?? null,
      isBoosted: Boolean(r.is_boosted),
    }));
  }
}