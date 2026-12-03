import type { MallProduct, ProductDetail } from "../domain/mall/Product";
import type { ProductReview } from "../domain/mall/Review";

export interface ProductQueryFilter {
  categoryId?: string;
  categoryIds?: string[];
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  isComboOnly?: boolean;
  comboTarget?: string;
  sort?: "newest" | "popular" | "price_low" | "price_high";
  page?: number;
  limit?: number;
}

export interface ProductPort {
  listProducts(filter: ProductQueryFilter): Promise<MallProduct[]>;
  getProductDetail(id: string): Promise<ProductDetail | null>;
  getRelated(categoryId: string, excludeId: string): Promise<MallProduct[]>;
  getReviews(productId: string, page?: number): Promise<ProductReview[]>;
  getActiveFlashSale(): Promise<{ id: string; title: string; endsAt: string; products: MallProduct[] } | null>;
}