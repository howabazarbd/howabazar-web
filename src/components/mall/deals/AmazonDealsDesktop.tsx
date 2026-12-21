"use client";

import Link from "next/link";
import { memo, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { MallProduct } from "@/core/domain/mall/Product";
import type { MegaSaleConfig } from "@/core/config/mallRemote";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { ProductCardMobile } from "@/components/mall/home/ProductCardMobile";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";

const DEAL_CAROUSEL_TABS = [
  { key: "all", labelEn: "Top Deals", labelBn: "টপ ডিলস", image: "/images/mall/flash_deals.webp" },
  { key: "combo", labelEn: "Super Combos", labelBn: "সুপার কম্বো", image: "/images/mall/cat_combo.webp" },
  { key: "woman", labelEn: "For Her", labelBn: "মেয়েদের ডিল", image: "/images/mall/cat_w_kurti.webp" },
  { key: "man", labelEn: "For Him", labelBn: "ছেলেদের ডিল", image: "/images/mall/cat_man_panjabi.webp" },
  { key: "electronics", labelEn: "Electronics", labelBn: "ইলেকট্রনিক্স", image: "/images/mall/cat_e_smartwatch.webp" },
  { key: "home", labelEn: "Home & Decor", labelBn: "হোম ও ডেকর", image: "/images/mall/cat_h_kitchen.webp" },
  { key: "beauty", labelEn: "Beauty Glow", labelBn: "বিউটি গ্লো", image: "/images/mall/cat_b_serum.webp" },
  { key: "top_rated", labelEn: "4+ Stars", labelBn: "৪+ স্টার", image: "/images/mall/cat_s_sneakers.webp" },
];

const RECIPIENT_PILLS = [
  { key: "woman", labelEn: "For her", labelBn: "মেয়েদের জন্য" },
  { key: "man", labelEn: "For him", labelBn: "ছেলেদের জন্য" },
  { key: "combo", labelEn: "Combo packs", labelBn: "কম্বো প্যাক" },
  { key: "kids", labelEn: "For kids", labelBn: "বাচ্চাদের জন্য" },
];

const SIDEBAR_FILTERS = [
  { key: "all", labelEn: "All Deals", labelBn: "সব ডিল" },
  { key: "woman", labelEn: "Top Deals for Her", labelBn: "মেয়েদের সেরা ডিল" },
  { key: "man", labelEn: "Top Deals for Him", labelBn: "ছেলেদের সেরা ডিল" },
  { key: "combo", labelEn: "Super Combo Packages", labelBn: "সুপার কম্বো প্যাকেজ" },
  { key: "electronics", labelEn: "Top Gadgets & Watches", labelBn: "গ্যাজেট ও স্মার্টওয়াচ" },
  { key: "beauty", labelEn: "Skincare & Beauty", labelBn: "স্কিনকেয়ার ও বিউটি" },
  { key: "home", labelEn: "Home & Cozy Finds", labelBn: "হোম ও লিভিং" },
  { key: "kids", labelEn: "Kids & Toys", labelBn: "কিডস ও খেলনা" },
  { key: "high_discount", labelEn: "30% OFF or more", labelBn: "৩০%+ ছাড়" },
  { key: "top_rated", labelEn: "4+ Star Rated", labelBn: "৪+ স্টার রেটিং" },
];

function MegaSaleBanners({ megaSale, pick }: { megaSale: MegaSaleConfig; pick: (en: string, bn: string) => string }) {
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950 via-indigo-700 to-rose-600 p-4 lg:p-6 text-white flex items-center justify-between gap-4 shadow-sm">
        {megaSale.heroImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={megaSale.heroImageUrl} alt={megaSale.heroTitle} className="absolute inset-0 h-full w-full object-cover opacity-35 pointer-events-none" />
        )}
        <div className="relative z-10 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-yellow-300 font-black text-xl lg:text-3xl tracking-tight">{megaSale.heroTitle}</span>
            <span className="bg-orange-500 text-white text-[10px] lg:text-xs font-black px-2.5 py-0.5 rounded">{megaSale.heroBadge}</span>
          </div>
          <p className="text-xs lg:text-sm font-bold text-white/95">{megaSale.heroSubtitle}</p>
        </div>
        <div className="relative z-10 shrink-0 rounded-xl bg-white/15 border border-yellow-300 px-3.5 py-2 text-center backdrop-blur-sm">
          <span className="block text-[9px] font-black text-yellow-300">{pick("MEGA", "মেগা")}</span>
          <span className="block text-xl lg:text-3xl font-black leading-none">{megaSale.heroDiscount}</span>
          <span className="block text-[9px] font-bold">{pick("OFF", "ছাড়")}</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-gradient-to-r from-orange-700 to-orange-500 p-3.5 text-white flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold block opacity-90">{pick("ENJOY", "সুবিধা নিন")}</span>
            <span className="text-base lg:text-lg font-black text-yellow-300 block">{megaSale.partnerOffer}</span>
            <span className="text-[11px] block opacity-95">{megaSale.partnerSub}</span>
          </div>
          <span className="rounded-full bg-white text-emerald-800 px-3 py-1 text-[10px] font-black shrink-0">COD</span>
        </div>

        <div className="rounded-xl bg-gradient-to-r from-sky-600 via-cyan-500 to-teal-500 p-3.5 text-white flex items-center justify-between gap-3">
          <div>
            <span className="text-base lg:text-lg font-black text-yellow-200 block">{megaSale.festivalTitle}</span>
            <span className="text-xs font-extrabold">{megaSale.festivalSub}</span>
          </div>
          <span className="bg-yellow-400 text-slate-900 text-[10px] font-black px-3 py-1 rounded-full shrink-0">
            {pick("Shop Now", "কিনুন")}
          </span>
        </div>
      </div>
    </div>
  );
}

export const AmazonDealsDesktop = memo(function AmazonDealsDesktop({
  products,
  pageTitle,
  pageTitleBn,
  pageSubtitle,
  pageSubtitleBn,
  defaultFilter = "all",
  hideMobileHeader = false,
  megaSale,
}: {
  products: MallProduct[];
  pageTitle: string;
  pageTitleBn?: string;
  pageSubtitle: string;
  pageSubtitleBn?: string;
  defaultFilter?: string;
  hideMobileHeader?: boolean;
  megaSale?: MegaSaleConfig;
}) {
  const { lang, pick } = useTranslation();
  const [filter, setFilter] = useState(defaultFilter);
  const [sortBy, setSortBy] = useState<"featured" | "price_low" | "price_high" | "discount">("featured");

  const topCarouselRef = useRef<HTMLDivElement>(null);
  const greenRailRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (filter === "all") return true;
      if (filter === "combo") return p.isCombo;
      if (filter === "high_discount") return (p.discountPercent ?? 0) >= 30;
      if (filter === "top_rated") return (p.reviewCount ?? 0) > 0 && p.rating != null && p.rating >= 4.5;
      const hay = `${p.title} ${p.categoryId ?? ""} ${p.comboTarget ?? ""}`.toLowerCase();
      if (filter === "woman") return hay.includes("woman") || hay.includes("kurti") || hay.includes("saree") || hay.includes("jamdani") || hay.includes("handbag") || hay.includes("ladies") || hay.includes("three-piece") || hay.includes("beauty");
      if (filter === "man") return hay.includes("man") || hay.includes("shirt") || hay.includes("panjabi") || hay.includes("thobe") || hay.includes("sneaker") || hay.includes("polo");
      if (filter === "electronics") return hay.includes("watch") || hay.includes("headphone") || hay.includes("earbud") || hay.includes("phone") || hay.includes("speaker") || hay.includes("laptop");
      if (filter === "beauty") return hay.includes("serum") || hay.includes("skin") || hay.includes("beauty") || hay.includes("makeup") || hay.includes("perfume");
      if (filter === "home") return hay.includes("home") || hay.includes("kitchen") || hay.includes("decor") || hay.includes("bedding");
      if (filter === "kids") return hay.includes("kid") || hay.includes("toy") || hay.includes("baby") || hay.includes("family");
      return true;
    });

    const base = list.length > 0 || filter === "top_rated" ? [...list] : [...products];
    if (sortBy === "price_low") return base.sort((a, b) => a.price - b.price);
    if (sortBy === "price_high") return base.sort((a, b) => b.price - a.price);
    if (sortBy === "discount") return base.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    return base;
  }, [products, filter, sortBy]);

  return (
    <>
      {/* ───── DESKTOP VIEW (Full-Width Amazon Deals Hub — Zero Side Gaps) ───── */}
      <div className="hidden lg:block bg-white min-h-screen w-full">
        <div className="w-full px-5 pt-4 pb-10 space-y-5">
          {megaSale && <MegaSaleBanners megaSale={megaSale} pick={pick} />}
          {/* Top Category Carousel (Amazon Screenshot 21:36 "The Holiday Shop") */}
          <section>
            <div className="mb-2.5 flex items-baseline justify-between">
              <h1 className="text-[22px] font-extrabold text-gray-900">{pageTitleBn ? pick(pageTitle, pageTitleBn) : pageTitle}</h1>
              <span className="text-xs text-gray-600">{pageSubtitleBn ? pick(pageSubtitle, pageSubtitleBn) : pageSubtitle}</span>
            </div>

            <div className="relative flex items-center">
              <button
                type="button"
                onClick={() => topCarouselRef.current?.scrollBy({ left: -500, behavior: "smooth" })}
                aria-label="Scroll categories left"
                className="mr-2 flex h-12 w-8 shrink-0 items-center justify-center rounded border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div
                ref={topCarouselRef}
                className="flex flex-1 gap-3 overflow-x-auto no-scrollbar scroll-smooth py-1"
              >
                {DEAL_CAROUSEL_TABS.map((tab) => {
                  const active = filter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`group flex w-[180px] shrink-0 flex-col overflow-hidden rounded-lg border-2 text-left transition ${
                        active
                          ? "border-[#007185] ring-2 ring-[#007185]/30"
                          : "border-transparent hover:border-gray-300"
                      }`}
                    >
                      <div className="relative h-[126px] w-full overflow-hidden bg-gradient-to-br from-[#025E4E] via-[#047857] to-[#064E3B] p-2">
                        <div className="relative h-full w-full overflow-hidden rounded-md bg-white/95">
                          <LazyWebPImage
                            src={tab.image}
                            alt={tab.labelEn}
                            fill
                            sizes="180px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      </div>
                      <div className="bg-white py-2 text-center text-xs font-bold text-gray-900">
                        {lang === "bn" ? tab.labelBn : tab.labelEn}
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => topCarouselRef.current?.scrollBy({ left: 500, behavior: "smooth" })}
                aria-label="Scroll categories right"
                className="ml-2 flex h-12 w-8 shrink-0 items-center justify-center rounded border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </section>

          {/* Shop by Recipient Full-Width Forest Green Pills */}
          <section>
            <h2 className="mb-2 text-base font-extrabold text-gray-900">
              {pick("Shop by category", "ক্যাটাগরি অনুযায়ী দেখুন")}
            </h2>
            <div className="grid grid-cols-4 gap-3">
              {RECIPIENT_PILLS.map((pill) => {
                const active = filter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setFilter(active ? "all" : pill.key)}
                    className={`rounded-md py-3.5 text-center text-sm font-bold transition shadow-sm ${
                      active
                        ? "bg-[#B5286B] text-white ring-2 ring-[#00453E]"
                        : "bg-[#00453E] text-white hover:bg-[#065F54]"
                    }`}
                  >
                    {lang === "bn" ? pill.labelBn : pill.labelEn}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Dark Green Horizontal Product Carousel ("Our Top Deals") */}
          <section className="rounded-md bg-[#0A6A56] p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-3 text-white">
              <h2 className="text-lg font-extrabold">
                {pick("Our Top 100+ Deals", "আমাদের সেরা ১০০+ ডিল")}
              </h2>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="text-xs font-semibold text-emerald-100 hover:underline"
              >
                {pick("Shop all", "সব দেখুন")}
              </button>
            </div>

            <div className="relative group/green">
              <button
                type="button"
                onClick={() => greenRailRef.current?.scrollBy({ left: -640, behavior: "smooth" })}
                aria-label="Scroll top deals left"
                className="absolute left-0 top-1/2 z-10 -translate-y-1/2 flex h-14 w-9 items-center justify-center rounded-r bg-white/95 text-gray-800 shadow-lg opacity-0 group-hover/green:opacity-100"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div
                ref={greenRailRef}
                className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth"
              >
                {products.slice(0, 12).map((p) => (
                  <Link
                    key={`top_${p.id}`}
                    href={`/product/${p.id}`}
                    className="group flex w-[210px] shrink-0 flex-col rounded-md bg-white p-3 shadow-sm hover:shadow-md transition"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded bg-gray-50">
                      <LazyWebPImage
                        src={p.imageUrl}
                        alt={p.title}
                        fill
                        sizes="210px"
                        className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-2 line-clamp-2 text-xs font-medium text-gray-800 group-hover:text-[#007185] min-h-[32px]">
                      {p.title}
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-sm font-extrabold text-gray-900">
                        {formatTaka(p.price)}
                      </span>
                      {p.oldPrice && (
                        <span className="text-[11px] text-gray-400 line-through">
                          {formatTaka(p.oldPrice)}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>

              <button
                type="button"
                onClick={() => greenRailRef.current?.scrollBy({ left: 640, behavior: "smooth" })}
                aria-label="Scroll top deals right"
                className="absolute right-0 top-1/2 z-10 -translate-y-1/2 flex h-14 w-9 items-center justify-center rounded-l bg-white/95 text-gray-800 shadow-lg"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </section>

          {/* Amazon Screenshot 21:37 — Left Radio Sidebar + Right 4-Col Grid */}
          <section className="pt-2">
            <div className="mb-3 flex items-center justify-between border-b border-gray-200 pb-2.5">
              <h2 className="text-lg font-extrabold text-gray-900">
                {pick("Shop all", "সব প্রোডাক্ট দেখুন")} ({filtered.length})
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="deals-sort" className="font-semibold text-gray-600">
                  {pick("Sort by:", "সাজান:")}
                </label>
                <select
                  id="deals-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="rounded-lg border border-gray-300 bg-[#F0F2F2] px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-sm outline-none cursor-pointer"
                >
                  <option value="featured">{pick("Featured", "জনপ্রিয়")}</option>
                  <option value="discount">{pick("Biggest Discount", "সর্বোচ্চ ছাড়")}</option>
                  <option value="price_low">{pick("Price: Low to High", "কম দাম থেকে")}</option>
                  <option value="price_high">{pick("Price: High to Low", "বেশি দাম থেকে")}</option>
                </select>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              {/* Left Sidebar Radio List */}
              <aside className="w-[225px] shrink-0 space-y-4 sticky top-20">
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900 mb-2">
                    {pick("Shop by", "ক্যাটাগরি ফিল্টার")}
                  </h3>
                  <div className="space-y-1.5">
                    {SIDEBAR_FILTERS.map((f) => {
                      const active = filter === f.key;
                      return (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setFilter(f.key)}
                          className="flex w-full items-center gap-2 text-left text-xs py-0.5 hover:text-[#C7511F] transition"
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              active ? "border-[#007185]" : "border-gray-400"
                            }`}
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-[#007185]" />}
                          </span>
                          <span className={active ? "font-bold text-gray-900" : "text-gray-700"}>
                            {lang === "bn" ? f.labelBn : f.labelEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>

              {/* Right 4-Column Amazon Product Cards */}
              <div className="flex-1 grid grid-cols-4 gap-4">
                {filtered.map((p) => {
                  const origPrice =
                    p.oldPrice ??
                    (p.discountPercent && p.discountPercent > 0
                      ? Math.round(p.price / (1 - p.discountPercent / 100))
                      : null);

                  return (
                    <Link
                      key={p.id}
                      href={`/product/${p.id}`}
                      className="group flex flex-col rounded-md border border-gray-200 bg-white p-3 hover:shadow-md transition"
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded bg-[#F7F8F8]">
                        <LazyWebPImage
                          src={p.imageUrl}
                          alt={p.title}
                          fill
                          sizes="260px"
                          className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div className="mt-2.5 text-[11px] font-medium text-[#007185]">
                        {p.isCombo
                          ? pick("Combo Bundle Included", "কম্বো প্যাকেজ অফার")
                          : pick("+Multiple variants available", "+একাধিক কালার ও সাইজ")}
                      </div>

                      <h3 className="mt-1 line-clamp-2 text-[14px] font-medium leading-snug text-gray-900 group-hover:text-[#C7511F] min-h-[40px]">
                        {p.title}
                      </h3>

                      {(p.reviewCount ?? 0) > 0 && p.rating != null && p.rating > 0 ? (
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
                      ) : (
                        <div className="mt-1.5 text-xs text-gray-400">
                          {pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}
                        </div>
                      )}

                      <div className="mt-0.5 text-[11px] text-gray-600">
                        {(p.soldCount ?? 0) > 0
                          ? `${formatCompactCount(p.soldCount ?? 0)}+ ${pick("sold", "টি বিক্রি হয়েছে")}`
                          : pick("New arrival", "নতুন পণ্য")}
                      </div>

                      {(p.discountPercent || p.isCombo) && (
                        <span className="mt-1.5 inline-block w-fit rounded bg-[#CC0C39] px-2 py-0.5 text-[11px] font-bold text-white">
                          {p.isCombo
                            ? pick("Super Combo Deal", "সুপার কম্বো ডিল")
                            : pick("Limited time deal", "সীমিত সময়ের ডিল")}
                        </span>
                      )}

                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl font-bold text-gray-900">
                          {formatTaka(p.price)}
                        </span>
                        {origPrice && origPrice > p.price && (
                          <span className="text-xs text-gray-500">
                            {pick("List:", "আগের দাম:")} <span className="line-through">{formatTaka(origPrice)}</span>
                          </span>
                        )}
                      </div>

                      <div className="mt-1 text-xs text-gray-700">
                        {pick("Delivery ৳70–120 in Dhaka • ৳120–150 outside Dhaka • COD", "ডেলিভারি ঢাকায় ৳৭০–১২০ • ঢাকার বাইরে ৳১২০–১৫০ • COD")}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ───── MOBILE VIEW (Clean 2-Column Mobile Grid) ───── */}
      <div className="lg:hidden px-3 py-4">
        {!hideMobileHeader && (<div className="mb-3 rounded-2xl bg-gradient-to-r from-brand-red to-orange-500 p-4 text-white">
          <h1 className="text-lg font-black">{pageTitleBn ? pick(pageTitle, pageTitleBn) : pageTitle}</h1>
          <p className="text-[11px] text-white/90 mt-0.5">{pageSubtitleBn ? pick(pageSubtitle, pageSubtitleBn) : pageSubtitle}</p>
        </div>)}
        <div className="grid grid-cols-2 gap-2">
          {products.map((p) => (
            <ProductCardMobile key={p.id} product={p} />
          ))}
        </div>
      </div>
    </>
  );
});