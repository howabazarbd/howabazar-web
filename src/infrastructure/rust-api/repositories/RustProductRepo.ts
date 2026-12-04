import type { ProductPort, ProductQueryFilter } from "@/core/ports/ProductPort";
import type { MallProduct, ProductDetail } from "@/core/domain/mall/Product";
import type { ProductReview } from "@/core/domain/mall/Review";
import { rustFetch } from "../httpClient";

export class RustProductRepo implements ProductPort {
  listProducts(filter: ProductQueryFilter): Promise<MallProduct[]> {
    const p = new URLSearchParams();
    if (filter.categoryId) p.set("categoryId", filter.categoryId);
    if (filter.categoryIds?.length) p.set("categoryIds", filter.categoryIds.join(","));
    if (filter.query) p.set("query", filter.query);
    if (filter.minPrice !== undefined) p.set("minPrice", String(filter.minPrice));
    if (filter.maxPrice !== undefined) p.set("maxPrice", String(filter.maxPrice));
    if (filter.isComboOnly) p.set("isComboOnly", "true");
    if (filter.comboTarget) p.set("comboTarget", filter.comboTarget);
    if (filter.sort) p.set("sort", filter.sort);
    if (filter.page !== undefined) p.set("page", String(filter.page));
    if (filter.limit !== undefined) p.set("limit", String(filter.limit));
    const qs = p.toString();
    return rustFetch<MallProduct[]>(`/v1/mall/products${qs ? `?${qs}` : ""}`);
  }

  getProductDetail(id: string): Promise<ProductDetail | null> {
    return rustFetch<ProductDetail | null>(`/v1/mall/products/${encodeURIComponent(id)}`);
  }

  getRelated(categoryId: string, excludeId: string): Promise<MallProduct[]> {
    const qs = new URLSearchParams({ categoryId, excludeId }).toString();
    return rustFetch<MallProduct[]>(`/v1/mall/products/${encodeURIComponent(excludeId)}/related?${qs}`);
  }

  getReviews(productId: string, page = 0): Promise<ProductReview[]> {
    return rustFetch<ProductReview[]>(`/v1/mall/products/${encodeURIComponent(productId)}/reviews?page=${page}`);
  }

  getActiveFlashSale(): Promise<{ id: string; title: string; endsAt: string; products: MallProduct[] } | null> {
    return rustFetch<{ id: string; title: string; endsAt: string; products: MallProduct[] } | null>("/v1/mall/flash-sale");
  }
}