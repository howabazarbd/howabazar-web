import type { MallProduct, ProductImage, ProductVariant } from "@/core/domain/mall/Product";
import type { MallCategoryNode, MallTab } from "@/core/domain/mall/Category";
import type { Vendor, ShopBanner } from "@/core/domain/mall/Vendor";
import type { ProductReview } from "@/core/domain/mall/Review";
import { calcDiscountPercent } from "@/core/utils/discountCalculator";

type Row = Record<string, unknown>;

export function mapProductDto(r: Row): MallProduct {
  const price = Number(r.price ?? 0);
  const oldPriceRaw = r.old_price != null ? Number(r.old_price) : null;
  const oldPrice = oldPriceRaw && oldPriceRaw > price ? oldPriceRaw : null;
  return {
    id: String(r.id ?? ""),
    title: String(r.title ?? ""),
    imageUrl: (r.image_url as string | null) ?? null,
    price,
    oldPrice,
    discountPercent: calcDiscountPercent(oldPrice, price),
    rating: r.rating != null ? Number(r.rating) : null,
    soldCount: r.sold_count != null ? Number(r.sold_count) : null,
    reviewCount: r.review_count != null ? Number(r.review_count) : null,
    isCombo: Boolean(r.is_combo),
    comboTarget: (r.combo_target as string | null) ?? null,
    comboItems: Array.isArray(r.combo_items) ? r.combo_items.map(String) : [],
    wholesaleOnly: Boolean(r.wholesale_only),
    freeDelivery: Boolean(r.free_delivery),
    categoryId: (r.category_id as string | null) ?? null,
    vendorId: (r.vendor_id as string | null) ?? null,
    description: (r.description as string | null) ?? null,
    stock: r.stock != null ? Number(r.stock) : undefined,
    sizeChartUrl: (r.size_chart_url as string | null) ?? null,
  };
}

export function mapProductImageDto(r: Row): ProductImage {
  return {
    id: String(r.id ?? ""),
    url: String(r.url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  };
}

export function mapProductVariantDto(r: Row): ProductVariant {
  return {
    id: String(r.id ?? ""),
    productId: String(r.product_id ?? ""),
    size: (r.size as string | null) ?? null,
    color: (r.color as string | null) ?? null,
    sku: (r.sku as string | null) ?? null,
    price: Number(r.price ?? 0),
    stock: Number(r.stock ?? 0),
  };
}

export function mapCategoryNodeDto(r: Row): MallCategoryNode {
  return {
    slug: String(r.slug ?? ""),
    parentSlug: (r.parent_slug as string | null) ?? null,
    nameEn: String(r.name_en ?? ""),
    nameBn: (r.name_bn as string | null) ?? null,
    imageUrl: (r.image_url as string | null) ?? null,
    emoji: (r.emoji as string | null) ?? null,
    sortOrder: Number(r.sort_order ?? 0),
  };
}

export function mapTabDto(r: Row): MallTab {
  return {
    slug: String(r.slug ?? ""),
    title: String(r.title ?? ""),
    iconUrl: (r.icon_url as string | null) ?? null,
    emoji: (r.emoji as string | null) ?? null,
  };
}

export function mapVendorDto(r: Row): Vendor {
  return {
    id: String(r.id ?? ""),
    storeName: String(r.store_name ?? ""),
    logoUrl: (r.logo_url as string | null) ?? null,
    bannerUrl: (r.banner_url as string | null) ?? null,
    description: (r.description as string | null) ?? null,
    rating: Number(r.rating ?? 0),
    followerCount: Number(r.follower_count ?? 0),
    productCount: Number(r.product_count ?? 0),
    reviewCount: Number(r.review_count ?? 0),
    upazila: (r.upazila as string | null) ?? null,
    unionName: (r.union_name as string | null) ?? null,
    district: (r.district as string | null) ?? null,
    primaryCategory: String(r.primary_category ?? "all"),
    isFeatured: Boolean(r.is_featured),
    status: String(r.status ?? "approved"),
  };
}

export function mapShopBannerDto(r: Row): ShopBanner {
  return {
    id: String(r.id ?? ""),
    placement: String(r.placement ?? "shop_home"),
    imageUrl: (r.image_url as string | null) ?? null,
    title: (r.title as string | null) ?? null,
    subtitle: (r.subtitle as string | null) ?? null,
    badge: (r.badge as string | null) ?? null,
    ctaText: (r.cta_text as string | null) ?? null,
    actionType: (r.action_type as string | null) ?? null,
    actionValue: (r.action_value as string | null) ?? null,
  };
}

export function mapReviewDto(r: Row): ProductReview {
  return {
    id: String(r.id ?? ""),
    productId: String(r.product_id ?? ""),
    userName: String(r.user_name ?? "Customer"),
    userAvatarUrl: (r.user_avatar_url as string | null) ?? null,
    rating: Number(r.rating ?? 5),
    comment: String(r.comment ?? ""),
    imageUrls: Array.isArray(r.image_urls) ? r.image_urls.map(String) : [],
    fitFeedback: (r.fit_feedback as ProductReview["fitFeedback"]) ?? null,
    helpfulCount: Number(r.helpful_count ?? 0),
    isVerifiedPurchase: Boolean(r.is_verified_purchase),
    createdAt: (r.created_at as string | null) ?? null,
  };
}