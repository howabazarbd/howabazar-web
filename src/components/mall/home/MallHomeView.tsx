"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { MallTab } from "@/core/domain/mall/Category";
import type { MallSection } from "@/core/domain/mall/HomeSection";
import type { MallProduct } from "@/core/domain/mall/Product";
import { MobileMallHeader } from "@/components/layout/MobileMallHeader";
// Code-split the heavy desktop home so mobile visitors download less JS first.
const AmazonDesktopHome = dynamic(() =>
  import("./AmazonDesktopHome").then((m) => m.AmazonDesktopHome)
);
import { CategoryCircleStrip } from "./CategoryCircleStrip";
import { ProductCardMobile } from "./ProductCardMobile";
import { AppMallSections, type HomeWholesaleItem, type HomeCoupon } from "./AppMallSections";
import type { Vendor } from "@/core/domain/mall/Vendor";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";

export function MallHomeView({
  tabs,
  sections: initialSections,
  products,
  flashSale,
  wholesale = [],
  shops = [],
  coupons = [],
}: {
  tabs: MallTab[];
  sections: MallSection[];
  products: MallProduct[];
  flashSale: { id: string; title: string; endsAt: string; products: MallProduct[] } | null;
  wholesale?: HomeWholesaleItem[];
  shops?: Vendor[];
  coupons?: HomeCoupon[];
}) {
  const { lang, t, pick } = useTranslation();
  const [selectedTab, setSelectedTab] = useState("all");
  const [tabCache, setTabCache] = useState<Record<string, MallSection[]>>({
    all: initialSections,
  });
  const [loadingTab, setLoadingTab] = useState(false);
  const [bannerIdx, setBannerIdx] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const activeSections = tabCache[selectedTab] ?? initialSections;
  const bannerSection = activeSections.find((s) => s.type === "banner_carousel");
  const styleSection = activeSections.find((s) => s.type === "style_cards");
  const catSection = activeSections.find((s) => s.type === "category_grid");
  const hotDealsSection = activeSections.find((s) => s.type === "hot_deals");
  const gridSection = activeSections.find((s) => s.type === "product_grid");

  const banners = bannerSection?.banners ?? [];
  const currentBanner = banners[bannerIdx % Math.max(1, banners.length)];

  useEffect(() => {
    setBannerIdx(0);
    if (banners.length <= 1) return;
    const id = setInterval(
      () => setBannerIdx((i) => (i + 1) % banners.length),
      3500
    );
    return () => clearInterval(id);
  }, [selectedTab, banners.length]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleSelectTab = async (slug: string) => {
    setSelectedTab(slug);
    if (tabCache[slug]) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoadingTab(true);
    try {
      const res = await fetch(
        `/api/mall/sections?tab=${encodeURIComponent(slug)}&lang=${encodeURIComponent(lang)}`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.sections) && json.sections.length > 0) {
          setTabCache((prev) => ({ ...prev, [slug]: json.sections }));
        }
      }
    } catch {
      // Keep graceful fallback without crashing
    } finally {
      if (!controller.signal.aborted) {
        setLoadingTab(false);
      }
    }
  };

  const mobileProducts =
    gridSection?.products && gridSection.products.length > 0
      ? gridSection.products
      : products;

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* ───── MOBILE VIEW (Exact Android MallHomeScreen) ───── */}
      <MobileMallHeader
        tabs={tabs}
        selectedSlug={selectedTab}
        onSelectTab={handleSelectTab}
        overlay
      />

      {/* Mobile 5-Slide Banner Carousel */}
      <div className="lg:hidden relative aspect-[1.45] w-full bg-[#7B1E2B] overflow-hidden">
        <LazyWebPImage
          src={currentBanner?.imageUrl ?? `drawable:banner_${selectedTab}_1`}
          fallbackKey={`banner_${selectedTab}_1`}
          alt="Ekanno Banner"
          fill
          priority
          className="object-cover"
        />
        {banners.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setBannerIdx(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === bannerIdx % banners.length ? "w-4 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 h-2.5 rounded-t-xl bg-brand-bg" />
      </div>

      {/* Mobile Style Cards Strip */}
      {selectedTab !== "all" && styleSection && styleSection.banners.length > 0 && (
        <div className="lg:hidden flex gap-1.5 overflow-x-auto no-scrollbar bg-white px-2 pt-2 pb-1.5">
          {styleSection.banners.map((item) => (
            <Link
              key={item.id}
              href={`/category/${item.actionValue || selectedTab}`}
              className="w-20 shrink-0 overflow-hidden rounded bg-[#F5F4F7]"
            >
              <div className="relative h-[88px] w-full">
                <LazyWebPImage
                  src={item.imageUrl}
                  alt={item.title ?? "Style"}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex h-[26px] items-center justify-center bg-[#2B2B2B] px-1 text-center text-[10px] font-semibold text-white truncate">
                {item.title}
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Mobile 5x3 Category / Subcategory Circles */}
      {catSection && <CategoryCircleStrip categories={catSection.categories} />}

      {/* Mobile 4 Feature Cards (Exact Android MallHomeScreen Parity) */}
      {selectedTab === "all" && (
        <div className="lg:hidden grid grid-cols-4 gap-1.5 px-2.5 py-2 bg-white">
          <Link
            href="/deals"
            className="rounded-xl bg-gradient-to-b from-[#881337] to-[#1F0913] p-2 text-white flex flex-col justify-between min-h-[92px]"
          >
            <span className="text-[8px] font-extrabold text-rose-300">MEGA</span>
            <div>
              <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Big Sale", "বিগ সেল")}</div>
              <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                {pick("Up to 70%", "৭০% ছাড়")}
              </div>
            </div>
          </Link>
          <Link
            href="/wholesale"
            className="rounded-xl bg-gradient-to-b from-[#065F46] to-[#041F18] p-2 text-white flex flex-col justify-between min-h-[92px]"
          >
            <span className="text-[8px] font-extrabold text-emerald-300">DIRECT</span>
            <div>
              <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Wholesale", "পাইকারি")}</div>
              <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                {pick("Factory", "ফ্যাক্টরি")}
              </div>
            </div>
          </Link>
          <Link
            href="/flash-deals"
            className="rounded-xl bg-gradient-to-b from-[#991B1B] to-[#18181B] p-2 text-white flex flex-col justify-between min-h-[92px]"
          >
            <span className="text-[8px] font-extrabold text-amber-300">FLASH</span>
            <div>
              <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Flash Sale", "ফ্ল্যাশ")}</div>
              <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                {pick("Shop Fast", "কিনুন ›")}
              </div>
            </div>
          </Link>
          <Link
            href="/top-rankings"
            className="rounded-xl bg-gradient-to-b from-[#312E81] to-[#0F172A] p-2 text-white flex flex-col justify-between min-h-[92px]"
          >
            <span className="text-[8px] font-extrabold text-violet-300">TOP</span>
            <div>
              <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Discover", "সেরা পণ্য")}</div>
              <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                {pick("Top Picks", "দেখুন ›")}
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Mobile Hot Deals Red Card */}
      {hotDealsSection && hotDealsSection.products.length > 0 && (
        <div className="lg:hidden mx-2 my-1.5 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#E8001C] to-[#FF6A3D] px-3 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <span className="text-xl">🔥</span>
              <span className="text-base font-extrabold">
                {hotDealsSection.title || "Hot Deals"}
              </span>
            </div>
            <Link
              href="/deals"
              className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-brand-red"
            >
              {t("seeAll")} ›
            </Link>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar p-2">
            {hotDealsSection.products.slice(0, 8).map((p) => (
              <Link key={p.id} href={`/product/${p.id}`} className="w-[82px] shrink-0">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
                  <LazyWebPImage src={p.imageUrl} alt={p.title} fill className="object-cover" />
                  {p.discountPercent && (
                    <span className="absolute bottom-0 left-0 right-0 bg-brand-red/90 px-1 py-0.5 text-[8.5px] font-extrabold text-white">
                      -{p.discountPercent}%
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[11.5px] font-bold text-brand-red">
                  {formatTaka(p.price)}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {selectedTab === "all" && (
        <AppMallSections products={products} flashSale={flashSale} wholesale={wholesale} shops={shops} coupons={coupons} />
      )}

      {/* ───── DESKTOP VIEW (Amazon.com Style + Our Real Banners & Products) ───── */}
      <SafeBoundary>
        <AmazonDesktopHome tabs={tabs} products={products} flashSale={flashSale} />
      </SafeBoundary>

      {/* Mobile 2-Column SHEIN Grid */}
      <section className="lg:hidden px-1.5 pt-2 pb-6">
        <div className="flex items-center justify-center gap-2 py-2">
          <span className="h-[1px] flex-1 bg-brand-red/40" />
          <span className="text-lg font-extrabold text-brand-red">💖 {t("justForYou")} 💖</span>
          <span className="h-[1px] flex-1 bg-brand-red/40" />
        </div>
        {loadingTab ? (
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            {mobileProducts.map((p) => (
              <ProductCardMobile key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}