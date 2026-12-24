"use client";

import Link from "next/link";
import { memo, useMemo, useRef, useState } from "react";
import { Star, Check, ChevronLeft, ChevronRight } from "lucide-react";
import type { MallProduct } from "@/core/domain/mall/Product";
import type { MallCategoryNode } from "@/core/domain/mall/Category";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { ProductCardMobile } from "@/components/mall/home/ProductCardMobile";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { useCartStore } from "@/state/useCartStore";
import { useTranslation } from "@/core/i18n/useTranslation";

interface Props {
  products: MallProduct[];
  resultLabel: string;
  subcategories?: MallCategoryNode[];
  currentSlug?: string;
  parentSlug?: string | null;
  initialSort?: string;
}

const POPULAR_IDEAS = [
  { slug: "woman", en: "Women's Kurti & Saree", bn: "মেয়েদের কুর্তি ও শাড়ি" },
  { slug: "man", en: "Men's Panjabi & Shirts", bn: "ছেলেদের পাঞ্জাবি ও শার্ট" },
  { slug: "combo", en: "Super Combo Packages", bn: "সুপার কম্বো প্যাকেজ" },
  { slug: "electronics", en: "Smartwatches & Audio", bn: "স্মার্টওয়াচ ও অডিও" },
  { slug: "beauty", en: "Skincare & Serums", bn: "স্কিনকেয়ার ও সিরাম" },
  { slug: "shoes", en: "Sneakers & Footwear", bn: "স্নিকার্স ও জুতা" },
];

const TARGET_FILTERS = [
  { key: "woman", en: "Women", bn: "নারী" },
  { key: "man", en: "Men", bn: "পুরুষ" },
  { key: "kids", en: "Kids & Baby", bn: "কিডস ও বেবি" },
  { key: "electronics", en: "Electronics & Tech", bn: "ইলেকট্রনিক্স" },
  { key: "beauty", en: "Beauty & Care", bn: "বিউটি ও কেয়ার" },
  { key: "home", en: "Home & Kitchen", bn: "হোম ও কিচেন" },
];

const PRICE_RANGES = [
  { key: "all", en: "Any Price", bn: "যেকোনো দাম" },
  { key: "under_1000", en: "Under ৳1,000", bn: "৳১,০০০ এর নিচে" },
  { key: "1000_2500", en: "৳1,000 to ৳2,500", bn: "৳১,০০০ থেকে ৳২,৫০০" },
  { key: "above_2500", en: "৳2,500 & Above", bn: "৳২,৫০০ বা তার বেশি" },
];

export const AmazonResultsView = memo(function AmazonResultsView({
  products,
  resultLabel,
  subcategories = [],
  currentSlug,
  parentSlug,
  initialSort = "featured",
}: Props) {
  const { lang, pick, t } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);

  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [expressOnly, setExpressOnly] = useState(false);
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [discountFilter, setDiscountFilter] = useState<"all" | "combo" | "30plus">("all");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [addedId, setAddedId] = useState<string | null>(null);
  const subStripRef = useRef<HTMLDivElement>(null);

  const toggleTarget = (key: string) => {
    setSelectedTargets((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const resetFilters = () => {
    setExpressOnly(false);
    setSelectedTargets([]);
    setMinRating(0);
    setDiscountFilter("all");
    setPriceRange("all");
  };

  const hasActiveFilters =
    expressOnly ||
    selectedTargets.length > 0 ||
    minRating > 0 ||
    discountFilter !== "all" ||
    priceRange !== "all";

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (minRating > 0 && ((p.reviewCount ?? 0) === 0 || p.rating == null || p.rating < minRating)) return false;
      if (discountFilter === "combo" && !p.isCombo) return false;
      if (discountFilter === "30plus" && (p.discountPercent ?? 0) < 30) return false;
      if (priceRange === "under_1000" && p.price >= 1000) return false;
      if (priceRange === "1000_2500" && (p.price < 1000 || p.price > 2500)) return false;
      if (priceRange === "above_2500" && p.price < 2500) return false;

      if (selectedTargets.length > 0) {
        const hay = `${p.title} ${p.categoryId ?? ""} ${p.comboTarget ?? ""}`.toLowerCase();
        const matchesAny = selectedTargets.some((tKey) => {
          if (tKey === "woman") return hay.includes("woman") || hay.includes("kurti") || hay.includes("saree") || hay.includes("ladies") || hay.includes("handbag") || hay.includes("three-piece");
          if (tKey === "man") return hay.includes("man") || hay.includes("shirt") || hay.includes("panjabi") || hay.includes("thobe") || hay.includes("polo") || hay.includes("sneaker");
          if (tKey === "kids") return hay.includes("kid") || hay.includes("toy") || hay.includes("baby") || hay.includes("family");
          if (tKey === "electronics") return hay.includes("watch") || hay.includes("headphone") || hay.includes("earbud") || hay.includes("phone") || hay.includes("speaker") || hay.includes("laptop");
          if (tKey === "beauty") return hay.includes("serum") || hay.includes("skin") || hay.includes("beauty") || hay.includes("makeup") || hay.includes("perfume");
          if (tKey === "home") return hay.includes("home") || hay.includes("kitchen") || hay.includes("decor") || hay.includes("bedding");
          return true;
        });
        if (!matchesAny) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === "price_low") return sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price_high") return sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") return sorted.sort((a, b) => ((b.reviewCount ?? 0) > 0 ? b.rating ?? 0 : 0) - ((a.reviewCount ?? 0) > 0 ? a.rating ?? 0 : 0));
    if (sortBy === "discount") return sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    return sorted;
  }, [products, minRating, discountFilter, priceRange, selectedTargets, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, p: MallProduct) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: p.id,
      variantId: null,
      title: p.title,
      imageUrl: p.imageUrl,
      variantLabel: null,
      unitPrice: p.price,
      quantity: 1,
      maxQuantity: 10,
      vendorId: p.vendorId ?? null,
    });
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1300);
  };

  return (
    <>
      {/* ───── DESKTOP VIEW (Subcategory Strip at Top -> Results/Sort Bar Below -> Sidebar + 5-Col Grid) ───── */}
      <div className="hidden lg:block bg-white min-h-screen w-full">
        {/* 1. Visual Subcategory Image Cards Strip (Top Position Right Below Navbar) */}
        {subcategories.length > 0 && (
          <div className="relative border-b border-gray-200 bg-[#FAFAFA] px-5 py-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-gray-700">
                {pick("Shop by Category", "ক্যাটাগরি বেছে নিন")}
              </span>
              {parentSlug && (
                <Link
                  href={`/category/${parentSlug}`}
                  className="text-xs font-bold text-[#007185] hover:underline"
                >
                  ‹ {pick(`All ${parentSlug.replace(/_/g, " ")}`, "সবগুলো দেখুন")}
                </Link>
              )}
            </div>

            <div className="relative flex items-center">
              <button
                type="button"
                onClick={() => subStripRef.current?.scrollBy({ left: -420, behavior: "smooth" })}
                aria-label="Scroll subcategories left"
                className="mr-2 flex h-9 w-8 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div
                ref={subStripRef}
                className="flex flex-1 gap-3 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
              >
                {subcategories.map((sub) => {
                  const subName = lang === "bn" && sub.nameBn ? sub.nameBn : sub.nameEn;
                  const active = currentSlug === sub.slug;
                  return (
                    <Link
                      key={sub.slug}
                      href={`/category/${sub.slug}`}
                      className={`group flex w-[96px] shrink-0 flex-col items-center rounded-xl border p-1.5 text-center transition ${
                        active
                          ? "border-[#00453E] bg-emerald-50/70 ring-1 ring-[#00453E]"
                          : "border-gray-200 bg-white hover:border-[#007185] hover:shadow-sm"
                      }`}
                    >
                      <div className="relative h-[68px] w-[68px] overflow-hidden rounded-lg bg-gray-100">
                        <LazyWebPImage
                          src={sub.imageUrl}
                          fallbackKey={`cat_${sub.slug}`}
                          alt={subName}
                          fill
                          sizes="80px"
                          fallbackEmoji={sub.emoji ?? "✨"}
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <span
                        className={`mt-1.5 line-clamp-1 w-full text-[11px] leading-tight ${
                          active
                            ? "font-extrabold text-[#00453E]"
                            : "font-semibold text-gray-800 group-hover:text-[#C7511F]"
                        }`}
                      >
                        {subName}
                      </span>
                    </Link>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => subStripRef.current?.scrollBy({ left: 420, behavior: "smooth" })}
                aria-label="Scroll subcategories right"
                className="ml-2 flex h-9 w-8 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* 2. Results Summary + Sort Bar (Directly Below Subcategory Strip) */}
        <div className="flex w-full items-center justify-between border-b border-gray-200 bg-white px-5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="text-[13px] text-gray-800">
            {filtered.length > 0 ? `1-${filtered.length}` : "0"} {pick("of", "এর মধ্যে")}{" "}
            {filtered.length} {pick("results for", "টি ফলাফল")}{" "}
            <span className="font-bold text-[#C45500]">&ldquo;{resultLabel}&rdquo;</span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="amazon-results-sort" className="text-xs text-gray-600">
              {pick("Sort by:", "সাজান:")}
            </label>
            <select
              id="amazon-results-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-gray-300 bg-[#F0F2F2] px-3 py-1 text-xs font-medium text-gray-900 shadow-sm outline-none hover:bg-gray-200 cursor-pointer"
            >
              <option value="featured">{pick("Featured", "জনপ্রিয়")}</option>
              <option value="price_low">{pick("Price: Low to High", "কম দাম থেকে বেশি")}</option>
              <option value="price_high">{pick("Price: High to Low", "বেশি দাম থেকে কম")}</option>
              <option value="rating">{pick("Avg. Customer Review", "সেরা রেটিং")}</option>
              <option value="discount">{pick("Biggest Discount", "সর্বোচ্চ ছাড়")}</option>
            </select>
          </div>
        </div>

        {/* 3. Full-Width 2-Column Body */}
        <div className="flex w-full gap-6 px-5 py-4 items-start">
          {/* LEFT FILTER SIDEBAR */}
          <aside className="w-[225px] shrink-0 space-y-5 text-[13px] sticky top-20">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
              >
                ‹ {pick("Clear all filters", "সব ফিল্টার মুছুন")}
              </button>
            )}

            <div>
              <h3 className="font-bold text-gray-900 mb-1.5">
                {subcategories.length > 0
                  ? pick("Subcategories", "সাব-ক্যাটাগরি")
                  : pick("Popular Shopping Ideas", "জনপ্রিয় কালেকশন")}
              </h3>
              <ul className="space-y-1">
                {subcategories.length > 0
                  ? subcategories.slice(0, 12).map((sub) => (
                      <li key={sub.slug}>
                        <Link
                          href={`/category/${sub.slug}`}
                          className={`block py-0.5 hover:text-[#C7511F] ${
                            currentSlug === sub.slug
                              ? "font-bold text-[#C45500]"
                              : "text-gray-800"
                          }`}
                        >
                          {lang === "bn" && sub.nameBn ? sub.nameBn : sub.nameEn}
                        </Link>
                      </li>
                    ))
                  : POPULAR_IDEAS.map((idea) => (
                      <li key={idea.slug}>
                        <Link
                          href={`/category/${idea.slug}`}
                          className="block py-0.5 text-gray-800 hover:text-[#C7511F]"
                        >
                          {lang === "bn" ? idea.bn : idea.en}
                        </Link>
                      </li>
                    ))}
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-1.5">
                {pick("Delivery by Ekanno", "হোম ডেলিভারি সুবিধা")}
              </h3>
              <label className="flex items-center gap-2 cursor-pointer text-gray-800 hover:text-[#C7511F]">
                <input
                  type="checkbox"
                  checked={expressOnly}
                  onChange={(e) => setExpressOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-400 accent-[#007185]"
                />
                <span>{pick("Kushtia Express & COD", "কুষ্টিয়া এক্সপ্রেস ও COD")}</span>
              </label>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-1.5">
                {pick("Department", "ডিপার্টমেন্ট")}
              </h3>
              <div className="space-y-1.5">
                {TARGET_FILTERS.map((tf) => (
                  <label
                    key={tf.key}
                    className="flex items-center gap-2 cursor-pointer text-gray-800 hover:text-[#C7511F]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTargets.includes(tf.key)}
                      onChange={() => toggleTarget(tf.key)}
                      className="h-4 w-4 rounded border-gray-400 accent-[#007185]"
                    />
                    <span>{lang === "bn" ? tf.bn : tf.en}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-1.5">
                {pick("Customer Reviews", "ক্রেতাদের রিভিউ")}
              </h3>
              <div className="space-y-1">
                {[4, 3].map((stars) => (
                  <button
                    key={stars}
                    type="button"
                    onClick={() => setMinRating(minRating === stars ? 0 : stars)}
                    className={`flex items-center gap-1.5 text-xs py-0.5 hover:text-[#C7511F] ${
                      minRating === stars ? "font-bold text-[#C45500]" : "text-gray-800"
                    }`}
                  >
                    <span className="flex text-[#DE7921]">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i <= stars ? "fill-[#DE7921]" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </span>
                    <span>{pick("& Up", "ও বেশি")}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-1.5">
                {pick("Deals & Discounts", "ডিলস ও ডিসকাউন্ট")}
              </h3>
              <div className="space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => setDiscountFilter("all")}
                  className={`block py-0.5 hover:text-[#C7511F] ${
                    discountFilter === "all" ? "font-bold text-gray-950" : "text-gray-700"
                  }`}
                >
                  {pick("All Discounts", "সব ডিসকাউন্ট")}
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountFilter(discountFilter === "combo" ? "all" : "combo")}
                  className={`block py-0.5 hover:text-[#C7511F] ${
                    discountFilter === "combo" ? "font-bold text-[#C45500]" : "text-gray-700"
                  }`}
                >
                  {pick("Super Combo Deals", "সুপার কম্বো ডিলস")}
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountFilter(discountFilter === "30plus" ? "all" : "30plus")}
                  className={`block py-0.5 hover:text-[#C7511F] ${
                    discountFilter === "30plus" ? "font-bold text-[#C45500]" : "text-gray-700"
                  }`}
                >
                  {pick("30% Off or more", "৩০%+ ছাড়")}
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-1.5">
                {pick("Price", "মূল্য সীমা")}
              </h3>
              <div className="space-y-1 text-xs">
                {PRICE_RANGES.map((pr) => (
                  <button
                    key={pr.key}
                    type="button"
                    onClick={() => setPriceRange(pr.key)}
                    className={`block py-0.5 hover:text-[#C7511F] ${
                      priceRange === pr.key ? "font-bold text-[#C45500]" : "text-gray-700"
                    }`}
                  >
                    {lang === "bn" ? pr.bn : pr.en}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* RIGHT RESULTS AREA */}
          <div className="flex-1 min-w-0">
            <div className="mb-3">
              <h1 className="text-xl font-bold text-gray-900">
                {pick("Results", "ফলাফল")}
              </h1>
              <p className="text-xs text-gray-600">
                {pick(
                  "Check each product page for other buying options. Price and other details may vary based on product size and color.",
                  "সাইজ ও কালার অনুযায়ী বিস্তারিত দেখতে প্রতিটি প্রোডাক্ট পেজ ভিজিট করুন।"
                )}
              </p>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-10 text-center">
                <p className="text-sm font-semibold text-gray-800">
                  {pick(
                    "No products match the selected filters.",
                    pick("No products found matching the selected filters.", "\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09BF\u09A4 \u09AB\u09BF\u09B2\u09CD\u099F\u09BE\u09B0\u09C7 \u0995\u09CB\u09A8\u09CB \u09AA\u09A3\u09CD\u09AF \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964")
                  )}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 rounded-full bg-[#FFD814] hover:bg-[#F7CA00] px-5 py-2 text-xs font-bold text-gray-900"
                  >
                    {pick("Reset all filters", "সব ফিল্টার রিসেট করুন")}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-4 xl:grid-cols-5 gap-3.5">
                {filtered.map((p, idx) => {
                  const origPrice =
                    p.oldPrice ??
                    (p.discountPercent && p.discountPercent > 0
                      ? Math.round(p.price / (1 - p.discountPercent / 100))
                      : null);
                  const isAdded = addedId === p.id;

                  return (
                    <Link
                      key={p.id}
                      href={`/product/${p.id}`}
                      className="group flex flex-col rounded border border-gray-200 bg-white overflow-hidden hover:shadow-md transition"
                    >
                      <div className="relative aspect-[0.95] w-full bg-[#F7F8F8] overflow-hidden">
                        <LazyWebPImage
                          src={p.imageUrl}
                          alt={p.title}
                          fill
                          sizes="(max-width: 1440px) 22vw, 260px"
                          className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                        />
                        {idx === 0 && (
                          <span className="absolute left-2 top-2 rounded-sm bg-[#232F3E] px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                            {pick("Overall Pick", "সেরা পছন্দ")}
                          </span>
                        )}
                        {idx > 0 && p.isCombo && (
                          <span className="absolute left-2 top-2 rounded-sm bg-purple-700 px-2 py-0.5 text-[10px] font-bold text-white">
                            COMBO
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-3">
                        <h2 className="line-clamp-2 text-[14px] font-normal leading-snug text-gray-900 group-hover:text-[#C7511F] min-h-[40px]">
                          {p.title}
                        </h2>

                        {(p.reviewCount ?? 0) > 0 && p.rating != null && p.rating > 0 && (
                          <div className="mt-1.5 flex items-center gap-1 text-xs">
                            <span className="font-semibold text-gray-900">
                              {p.rating.toFixed(1)}
                            </span>
                            <div className="flex text-[#DE7921]">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="h-3.5 w-3.5 fill-[#DE7921]" />
                              ))}
                            </div>
                            <span className="text-[#007185]">
                              ({formatCompactCount(p.reviewCount ?? 0)})
                            </span>
                          </div>
                        )}

                        {(p.soldCount ?? 0) > 0 && (
                          <div className="mt-0.5 text-[11.5px] text-gray-600">
                            {formatCompactCount(p.soldCount ?? 0)}+{" "}
                            {pick("sold", "টি বিক্রি হয়েছে")}
                          </div>
                        )}

                        <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                          <span className="text-[21px] font-bold text-gray-900 leading-none">
                            {formatTaka(p.price)}
                          </span>
                          {origPrice && origPrice > p.price && (
                            <span className="text-xs text-gray-500">
                              Typical: <span className="line-through">{formatTaka(origPrice)}</span>
                            </span>
                          )}
                        </div>

                        <div className="mt-1.5 text-[11.5px] text-gray-700 leading-snug">
                          {pick(
                            "Express delivery in Kushtia & COD nationwide (delivery charge at checkout)",
                            "কুষ্টিয়ায় দ্রুত ডেলিভারি ও সারা দেশে COD সুবিধা"
                          )}
                        </div>

                        <div className="mt-auto pt-3">
                          <button
                            type="button"
                            onClick={(e) => handleQuickAdd(e, p)}
                            className={`inline-flex items-center justify-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                              isAdded
                                ? "bg-emerald-600 text-white"
                                : "bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900 border border-[#FCD200]"
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>{t("added")}</span>
                              </>
                            ) : (
                              <span>{t("addToCart")}</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ───── MOBILE VIEW (Unchanged 2-Col Mobile Grid) ───── */}
      <div className="lg:hidden px-2.5 py-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 border">
            {pick("No products found", "কোনো পণ্য পাওয়া যায়নি")}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {filtered.map((p) => (
              <ProductCardMobile key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </>
  );
});