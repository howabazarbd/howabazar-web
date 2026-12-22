"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Check, Copy, Truck, Zap } from "lucide-react";
import type { MallTab } from "@/core/domain/mall/Category";
import type { MallSection } from "@/core/domain/mall/HomeSection";
import type { MallProduct } from "@/core/domain/mall/Product";
import type { Vendor } from "@/core/domain/mall/Vendor";
import type { HomeCoupon, HomeWholesaleItem } from "./AppMallSections";
import type { HeroBannerSlide, MegaSaleConfig, PromoBannerItem, RootCategoryItem } from "@/core/config/mallRemote";
import { MobileMallHeader } from "@/components/layout/MobileMallHeader";
const AmazonDesktopHome = dynamic(() =>
  import("./AmazonDesktopHome").then((m) => m.AmazonDesktopHome)
);
import { CategoryCircleStrip } from "./CategoryCircleStrip";
import { ProductCardMobile } from "./ProductCardMobile";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";

function promoActionHref(linkType: string | null, linkValue: string | null): string {
  const val = (linkValue ?? "").trim();
  switch (linkType) {
    case "open_product": return val ? `/product/${val}` : "/deals";
    case "open_vendor": return val ? `/shop/${val}` : "/shop";
    case "open_category": return `/category/${val || "all"}`;
    case "open_product_list": return val === "combo" ? "/combos" : val === "flash" ? "/flash-deals" : "/deals";
    case "open_tab": return val && val !== "all" ? `/category/${val}` : "/";
    case "open_url": return val.startsWith("/") || val.startsWith("https://") ? val : "/deals";
    default: return "/deals";
  }
}

function CountdownBadgeText({ targetMs }: { targetMs: number | null }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!targetMs || now === null) return null;
  const diff = Math.max(0, Math.floor((targetMs - now) / 1000));
  if (diff <= 0) return null;
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="font-mono font-bold">
      {d > 0 ? `${d}d ` : ""}
      {pad(h)}:{pad(m)}:{pad(s)}
    </span>
  );
}

export function MallHomeView({
  tabs,
  sections: initialSections,
  products,
  flashSale,
  promoBanners = [],
  coupons = [],
  shops = [],
  wholesale = [],
  freeDeliveryThreshold = 0,
  promoTickerText = "",
  megaSale,
  tabBanners = {},
  allHeroBanners = [],
  categoryImages = {},
  rootCategories = [],
}: {
  tabs: MallTab[];
  sections: MallSection[];
  products: MallProduct[];
  flashSale: { id: string; title: string; endsAt: string; products: MallProduct[] } | null;
  promoBanners?: PromoBannerItem[];
  coupons?: HomeCoupon[];
  shops?: Vendor[];
  wholesale?: HomeWholesaleItem[];
  freeDeliveryThreshold?: number;
  promoTickerText?: string;
  megaSale?: MegaSaleConfig;
  tabBanners?: Record<string, string[]>;
  allHeroBanners?: HeroBannerSlide[];
  categoryImages?: Record<string, string>;
  rootCategories?: RootCategoryItem[];
}) {
  const { lang, t, pick } = useTranslation();
  const [selectedTab, setSelectedTab] = useState("all");
  const [tabCache, setTabCache] = useState<Record<string, MallSection[]>>({
    all: initialSections,
  });
  const [loadingTab, setLoadingTab] = useState(false);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const activeSections = tabCache[selectedTab] ?? initialSections;
  const bannerSection = activeSections.find((s) => s.type === "banner_carousel");
  const styleSection = activeSections.find((s) => s.type === "style_cards");
  const catSection = activeSections.find((s) => s.type === "category_grid");
  const hotDealsSection = activeSections.find((s) => s.type === "hot_deals");
  const gridSection = activeSections.find((s) => s.type === "product_grid");

  // Prefer live https banners uploaded in Admin for the active tab
  const liveTabSlides = (tabBanners[selectedTab] ?? []).map((url, idx) => ({
    id: `live_${selectedTab}_${idx}`,
    imageUrl: url,
    title: null,
    actionType: "open_category",
    actionValue: selectedTab,
  }));
  const sectionBanners = bannerSection?.banners ?? [];
  const banners =
    liveTabSlides.length > 0
      ? liveTabSlides
      : sectionBanners.length > 0
      ? sectionBanners
      : [{ id: `fb_${selectedTab}`, imageUrl: `drawable:banner_${selectedTab}_1`, title: null, actionType: null, actionValue: null }];

  // Override category circles with live Admin mall_categories.image_url if available
  const resolvedCategories = (catSection?.categories ?? []).map((c) => {
    const liveUrl = categoryImages[c.categoryKey] ?? categoryImages[c.id];
    return liveUrl ? { ...c, imageUrl: liveUrl } : c;
  });

  const comboProducts = products.filter((p) => p.isCombo);
  const flashEndMs = flashSale?.endsAt ? new Date(flashSale.endsAt).getTime() : null;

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
      // Keep graceful fallback
    } finally {
      if (!controller.signal.aborted) {
        setLoadingTab(false);
      }
    }
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1600);
  };

  const mobileProducts =
    gridSection?.products && gridSection.products.length > 0
      ? gridSection.products
      : products;

  const activeMobileSlide = bannerIdx % Math.max(1, banners.length);

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* ───── MOBILE VIEW ───── */}
      <MobileMallHeader
        tabs={tabs}
        selectedSlug={selectedTab}
        onSelectTab={handleSelectTab}
        overlay
      />

      {/* Smooth Horizontal Sliding Mobile Banner Carousel (Noon/Amazon Style) */}
      <div className="lg:hidden relative aspect-[1.45] w-full bg-[#7B1E2B] overflow-hidden">
        <div
          className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(-${activeMobileSlide * 100}%, 0, 0)` }}
        >
          {banners.map((b, i) => (
            <div key={b.id || i} className="relative h-full w-full shrink-0">
              <LazyWebPImage
                src={b.imageUrl ?? `drawable:banner_${selectedTab}_1`}
                fallbackKey={`banner_${selectedTab}_1`}
                alt={pick("Ekanno Mall Banner", "একান্ন মল ব্যানার")}
                fallbackEmoji=""
                fill
                priority={i === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>
        {banners.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {banners.map((b, i) => (
              <button
                key={b.id || i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setBannerIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === activeMobileSlide ? "w-5 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 h-2.5 rounded-t-xl bg-brand-bg" />
      </div>

      {/* Mobile Free Delivery + Promo Ticker Strip */}
      {(freeDeliveryThreshold > 0 || promoTickerText) && (
        <div className="lg:hidden bg-emerald-950 text-white px-3 py-1.5 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 truncate font-semibold">
            <Truck className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span className="truncate">
              {freeDeliveryThreshold > 0
                ? pick(
                    `FREE Delivery on orders ${formatTaka(freeDeliveryThreshold)}+`,
                    `${formatTaka(freeDeliveryThreshold)}+ অর্ডারে ফ্রি ডেলিভারি!`
                  )
                : promoTickerText}
            </span>
          </div>
          {promoTickerText && freeDeliveryThreshold > 0 && (
            <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-amber-200 max-w-[130px] truncate">
              {promoTickerText}
            </span>
          )}
        </div>
      )}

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
                <LazyWebPImage src={item.imageUrl} alt={item.title ?? "Style"} fill className="object-cover" />
              </div>
              <div className="flex h-[26px] items-center justify-center bg-[#2B2B2B] px-1 text-center text-[10px] font-semibold text-white truncate">
                {item.title}
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Mobile 5x3 Category Circles (live Admin images) */}
      {resolvedCategories.length > 0 && <CategoryCircleStrip categories={resolvedCategories} />}

      {/* Mobile 4 Feature Cards + Quick Row */}
      {selectedTab === "all" && (
        <div className="lg:hidden bg-white px-2.5 py-2 space-y-2">
          <div className="grid grid-cols-4 gap-1.5">
            <Link href="/deals" className="ek-tile ek-card rounded-xl bg-gradient-to-b from-[#881337] to-[#1F0913] p-2 text-white flex flex-col justify-between min-h-[88px]">
              <span className="text-[8px] font-extrabold text-rose-300">{megaSale?.heroBadge || pick("MEGA", "মেগা")}</span>
              <div>
                <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Big Sale", "বিগ সেল")}</div>
                <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                  {megaSale?.heroDiscount || pick("Deals", "অফার")}
                </div>
              </div>
            </Link>
            <Link href="/wholesale" className="ek-tile ek-card rounded-xl bg-gradient-to-b from-[#065F46] to-[#041F18] p-2 text-white flex flex-col justify-between min-h-[88px]">
              <span className="text-[8px] font-extrabold text-emerald-300">{pick("DIRECT", "সরাসরি")}</span>
              <div>
                <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Wholesale", "পাইকারি")}</div>
                <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                  {pick("Factory", "ফ্যাক্টরি")}
                </div>
              </div>
            </Link>
            <Link href="/flash-deals" className="ek-tile ek-card rounded-xl bg-gradient-to-b from-[#991B1B] to-[#18181B] p-2 text-white flex flex-col justify-between min-h-[88px]">
              <span className="text-[8px] font-extrabold text-amber-300">{pick("FLASH", "ফ্ল্যাশ")}</span>
              <div>
                <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Flash Sale", "ফ্ল্যাশ")}</div>
                <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                  {pick("Shop Fast", "কিনুন ›")}
                </div>
              </div>
            </Link>
            <Link href="/top-rankings" className="ek-tile ek-card rounded-xl bg-gradient-to-b from-[#312E81] to-[#0F172A] p-2 text-white flex flex-col justify-between min-h-[88px]">
              <span className="text-[8px] font-extrabold text-violet-300">{pick("TOP", "সেরা")}</span>
              <div>
                <div className="text-[11px] font-extrabold leading-tight truncate">{pick("Discover", "সেরা পণ্য")}</div>
                <div className="mt-1 inline-block rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-bold truncate max-w-full">
                  {pick("Top Picks", "দেখুন ›")}
                </div>
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-[10px] font-bold">
            <Link href="/combos" className="rounded-lg bg-purple-50 border border-purple-200 text-purple-900 py-1.5 text-center truncate px-1">
              🎁 {pick("Combos", "কম্বো")}
            </Link>
            <Link href="/account/coupons" className="rounded-lg bg-amber-50 border border-amber-200 text-amber-900 py-1.5 text-center truncate px-1">
              🎟️ {pick("Coupons", "কুপন")}
            </Link>
            <Link href="/trending" className="rounded-lg bg-rose-50 border border-rose-200 text-rose-900 py-1.5 text-center truncate px-1">
              🎬 {pick("Reels", "রিলস")}
            </Link>
            <Link href="/shop" className="rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 py-1.5 text-center truncate px-1">
              🏪 {pick("Stores", "দোকান")}
            </Link>
          </div>
        </div>
      )}

      {/* Mobile Live Sponsored / Countdown Promo Banners */}
      {selectedTab === "all" && promoBanners.length > 0 && (
        <div className="lg:hidden px-2.5 pt-2">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {promoBanners.map((pb) => {
              const href = promoActionHref(pb.link_type, pb.link_value);
              const external = href.startsWith("https://");
              return (
                <Link key={pb.id} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="relative w-[84%] shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                  <div className="relative h-28 w-full bg-gray-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pb.image_url} alt={pb.title ?? "Promo"} className="h-full w-full object-cover" />
                    {pb.countdown_to_ms && (
                      <div className="absolute top-2 right-2 rounded-full bg-black/75 px-2 py-0.5 text-[10px] text-amber-300 flex items-center gap-1">
                        <span>{pb.countdown_label || pick("Ends", "শেষ")}</span>
                        <CountdownBadgeText targetMs={pb.countdown_to_ms} />
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Claimable Coupons Strip */}
      {selectedTab === "all" && coupons.length > 0 && (
        <div className="lg:hidden mx-2 my-1.5 rounded-xl bg-white p-2.5 shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-extrabold text-gray-900">🎟️ {pick("Available Vouchers", "ফ্রি কুপন ও ভাউচার")}</span>
            <Link href="/account/coupons" className="text-[11px] font-bold text-brand-red">{t("seeAll")} ›</Link>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {coupons.map((c) => {
              const isPct = c.type === "percent";
              return (
                <button key={c.code} type="button" onClick={() => copyCoupon(c.code)} className="shrink-0 rounded-lg border border-dashed border-brand-red/60 bg-rose-50/70 px-2.5 py-1.5 text-left">
                  <div className="flex items-center gap-1.5 text-xs font-black text-brand-red">
                    <span>{isPct ? `${c.value}% ${pick("OFF", "ছাড়")}` : `${formatTaka(c.value)} ${pick("OFF", "ছাড়")}`}</span>
                    {copiedCode === c.code ? <Check className="h-3 w-3 text-emerald-700" /> : <Copy className="h-3 w-3 opacity-70" />}
                  </div>
                  <div className="text-[10px] font-bold text-gray-800">{c.code}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Flash Sale Countdown Card */}
      {flashSale && flashSale.products.length > 0 && (
        <div className="lg:hidden mx-2 my-1.5 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#18181B] to-[#991B1B] px-3 py-2 text-white">
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-300 fill-amber-300" />
              <span className="text-sm font-extrabold">{flashSale.title || pick("Flash Sale", "ফ্ল্যাশ সেল")}</span>
              {flashEndMs && (
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                  <CountdownBadgeText targetMs={flashEndMs} />
                </span>
              )}
            </div>
            <Link href="/flash-deals" className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-gray-900">{t("seeAll")} ›</Link>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar p-2">
            {flashSale.products.slice(0, 8).map((p) => (
              <Link key={`fs_${p.id}`} href={`/product/${p.id}`} className="w-[82px] shrink-0">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
                  <LazyWebPImage src={p.imageUrl} alt={p.title} fill className="object-cover" />
                </div>
                <div className="mt-1 text-[11px] font-bold text-brand-red">{formatTaka(p.price)}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Hot Deals Red Card */}
      {hotDealsSection && hotDealsSection.products.length > 0 && (
        <div className="lg:hidden mx-2 my-1.5 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#E8001C] to-[#FF6A3D] px-3 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <span className="text-xl">🔥</span>
              <span className="text-base font-extrabold">{hotDealsSection.title || pick("Hot Deals", "হট ডিল")}</span>
            </div>
            <Link href="/deals" className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-brand-red">{t("seeAll")} ›</Link>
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
                <div className="mt-1 text-[11.5px] font-bold text-brand-red">{formatTaka(p.price)}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Combo Packages Rail */}
      {selectedTab === "all" && comboProducts.length > 0 && (
        <div className="lg:hidden mx-2 my-1.5 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex items-center justify-between bg-gradient-to-r from-purple-700 to-indigo-700 px-3 py-2 text-white">
            <span className="text-sm font-extrabold">🎁 {pick("Super Combo Zone", "সুপার কম্বো জোন")}</span>
            <Link href="/combos" className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-purple-800">{t("seeAll")} ›</Link>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar p-2">
            {comboProducts.slice(0, 8).map((p) => (
              <Link key={`cb_${p.id}`} href={`/product/${p.id}`} className="w-[88px] shrink-0">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
                  <LazyWebPImage src={p.imageUrl} alt={p.title} fill className="object-cover" />
                  <span className="absolute top-1 left-1 rounded bg-purple-700 px-1 text-[8px] font-bold text-white">{pick("COMBO", "কম্বো")}</span>
                </div>
                <div className="mt-1 text-[11px] font-bold text-purple-800">{formatTaka(p.price)}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Wholesale Rail */}
      {selectedTab === "all" && wholesale.length > 0 && (
        <div className="lg:hidden mx-2 my-1.5 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#065F46] to-[#047857] px-3 py-2 text-white">
            <span className="text-sm font-extrabold">🏭 {pick("Factory Wholesale", "ফ্যাক্টরি পাইকারি")}</span>
            <Link href="/wholesale" className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">{t("seeAll")} ›</Link>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar p-2">
            {wholesale.slice(0, 8).map((w) => (
              <Link key={`ws_${w.id}`} href={`/wholesale/${w.id}`} className="w-[88px] shrink-0">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
                  <LazyWebPImage src={w.image_url} alt={w.title} fill className="object-cover" />
                </div>
                <div className="mt-1 text-[11px] font-bold text-emerald-700">{formatTaka(w.wholesale_price)}</div>
                <div className="text-[9px] text-gray-500">{pick("MOQ:", "ন্যূনতম:")} {w.wholesale_min_qty}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Official Stores Spotlight */}
      {selectedTab === "all" && shops.length > 0 && (
        <div className="lg:hidden mx-2 my-1.5 rounded-2xl bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold text-gray-900">🏪 {pick("Official Stores", "অফিসিয়াল শপ")}</span>
            <Link href="/shop" className="text-[11px] font-bold text-brand-red">{t("seeAll")} ›</Link>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar">
            {shops.slice(0, 10).map((s) => (
              <Link key={s.id} href={`/shop/${s.id}`} className="flex w-16 shrink-0 flex-col items-center text-center">
                <div className="relative h-12 w-12 overflow-hidden rounded-full border border-gray-200 bg-gray-50">
                  <LazyWebPImage src={s.logoUrl} alt={s.storeName} fill fallbackEmoji={s.storeName.slice(0, 1)} className="object-cover" />
                </div>
                <div className="mt-1 flex items-center gap-0.5 max-w-full">
                  <span className="truncate text-[10px] font-bold text-gray-800">{s.storeName}</span>
                  <BadgeCheck className="h-3 w-3 shrink-0 text-blue-500" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ───── DESKTOP VIEW ───── */}
      <SafeBoundary>
        <AmazonDesktopHome
          tabs={tabs}
          products={products}
          flashSale={flashSale}
          promoBanners={promoBanners}
          coupons={coupons}
          shops={shops}
          wholesale={wholesale}
          freeDeliveryThreshold={freeDeliveryThreshold}
          promoTickerText={promoTickerText}
          megaSale={megaSale}
          tabBanners={tabBanners}
          allHeroBanners={allHeroBanners}
          categoryImages={categoryImages}
          rootCategories={rootCategories}
        />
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