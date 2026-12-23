import type { ProductPort, ProductQueryFilter } from "@/core/ports/ProductPort";
import type { MallProduct, ProductDetail } from "@/core/domain/mall/Product";
import type { ProductReview } from "@/core/domain/mall/Review";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";
import { filterRetailVisible } from "@/core/utils/retailVisibility";
import { getSupabasePublicClient } from "../server";
import {
  mapProductDto,
  mapProductImageDto,
  mapProductVariantDto,
  mapReviewDto,
} from "../mappers/mallMappers";

const LIST_COLS =
  "id, title, image_url, price, old_price, rating, sold_count, review_count, wholesale_only, is_combo, combo_target, combo_items, free_delivery";
const DETAIL_COLS =
  "id, title, image_url, price, old_price, rating, sold_count, review_count, wholesale_only, size_chart_url, category_id, description, vendor_id, stock, is_combo, combo_target, combo_items, free_delivery";

export class SupabaseProductRepo implements ProductPort {
  async listProducts(filter: ProductQueryFilter): Promise<MallProduct[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];

    const page = Math.max(0, filter.page ?? 0);
    const limit = Math.min(48, Math.max(1, filter.limit ?? 24));
    const from = page * limit;
    const to = from + limit - 1;

    let q = sb.from("mall_products").select(LIST_COLS).eq("active", true).eq("wholesale_only", false);

    if (filter.categoryId) q = q.eq("category_id", filter.categoryId);
    if (filter.categoryIds && filter.categoryIds.length > 0) {
      q = q.in("category_id", filter.categoryIds);
    }
    if (filter.query) {
      const safe = sanitizeSearchQuery(filter.query, 60);
      if (safe) q = q.ilike("title", `%${safe}%`);
    }
    if (filter.minPrice != null) q = q.gte("price", filter.minPrice);
    if (filter.maxPrice != null) q = q.lte("price", filter.maxPrice);
    if (filter.isComboOnly != null) q = q.eq("is_combo", filter.isComboOnly);
    if (filter.comboTarget && filter.comboTarget !== "all") {
      q = q.eq("combo_target", filter.comboTarget);
    }

    switch (filter.sort) {
      case "newest":
        q = q.order("created_at", { ascending: false });
        break;
      case "price_low":
        q = q.order("price", { ascending: true });
        break;
      case "price_high":
        q = q.order("price", { ascending: false });
        break;
      default:
        q = q.order("sold_count", { ascending: false });
        break;
    }

    const { data, error } = await q.order("id", { ascending: true }).range(from, to);
    if (error || !data) return [];
    return filterRetailVisible(data.map(mapProductDto));
  }

  async getProductDetail(id: string): Promise<ProductDetail | null> {
    const sb = getSupabasePublicClient();
    if (!sb) return null;

    const [prodRes, imgRes, varRes] = await Promise.all([
      sb.from("mall_products").select(DETAIL_COLS).eq("id", id).eq("active", true).limit(1).maybeSingle(),
      sb.from("mall_product_images").select("id, url, sort_order").eq("product_id", id).order("sort_order", { ascending: true }),
      sb.from("mall_product_variants").select("id, product_id, size, color, sku, price, stock").eq("product_id", id).order("price", { ascending: true }),
    ]);

    if (prodRes.error || !prodRes.data) return null;

    return {
      product: mapProductDto(prodRes.data),
      images: (imgRes.data ?? []).map(mapProductImageDto),
      variants: (varRes.data ?? []).map(mapProductVariantDto),
    };
  }

  async getRelated(categoryId: string, excludeId: string): Promise<MallProduct[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];

    const { data } = await sb
      .from("mall_products")
      .select(LIST_COLS)
      .eq("active", true)
      .eq("wholesale_only", false)
      .eq("category_id", categoryId)
      .neq("id", excludeId)
      .order("sold_count", { ascending: false })
      .limit(12);

    return filterRetailVisible((data ?? []).map(mapProductDto));
  }

  async getReviews(productId: string, page = 0): Promise<ProductReview[]> {
    const sb = getSupabasePublicClient();
    if (!sb) return [];
    const from = page * 20;
    const { data } = await sb
      .from("mall_reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .range(from, from + 19);

    return (data ?? []).map(mapReviewDto);
  }

  async getActiveFlashSale(): Promise<{ id: string; title: string; endsAt: string; products: MallProduct[] } | null> {
    const sb = getSupabasePublicClient();
    if (!sb) return null;

    const nowIso = new Date().toISOString();
    const { data: sale } = await sb
      .from("mall_flash_sales")
      .select("id, title, ends_at")
      .eq("active", true)
      .gt("ends_at", nowIso)
      .order("ends_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!sale) return null;

    const { data: items } = await sb
      .from("mall_flash_sale_items")
      .select("product_id")
      .eq("flash_sale_id", sale.id).limit(48);

    const ids = (items ?? []).map((x) => String(x.product_id));
    if (ids.length === 0) return null;

    const { data: prods } = await sb
      .from("mall_products")
      .select(LIST_COLS)
      .eq("active", true)
      .eq("wholesale_only", false)
      .in("id", ids.slice(0, 48)).limit(48);

    return {
      id: String(sale.id),
      title: String(sale.title ?? "Flash Sale"),
      endsAt: String(sale.ends_at),
      products: filterRetailVisible((prods ?? []).map(mapProductDto)),
    };
  }
}