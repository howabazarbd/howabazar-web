export type AppLang = "en" | "bn";

export const DICTIONARY: Record<string, { en: string; bn: string }> = {
  howamall: { en: "HowaMall", bn: "হাওয়ামল" },
  howamarket: { en: "HowaMarket", bn: "হাওয়ামার্কেট" },
  deliverTo: { en: "Deliver to", bn: "ডেলিভারি এলাকা" },
  searchPlaceholder: { en: "Search products, combos & shops in Kushtia & BD...", bn: "কুষ্টিয়া ও সারাদেশে পণ্য, কম্বো বা দোকান খুঁজুন..." },
  allCategories: { en: "All Categories", bn: "সব ক্যাটাগরি" },
  hotDeals: { en: "Hot Deals", bn: "হট ডিলস" },
  dealOfTheDay: { en: "DEAL OF THE DAY", bn: "আজকের সেরা ডিল" },
  flashSale: { en: "Flash Sale", bn: "ফ্ল্যাশ সেল" },
  comboZone: { en: "Combo Zone", bn: "কম্বো জোন" },
  officialStores: { en: "Official Stores", bn: "অফিশিয়াল স্টোর" },
  trendingReels: { en: "Trending Reels", bn: "ট্রেন্ডিং রিলস" },
  sellOnHowa: { en: "Sell on HowaMall", bn: "দোকান খুলুন" },
  seeAll: { en: "See All", bn: "সব দেখুন" },
  shopDeals: { en: "Shop deals", bn: "ডিল দেখুন" },
  justForYou: { en: "Just For You", bn: "আপনার জন্য" },
  addToCart: { en: "Add to Cart", bn: "কার্টে যোগ করুন" },
  buyNow: { en: "Buy Now", bn: "এখনই কিনুন" },
  added: { en: "Added!", bn: "যোগ হয়েছে!" },
  bestSeller: { en: "Best Seller", bn: "বেস্ট সেলার" },
  express: { en: "express", bn: "দ্রুত ডেলিভারি" },
  cod: { en: "Cash on Delivery", bn: "ক্যাশ অন ডেলিভারি" },
  home: { en: "Home", bn: "হোম" },
  category: { en: "Category", bn: "ক্যাটাগরি" },
  shop: { en: "Shop", bn: "দোকান" },
  trending: { en: "Trending", bn: "ট্রেন্ডিং" },
  account: { en: "My Account", bn: "অ্যাকাউন্ট" },
  cart: { en: "Cart", bn: "কার্ট" },
  wishlist: { en: "Wishlist", bn: "পছন্দ" },
  orders: { en: "Orders", bn: "অর্ডার" },
  login: { en: "Sign in", bn: "লগইন" },
  checkout: { en: "Checkout", bn: "চেকআউট" },
  placeOrder: { en: "Place Order", bn: "অর্ডার কনফার্ম করুন" },
  dontMissOut: { en: "Don't Miss Out! Kushtia Express & Nationwide COD", bn: "মিস করবেন না! কুষ্টিয়ায় দ্রুত ডেলিভারি ও সারাদেশে ক্যাশ অন ডেলিভারি" },
  hugePriceDrop: { en: "HUGE PRICE DROP", bn: "বিশাল মূল্যছাড়" },
  all: { en: "All", bn: "সব" },
  man: { en: "Man", bn: "পুরুষ" },
  woman: { en: "Woman", bn: "মহিলা" },
  kids: { en: "Kids", bn: "শিশু" },
  shoes: { en: "Shoes", bn: "জুতা" },
  beauty: { en: "Beauty & Health", bn: "বিউটি ও হেলথ" },
  jewellery: { en: "Jewellery", bn: "জুয়েলারি" },
  mobile: { en: "Mobile & Accessories", bn: "মোবাইল ও এক্সেসরিজ" },
  electronics: { en: "Electronics", bn: "ইলেকট্রনিক্স" },
  homeLiving: { en: "Home & Living", bn: "হোম ও লিভিং" },
  bags: { en: "Bags", bn: "ব্যাগ" },
  sports: { en: "Sports", bn: "খেলাধুলা" },
  gifts: { en: "Gifts", bn: "উপহার" },
  combo: { en: "Combo Package", bn: "কম্বো প্যাকেজ" },
};

export function translateKey(key: string, lang: AppLang): string {
  return DICTIONARY[key]?.[lang] ?? key;
}

const SLUG_LABELS: Record<string, { en: string; bn: string }> = {
  all: { en: "All", bn: "সব" },
  man: { en: "Man", bn: "পুরুষ" },
  woman: { en: "Woman", bn: "মহিলা" },
  kids: { en: "Kids", bn: "শিশু" },
  shoes: { en: "Shoes", bn: "জুতা" },
  beauty: { en: "Beauty & Health", bn: "বিউটি ও হেলথ" },
  jewellery: { en: "Jewellery", bn: "জুয়েলারি" },
  mobile: { en: "Mobile & Accessories", bn: "মোবাইল ও এক্সেসরিজ" },
  underwear: { en: "Underwear & Etc", bn: "আন্ডারওয়্যার ও অন্যান্য" },
  electronics: { en: "Electronics", bn: "ইলেকট্রনিক্স" },
  home: { en: "Home & Living", bn: "হোম ও লিভিং" },
  bags: { en: "Bags", bn: "ব্যাগ" },
  sports: { en: "Sports", bn: "খেলাধুলা" },
  gifts: { en: "Gifts", bn: "উপহার" },
  others: { en: "Others", bn: "অন্যান্য" },
  combo: { en: "Combo Package", bn: "কম্বো প্যাকেজ" },
};

export function localizeSlugOrLabel(raw: string, slug: string | null | undefined, lang: AppLang): string {
  if (slug) {
    const entry = SLUG_LABELS[slug.toLowerCase()];
    if (entry) return entry[lang];
  }
  const lower = raw.trim().toLowerCase();
  return SLUG_LABELS[lower]?.[lang] ?? raw;
}