import type { VendorPort } from "@/core/ports/VendorPort";
import type { MallProduct } from "@/core/domain/mall/Product";
import type { ShopBanner, Vendor } from "@/core/domain/mall/Vendor";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";
import { getSupabasePublicClient } from "../server";
import { mapProductDto, mapShopBannerDto, mapVendorDto } from "../mappers/mallMappers";
import { filterRetailVisible } from "@/core/utils/retailVisibility";

export class SupabaseVendorRepo implements VendorPort {
  async getShops(params: {
    filter?: string;
    category?: string;
    upazila?: string;
    query?: string;
    limit?: number;
    offset?: number;
  }): Promise<Vendor[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];

    const { data, error } = await sb.rpc("get_mall_shops", {
      p_filter: params.filter ?? "all",
      p_category: params.category ?? null,
      p_upazila: params.upazila ?? null,
      p_query: params.query ? sanitizeSearchQuery(params.query, 60) : null,
      p_limit: params.limit ?? 24,
      p_offset: params.offset ?? 0,
    });

    if (error || !Array.isArray(data)) return [];
    return data.map(mapVendorDto);
  }

  async getVendor(id: string): Promise<Vendor | null> {
    const sb = getSupabasePublicClient();
    if (!sb) return null;

    const { data } = await sb
      .from("mall_vendors")
      .select(
        "id, store_name, description, logo_url, banner_url, status, rating, follower_count, product_count, review_count, upazila, union_name, district, primary_category, is_featured"
      )
      .eq("id", id)
      .limit(1)
      .maybeSingle();

    return data ? mapVendorDto(data) : null;
  }

  async getVendorProducts(vendorId: string, page = 0): Promise<MallProduct[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];
    const from = page * 24;
    const { data } = await sb
      .from("mall_products")
      .select("id, title, image_url, price, old_price, rating, sold_count, review_count, wholesale_only, is_combo, combo_target, combo_items")
      .eq("vendor_id", vendorId)
      .eq("active", true)
      .order("created_at", { ascending: false })
      .range(from, from + 23);

    return filterRetailVisible((data ?? []).map(mapProductDto));
  }

  async getShopBanners(placement = "shop_home"): Promise<ShopBanner[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];
    const { data } = await sb
      .from("mall_shop_banners")
      .select("*")
      .eq("placement", placement)
      .eq("active", true)
      .order("sort_order", { ascending: true }).limit(20);

    return (data ?? []).map(mapShopBannerDto);
  }
}