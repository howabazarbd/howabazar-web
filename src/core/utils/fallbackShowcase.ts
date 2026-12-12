import type { MallTab } from "@/core/domain/mall/Category";
import type { MallSection } from "@/core/domain/mall/HomeSection";

export const FALLBACK_TABS: MallTab[] = [
  { slug: "all", title: "All", iconUrl: null, emoji: "✨" },
  { slug: "woman", title: "Woman", iconUrl: "/images/mall/cat_woman.webp", emoji: "👗" },
  { slug: "man", title: "Man", iconUrl: "/images/mall/cat_man.webp", emoji: "👔" },
  { slug: "kids", title: "Kids", iconUrl: "/images/mall/cat_kids.webp", emoji: "🧸" },
  { slug: "shoes", title: "Shoes", iconUrl: "/images/mall/cat_shoes.webp", emoji: "👟" },
  { slug: "bags", title: "Bags", iconUrl: "/images/mall/cat_bags.webp", emoji: "👜" },
  { slug: "jewellery", title: "Jewellery", iconUrl: "/images/mall/cat_jewellery.png", emoji: "💍" },
  { slug: "beauty", title: "Beauty", iconUrl: "/images/mall/cat_beauty.webp", emoji: "💄" },
  { slug: "mobile", title: "Mobile", iconUrl: "/images/mall/cat_mobile.webp", emoji: "📱" },
  { slug: "electronics", title: "Electronics", iconUrl: "/images/mall/cat_electronics.webp", emoji: "🎧" },
  { slug: "home", title: "Home", iconUrl: "/images/mall/cat_home.webp", emoji: "🏠" },
  { slug: "sports", title: "Sports", iconUrl: "/images/mall/cat_sports.webp", emoji: "⚽" },
  { slug: "gifts", title: "Gifts", iconUrl: "/images/mall/cat_gifts.webp", emoji: "🎁" },
  { slug: "underwear", title: "Underwear", iconUrl: "/images/mall/cat_underwear.webp", emoji: "🩲" },
  { slug: "combo", title: "Combo", iconUrl: "/images/mall/cat_combo.webp", emoji: "⚡" },
  { slug: "others", title: "Others", iconUrl: "/images/mall/cat_others.webp", emoji: "📦" },
];

export const FALLBACK_CATEGORIES = [
  { id: "woman", categoryKey: "woman", name: "Woman", imageUrl: "/images/mall/cat_woman.webp", emoji: "👗", actionType: "open_category", actionValue: "woman" },
  { id: "man", categoryKey: "man", name: "Man", imageUrl: "/images/mall/cat_man.webp", emoji: "👔", actionType: "open_category", actionValue: "man" },
  { id: "kids", categoryKey: "kids", name: "Kids", imageUrl: "/images/mall/cat_kids.webp", emoji: "🧸", actionType: "open_category", actionValue: "kids" },
  { id: "shoes", categoryKey: "shoes", name: "Shoes", imageUrl: "/images/mall/cat_shoes.webp", emoji: "👟", actionType: "open_category", actionValue: "shoes" },
  { id: "bags", categoryKey: "bags", name: "Bags", imageUrl: "/images/mall/cat_bags.webp", emoji: "👜", actionType: "open_category", actionValue: "bags" },
  { id: "jewellery", categoryKey: "jewellery", name: "Jewellery", imageUrl: "/images/mall/cat_jewellery.png", emoji: "💍", actionType: "open_category", actionValue: "jewellery" },
  { id: "beauty", categoryKey: "beauty", name: "Beauty & Health", imageUrl: "/images/mall/cat_beauty.webp", emoji: "💄", actionType: "open_category", actionValue: "beauty" },
  { id: "mobile", categoryKey: "mobile", name: "Mobile & Accessories", imageUrl: "/images/mall/cat_mobile.webp", emoji: "📱", actionType: "open_category", actionValue: "mobile" },
  { id: "electronics", categoryKey: "electronics", name: "Electronics", imageUrl: "/images/mall/cat_electronics.webp", emoji: "🎧", actionType: "open_category", actionValue: "electronics" },
  { id: "home", categoryKey: "home", name: "Home & Living", imageUrl: "/images/mall/cat_home.webp", emoji: "🏠", actionType: "open_category", actionValue: "home" },
  { id: "sports", categoryKey: "sports", name: "Sports", imageUrl: "/images/mall/cat_sports.webp", emoji: "⚽", actionType: "open_category", actionValue: "sports" },
  { id: "gifts", categoryKey: "gifts", name: "Gifts", imageUrl: "/images/mall/cat_gifts.webp", emoji: "🎁", actionType: "open_category", actionValue: "gifts" },
  { id: "underwear", categoryKey: "underwear", name: "Underwear", imageUrl: "/images/mall/cat_underwear.webp", emoji: "🩲", actionType: "open_category", actionValue: "underwear" },
  { id: "combo", categoryKey: "combo", name: "Combo Package", imageUrl: "/images/mall/cat_combo.webp", emoji: "⚡", actionType: "open_category", actionValue: "combo" },
  { id: "others", categoryKey: "others", name: "Others", imageUrl: "/images/mall/cat_others.webp", emoji: "📦", actionType: "open_category", actionValue: "others" },
];

export function getFallbackSections(): MallSection[] {
  return [
    { id: "fallback_cats", type: "category_grid", title: null, columns: 5, endsAt: null, actionType: null, actionValue: null, banners: [], categories: FALLBACK_CATEGORIES, products: [] },
    { id: "fallback_grid", type: "product_grid", title: "Just For You", columns: 2, endsAt: null, actionType: null, actionValue: null, banners: [], categories: [], products: [] },
  ];
}