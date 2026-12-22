"use client";

import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Truck, Zap, Copy, Check, BadgeCheck, Pause, Play } from "lucide-react";
import type { MallTab } from "@/core/domain/mall/Category";
import type { MallProduct } from "@/core/domain/mall/Product";
import type { Vendor } from "@/core/domain/mall/Vendor";
import type { HomeCoupon, HomeWholesaleItem } from "./AppMallSections";
import type { HeroBannerSlide, MegaSaleConfig, PromoBannerItem, RootCategoryItem } from "@/core/config/mallRemote";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { ProductCardDesktop } from "./ProductCardDesktop";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";

interface QuadTile {
  catSlug: string;
  labelEn: string;
  labelBn: string;
  image: string;
  href: string;
}

interface QuadCardConfig {
  titleEn: string;
  titleBn: string;
  href: string;
  items: QuadTile[];
}

type HeroCard =
  | {
      id: string;
      tabKey: string;
      type: "slides";
      bg: string;
      eyebrowEn: string;
      eyebrowBn: string;
      titleEn: string;
      titleBn: string;
      slides: string[];
      href: string;
    }
  | {
      id: string;
      tabKey: string;
      type: "quad";
      bg: string;
      titleEn: string;
      titleBn: string;
      href: string;
      slideSets: Array<Array<{ catSlug: string; image: string; label: string; href: string }>>;
    };

// Combo Value Zone moved to the LAST position as requested
const HERO_CARDS: HeroCard[] = [
  {
    id: "deals",
    tabKey: "all",
    type: "slides",
    bg: "bg-[#F41840]",
    eyebrowEn: "Shop deals by category",
    eyebrowBn: "ক্যাটাগরি অনুযায়ী সেরা ডিল",
    titleEn: "Mega deals for all",
    titleBn: "সবার জন্য মেগা ডিল",
    slides: [
      "/images/mall/banner_all_1.webp",
      "/images/mall/banner_all_2.webp",
      "/images/mall/banner_all_3.webp",
      "/images/mall/banner_all_4.webp",
      "/images/mall/banner_all_5.webp",
    ],
    href: "/deals",
  },
  {
    id: "home",
    tabKey: "home",
    type: "slides",
    bg: "bg-[#2C2A29]",
    eyebrowEn: "Home & Living",
    eyebrowBn: "হোম ও লিভিং",
    titleEn: "Kitchen & Home needs",
    titleBn: "ঘর ও রান্নাঘরের পণ্য",
    slides: [
      "/images/mall/cat_h_kitchen.webp",
      "/images/mall/style_home_1.webp",
      "/images/mall/style_home_2.webp",
      "/images/mall/style_home_3.webp",
      "/images/mall/style_home_4.webp",
    ],
    href: "/category/home",
  },
  {
    id: "woman",
    tabKey: "woman",
    type: "slides",
    bg: "bg-[#02473E]",
    eyebrowEn: "Trending Ethnic & Western",
    eyebrowBn: "মেয়েদের ট্রেন্ডিং ফ্যাশন",
    titleEn: "Woman's Fashion",
    titleBn: "ওমেন কালেকশন",
    slides: [
      "/images/mall/banner_woman_1.webp",
      "/images/mall/banner_woman_2.webp",
      "/images/mall/banner_woman_3.webp",
      "/images/mall/banner_woman_4.webp",
      "/images/mall/banner_woman_5.webp",
    ],
    href: "/category/woman",
  },
  {
    id: "beauty",
    tabKey: "beauty",
    type: "slides",
    bg: "bg-[#831843]",
    eyebrowEn: "Glow & Skincare",
    eyebrowBn: "গ্লো ও স্কিনকেয়ার",
    titleEn: "Shop all things beauty",
    titleBn: "বিউটি ও কসমেটিকস",
    slides: [
      "/images/mall/cat_b_makeup.webp",
      "/images/mall/style_beauty_1.webp",
      "/images/mall/style_beauty_2.webp",
      "/images/mall/style_beauty_4.webp",
      "/images/mall/style_beauty_5.jpg",
    ],
    href: "/category/beauty",
  },
  {
    id: "man",
    tabKey: "man",
    type: "slides",
    bg: "bg-[#1E293B]",
    eyebrowEn: "Sharp & Classic",
    eyebrowBn: "ছেলেদের কালেকশন",
    titleEn: "Man's Wardrobe",
    titleBn: "ম্যানস ফ্যাশন",
    slides: [
      "/images/mall/style_man_1.webp",
      "/images/mall/style_man_2.webp",
      "/images/mall/style_man_3.webp",
      "/images/mall/style_man_4.webp",
      "/images/mall/style_man_5.webp",
    ],
    href: "/category/man",
  },
  {
    id: "electronics",
    tabKey: "electronics",
    type: "slides",
    bg: "bg-[#047857]",
    eyebrowEn: "Gadgets & Smart Tech",
    eyebrowBn: "ইলেকট্রনিক্স ও টেক",
    titleEn: "Tech must-haves",
    titleBn: "স্মার্ট ইলেকট্রনিক্স",
    slides: [
      "/images/mall/style_electronics_1.webp",
      "/images/mall/style_electronics_2.webp",
      "/images/mall/style_electronics_3.webp",
      "/images/mall/style_electronics_4.webp",
      "/images/mall/style_electronics_5.webp",
    ],
    href: "/category/electronics",
  },
  {
    id: "mobile",
    tabKey: "mobile",
    type: "slides",
    bg: "bg-[#0F172A]",
    eyebrowEn: "Smartphones & TWS",
    eyebrowBn: "স্মার্টফোন ও গ্যাজেট",
    titleEn: "Mobile & Accessories",
    titleBn: "মোবাইল ও অ্যাক্সেসরিজ",
    slides: [
      "/images/mall/style_mobile_1.webp",
      "/images/mall/style_mobile_2.webp",
      "/images/mall/style_mobile_3.webp",
      "/images/mall/style_mobile_4.webp",
      "/images/mall/style_mobile_5.webp",
    ],
    href: "/category/mobile",
  },
  {
    id: "kids",
    tabKey: "kids",
    type: "slides",
    bg: "bg-[#92400E]",
    eyebrowEn: "Cute & Comfy",
    eyebrowBn: "বাচ্চাদের বিশ্ব",
    titleEn: "Shop toys & kids",
    titleBn: "কিডস ও বেবি",
    slides: [
      "/images/mall/style_kids_1.webp",
      "/images/mall/style_kids_2.webp",
      "/images/mall/style_kids_3.webp",
      "/images/mall/style_kids_4.webp",
      "/images/mall/style_kids_5.webp",
    ],
    href: "/category/kids",
  },
  {
    id: "shoes",
    tabKey: "shoes",
    type: "slides",
    bg: "bg-[#991B1B]",
    eyebrowEn: "Step in Style",
    eyebrowBn: "স্নিকার্স ও জুতা",
    titleEn: "Shoes & Sneakers",
    titleBn: "জুতা ও স্যান্ডেল",
    slides: [
      "/images/mall/style_shoes_1.webp",
      "/images/mall/style_shoes_2.webp",
      "/images/mall/style_shoes_3.webp",
      "/images/mall/style_shoes_4.webp",
      "/images/mall/style_shoes_5.webp",
    ],
    href: "/category/shoes",
  },
  {
    id: "bags",
    tabKey: "bags",
    type: "slides",
    bg: "bg-[#581C87]",
    eyebrowEn: "Carry Everyday",
    eyebrowBn: "হ্যান্ডব্যাগ ও ব্যাকপ্যাক",
    titleEn: "Bags & Backpacks",
    titleBn: "ব্যাগ কালেকশন",
    slides: [
      "/images/mall/style_bags_1.webp",
      "/images/mall/style_bags_2.webp",
      "/images/mall/style_bags_3.webp",
      "/images/mall/style_bags_4.webp",
      "/images/mall/style_bags_5.webp",
    ],
    href: "/category/bags",
  },
  {
    id: "jewellery",
    tabKey: "jewellery",
    type: "slides",
    bg: "bg-[#78350F]",
    eyebrowEn: "Bridal & Everyday",
    eyebrowBn: "অলংকার ও ঘড়ি",
    titleEn: "Jewellery & Watches",
    titleBn: "গহনা ও জুয়েলারি",
    slides: [
      "/images/mall/style_jewellery_1.webp",
      "/images/mall/style_jewellery_2.webp",
      "/images/mall/style_jewellery_3.webp",
      "/images/mall/style_jewellery_4.webp",
      "/images/mall/style_jewellery_5.webp",
    ],
    href: "/category/jewellery",
  },
  {
    id: "sports",
    tabKey: "sports",
    type: "slides",
    bg: "bg-[#0C4A6E]",
    eyebrowEn: "Active & Outdoor",
    eyebrowBn: "ফিটনেস ও খেলাধুলা",
    titleEn: "Sports & Fitness",
    titleBn: "স্পোর্টস গিয়ার",
    slides: [
      "/images/mall/style_sports_1.webp",
      "/images/mall/style_sports_2.webp",
      "/images/mall/style_sports_3.webp",
      "/images/mall/style_sports_4.webp",
      "/images/mall/style_sports_5.webp",
    ],
    href: "/category/sports",
  },
  {
    id: "gifts",
    tabKey: "gifts",
    type: "slides",
    bg: "bg-[#BE185D]",
    eyebrowEn: "Celebrate Every Moment",
    eyebrowBn: "স্পেশাল গিফট বক্স",
    titleEn: "Gifts & Hampers",
    titleBn: "গিফট ও হ্যাম্পার",
    slides: [
      "/images/mall/style_gifts_1.webp",
      "/images/mall/style_gifts_2.webp",
      "/images/mall/style_gifts_3.webp",
      "/images/mall/style_gifts_4.webp",
      "/images/mall/style_gifts_5.jpg",
    ],
    href: "/category/gifts",
  },
  {
    id: "underwear",
    tabKey: "underwear",
    type: "slides",
    bg: "bg-[#3F3F46]",
    eyebrowEn: "Soft Comfort",
    eyebrowBn: "কম্ফোর্ট ও লাউঞ্জ",
    titleEn: "Underwear & Lounge",
    titleBn: "ইনার ও নাইটওয়্যার",
    slides: [
      "/images/mall/style_underwear_1.webp",
      "/images/mall/style_underwear_2.webp",
      "/images/mall/style_underwear_3.webp",
      "/images/mall/style_underwear_4.webp",
      "/images/mall/style_underwear_5.webp",
    ],
    href: "/category/underwear",
  },
  {
    id: "others",
    tabKey: "others",
    type: "slides",
    bg: "bg-[#14532D]",
    eyebrowEn: "Daily Needs",
    eyebrowBn: "নিত্যপ্রয়োজনীয়",
    titleEn: "Grocery & More",
    titleBn: "অন্যান্য কালেকশন",
    slides: [
      "/images/mall/style_others_1.webp",
      "/images/mall/style_others_2.jpg",
      "/images/mall/style_others_3.webp",
      "/images/mall/style_others_4.webp",
      "/images/mall/style_others_5.webp",
    ],
    href: "/category/others",
  },
  {
    id: "combo",
    tabKey: "combo",
    type: "quad",
    bg: "bg-[#1E3A5F]",
    titleEn: "Combo Value Zone",
    titleBn: "কম্বো ভ্যালু জোন",
    href: "/combos",
    slideSets: [
      [
        { catSlug: "combo_man", image: "/images/mall/cat_combo_man.webp", label: "Man Combo", href: "/combos" },
        { catSlug: "combo_woman", image: "/images/mall/cat_combo_woman.webp", label: "Woman Combo", href: "/combos" },
        { catSlug: "combo_beauty", image: "/images/mall/cat_combo_beauty.webp", label: "Beauty Pack", href: "/combos" },
        { catSlug: "combo_electronics", image: "/images/mall/cat_combo_electronics.webp", label: "Tech Pack", href: "/combos" },
      ],
      [
        { catSlug: "combo_couple", image: "/images/mall/cat_combo_couple.webp", label: "Couple Combo", href: "/combos" },
        { catSlug: "combo_gifts", image: "/images/mall/cat_combo_gifts.webp", label: "Gift Pack", href: "/combos" },
        { catSlug: "combo_kids", image: "/images/mall/at_combo_kids.webp", label: "Kids Combo", href: "/combos" },
        { catSlug: "combo", image: "/images/mall/cat_combo.webp", label: "Mega Combo", href: "/combos" },
      ],
    ],
  },
];

const QUAD_ROW_1: QuadCardConfig[] = [
  {
    titleEn: "Score the top Electronics & Tech",
    titleBn: "সেরা ইলেকট্রনিক্স ও গ্যাজেট",
    href: "/category/electronics",
    items: [
      { catSlug: "e_laptop", labelEn: "Laptops", labelBn: "ল্যাপটপ", image: "/images/mall/cat_e_laptop.webp", href: "/category/electronics" },
      { catSlug: "e_smartwatch", labelEn: "Smartwatches", labelBn: "স্মার্টওয়াচ", image: "/images/mall/cat_e_smartwatch.webp", href: "/category/electronics" },
      { catSlug: "e_speaker", labelEn: "Speakers", labelBn: "স্পিকার", image: "/images/mall/cat_e_speaker.webp", href: "/category/electronics" },
      { catSlug: "e_gaming", labelEn: "Gaming", labelBn: "গেমিং", image: "/images/mall/cat_e_gaming.webp", href: "/category/electronics" },
    ],
  },
  {
    titleEn: "Gear up to get fit",
    titleBn: "ফিটনেস ও স্পোর্টস গিয়ার",
    href: "/category/sports",
    items: [
      { catSlug: "sp_active_m", labelEn: "Activewear", labelBn: "অ্যাক্টিভওয়্যার", image: "/images/mall/cat_sp_active_m.webp", href: "/category/sports" },
      { catSlug: "sp_fitness", labelEn: "Fitness Gear", labelBn: "ফিটনেস", image: "/images/mall/cat_sp_fitness.webp", href: "/category/sports" },
      { catSlug: "sp_cricket", labelEn: "Cricket", labelBn: "ক্রিকেট", image: "/images/mall/cat_sp_cricket.webp", href: "/category/sports" },
      { catSlug: "sp_shoes", labelEn: "Sports Shoes", labelBn: "স্পোর্টস সুজ", image: "/images/mall/cat_sp_shoes.webp", href: "/category/sports" },
    ],
  },
  {
    titleEn: "Apparel & Fashion Deals",
    titleBn: "ফ্যাশন ও পোশাক কালেকশন",
    href: "/category/woman",
    items: [
      { catSlug: "w_kurti", labelEn: "Women Kurti", labelBn: "কুর্তি", image: "/images/mall/cat_w_kurti.webp", href: "/category/woman" },
      { catSlug: "man_panjabi", labelEn: "Men Panjabi", labelBn: "পাঞ্জাবি", image: "/images/mall/cat_man_panjabi.webp", href: "/category/man" },
      { catSlug: "k_dress", labelEn: "Kids Dress", labelBn: "কিডস ড্রেস", image: "/images/mall/cat_k_dress.webp", href: "/category/kids" },
      { catSlug: "w_saree", labelEn: "Classic Saree", labelBn: "শাড়ি", image: "/images/mall/cat_w_saree.webp", href: "/category/woman" },
    ],
  },
  {
    titleEn: "Fantastic Finds for Home",
    titleBn: "ঘর সাজানোর সেরা পণ্য",
    href: "/category/home",
    items: [
      { catSlug: "h_kitchen", labelEn: "Kitchen", labelBn: "কিচেন", image: "/images/mall/cat_h_kitchen.webp", href: "/category/home" },
      { catSlug: "h_decor", labelEn: "Home Decor", labelBn: "হোম ডেকর", image: "/images/mall/cat_h_decor.webp", href: "/category/home" },
      { catSlug: "h_bedding", labelEn: "Bedding", labelBn: "বেডিং", image: "/images/mall/cat_h_bedding.webp", href: "/category/home" },
      { catSlug: "h_lighting", labelEn: "Lighting", labelBn: "লাইটিং", image: "/images/mall/cat_h_lighting.webp", href: "/category/home" },
    ],
  },
];

const QUAD_ROW_2: QuadCardConfig[] = [
  {
    titleEn: "Beauty & Glow Essentials",
    titleBn: "বিউটি ও স্কিনকেয়ার",
    href: "/category/beauty",
    items: [
      { catSlug: "b_skincare", labelEn: "Skincare", labelBn: "স্কিনকেয়ার", image: "/images/mall/cat_b_skincare.webp", href: "/category/beauty" },
      { catSlug: "b_makeup", labelEn: "Makeup", labelBn: "মেকআপ", image: "/images/mall/cat_b_makeup.webp", href: "/category/beauty" },
      { catSlug: "b_perfume", labelEn: "Perfumes", labelBn: "পারফিউম", image: "/images/mall/cat_b_perfume.webp", href: "/category/beauty" },
      { catSlug: "b_serum", labelEn: "Serums", labelBn: "সিরাম", image: "/images/mall/cat_b_serum.webp", href: "/category/beauty" },
    ],
  },
  {
    titleEn: "Bags, Shoes & Jewellery",
    titleBn: "ব্যাগ, জুতা ও গহনা",
    href: "/category/bags",
    items: [
      { catSlug: "bg_handbag", labelEn: "Handbags", labelBn: "হ্যান্ডব্যাগ", image: "/images/mall/cat_bg_handbag.webp", href: "/category/bags" },
      { catSlug: "s_sneakers", labelEn: "Sneakers", labelBn: "স্নিকার্স", image: "/images/mall/cat_s_sneakers.webp", href: "/category/shoes" },
      { catSlug: "j_necklace", labelEn: "Necklaces", labelBn: "নেকলেস", image: "/images/mall/cat_j_necklace.webp", href: "/category/jewellery" },
      { catSlug: "j_watch", labelEn: "Watches", labelBn: "ঘড়ি", image: "/images/mall/cat_j_watch.webp", href: "/category/jewellery" },
    ],
  },
  {
    titleEn: "Best-Selling Combo Packs",
    titleBn: "সেরা ভ্যালু কম্বো প্যাক",
    href: "/combos",
    items: [
      { catSlug: "combo_man", labelEn: "Men Combo", labelBn: "মেন কম্বো", image: "/images/mall/cat_combo_man.webp", href: "/combos" },
      { catSlug: "combo_woman", labelEn: "Women Combo", labelBn: "ওমেন কম্বো", image: "/images/mall/cat_combo_woman.webp", href: "/combos" },
      { catSlug: "combo_couple", labelEn: "Couple Combo", labelBn: "কাপল কম্বো", image: "/images/mall/cat_combo_couple.webp", href: "/combos" },
      { catSlug: "combo_gifts", labelEn: "Gift Box", labelBn: "গিফট বক্স", image: "/images/mall/cat_combo_gifts.webp", href: "/combos" },
    ],
  },
  {
    titleEn: "Kids, Mobile & Daily Needs",
    titleBn: "কিডস, মোবাইল ও অন্যান্য",
    href: "/category/kids",
    items: [
      { catSlug: "m_smartphone", labelEn: "Smartphones", labelBn: "স্মার্টফোন", image: "/images/mall/cat_m_smartphone.jpg", href: "/category/mobile" },
      { catSlug: "m_tws", labelEn: "TWS & Audio", labelBn: "টিডব্লিউএস", image: "/images/mall/cat_m_tws.jpg", href: "/category/mobile" },
      { catSlug: "k_toys", labelEn: "Toys & Kids", labelBn: "খেলনা", image: "/images/mall/cat_k_toys.webp", href: "/category/kids" },
      { catSlug: "g_box", labelEn: "Gifts & Decor", labelBn: "গিফটস", image: "/images/mall/cat_g_box.webp", href: "/category/gifts" },
    ],
  },
];

function desktopPromoHref(linkType: string | null, linkValue: string | null): string {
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

function DesktopCountdown({ targetMs }: { targetMs: number | null }) {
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
  return <span className="font-mono font-bold">{d > 0 ? `${d}d ` : ""}{pad(h)}:{pad(m)}:{pad(s)}</span>;
}

const HeroSlideCard = memo(function HeroSlideCard({
  card,
  slides,
  cardIndex,
  globalTick,
  lang,
}: {
  card: Extract<HeroCard, { type: "slides" }>;
  slides: string[];
  cardIndex: number;
  globalTick: number;
  lang: string;
}) {
  const [manualOffset, setManualOffset] = useState<number | null>(null);
  const total = Math.max(1, slides.length);
  const autoIdx = (globalTick + cardIndex) % total;
  const activeIdx = manualOffset !== null ? manualOffset % total : autoIdx;

  const step = (delta: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setManualOffset((activeIdx + delta + total) % total);
  };

  return (
    <Link
      href={card.href}
      onMouseLeave={() => {
        if (manualOffset !== null) setManualOffset(null);
      }}
      className={`group relative flex h-[380px] w-[calc((100vw-80px)/5.15)] min-w-[245px] shrink-0 overflow-hidden rounded-xl shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 ${card.bg}`}
    >
      <div
        className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translate3d(-${activeIdx * 100}%, 0, 0)` }}
      >
        {slides.map((src, idx) => (
          <div key={`${card.id}_s_${idx}`} className="relative h-full w-full shrink-0">
            <LazyWebPImage
              src={src}
              fallbackEmoji=""
              alt={card.titleEn}
              fill
              priority={cardIndex < 5 && idx === 0}
              sizes="300px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/75 via-black/40 to-transparent p-4 text-white">
        <div className="text-[12px] font-medium text-white/90 drop-shadow-sm">
          {lang === "bn" ? card.eyebrowBn : card.eyebrowEn}
        </div>
        <h2 className="mt-0.5 text-[21px] font-extrabold leading-[1.15] drop-shadow">
          {lang === "bn" ? card.titleBn : card.titleEn}
        </h2>
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={(e) => step(-1, e)}
            className="absolute left-2 top-1/2 z-10 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 hover:bg-black/75 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={(e) => step(1, e)}
            className="absolute right-2 top-1/2 z-10 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 hover:bg-black/75 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2.5 left-1/2 z-10 -translate-x-1/2 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-[2px]">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setManualOffset(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeIdx === idx ? "w-4 bg-white" : "w-1.5 bg-white/55 hover:bg-white/85"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </Link>
  );
});

const AmazonColoredRail = memo(function AmazonColoredRail({
  title,
  href,
  bgClass,
  leadImage,
  leadLabel,
  products,
  countdownMs,
}: {
  title: string;
  href: string;
  bgClass: string;
  leadImage: string;
  leadLabel: string;
  products: MallProduct[];
  countdownMs?: number | null;
}) {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 680, behavior: "smooth" });
  };

  if (!products || products.length === 0) return null;

  return (
    <section className={`relative rounded-xl p-3.5 shadow-sm ${bgClass}`}>
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={href}
            className="group inline-flex items-center gap-1 text-[19px] font-extrabold text-gray-950 hover:underline"
          >
            <span>{title}</span>
            <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          {countdownMs && (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 text-xs text-amber-300">
              <Zap className="h-3.5 w-3.5 fill-amber-300" />
              <DesktopCountdown targetMs={countdownMs} />
            </span>
          )}
        </div>
      </div>

      <div className="relative group/rail">
        <button
          type="button"
          onClick={() => scrollRail(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-1/2 z-10 -translate-y-1/2 flex h-16 w-9 items-center justify-center rounded-r bg-white/95 text-gray-800 shadow-lg opacity-0 group-hover/rail:opacity-100 hover:bg-white transition"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div
          ref={railRef}
          className="flex gap-2.5 overflow-x-auto no-scrollbar scroll-smooth pb-1"
        >
          <Link
            href={href}
            className="relative w-[185px] shrink-0 overflow-hidden rounded-lg bg-white/90 shadow-sm group"
          >
            <LazyWebPImage
              src={leadImage}
              alt={leadLabel}
              fill
              sizes="190px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-2.5 right-2.5 text-sm font-extrabold text-white leading-tight drop-shadow">
              {leadLabel}
            </span>
          </Link>

          {products.slice(0, 14).map((p) => {
            const origPrice =
              p.oldPrice ??
              (p.discountPercent && p.discountPercent > 0
                ? Math.round(p.price / (1 - p.discountPercent / 100))
                : null);

            return (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="flex w-[185px] shrink-0 flex-col rounded-lg bg-white p-2.5 shadow-sm hover:shadow-md transition group"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded bg-gray-50">
                  <LazyWebPImage
                    src={p.imageUrl}
                    alt={p.title}
                    fill
                    sizes="190px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {p.discountPercent && p.discountPercent > 0 && (
                    <span className="absolute left-1 top-1 rounded bg-brand-red px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      -{p.discountPercent}%
                    </span>
                  )}
                </div>
                <div className="mt-2 line-clamp-1 text-[13px] font-medium text-gray-800 group-hover:text-brand-red">
                  {p.title}
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[15px] font-extrabold text-gray-900">
                    {formatTaka(p.price)}
                  </span>
                  {origPrice && origPrice > p.price && (
                    <span className="text-[11px] text-gray-400 line-through">
                      {formatTaka(origPrice)}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollRail(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-1/2 z-10 -translate-y-1/2 flex h-16 w-9 items-center justify-center rounded-l bg-white/95 text-gray-800 shadow-lg hover:bg-white transition"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </section>
  );
});

const AmazonQuadRow = memo(function AmazonQuadRow({
  cards,
  categoryImages,
}: {
  cards: QuadCardConfig[];
  categoryImages: Record<string, string>;
}) {
  const { lang } = useTranslation();

  return (
    <section className="grid grid-cols-4 gap-3.5">
      {cards.map((card) => (
        <div
          key={card.titleEn}
          className="flex flex-col rounded-xl bg-white p-4 shadow-sm"
        >
          <Link
            href={card.href}
            className="mb-3 flex items-start justify-between gap-2 text-[17px] font-extrabold leading-snug text-gray-900 hover:text-brand-red transition"
          >
            <span>{lang === "bn" ? card.titleBn : card.titleEn}</span>
            <ChevronRight className="h-5 w-5 shrink-0 text-gray-600 mt-0.5" />
          </Link>
          <div className="grid grid-cols-2 gap-2 flex-1">
            {card.items.map((item) => {
              const src = categoryImages[item.catSlug] ?? item.image;
              return (
                <Link
                  key={item.labelEn}
                  href={item.href}
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[1.08] w-full overflow-hidden rounded-md bg-gray-100">
                    <LazyWebPImage
                      src={src}
                      alt={item.labelEn}
                      fill
                      sizes="200px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                    />
                  </div>
                  <span className="mt-1.5 text-xs font-semibold text-gray-800 group-hover:text-brand-red truncate">
                    {lang === "bn" ? item.labelBn : item.labelEn}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
});

export const AmazonDesktopHome = memo(function AmazonDesktopHome({
  tabs,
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
  const { lang, label, t, pick } = useTranslation();
  const heroRef = useRef<HTMLDivElement>(null);

  const [heroTick, setHeroTick] = useState(0);
  const [shelfPaused, setShelfPaused] = useState(false);
  const [noonIdx, setNoonIdx] = useState(0);
  const [noonPaused, setNoonPaused] = useState(false);
  const [sideTick, setSideTick] = useState(0);
  const [sidePaused, setSidePaused] = useState(false);
  const [hubTick, setHubTick] = useState(0);
  const [hubHovered, setHubHovered] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const noonSlides = useMemo(() => {
    const list: Array<{
      id: string;
      imageUrl: string;
      title: string | null;
      href: string;
      countdownMs: number | null;
      countdownLabel: string | null;
    }> = [];

    for (const pb of promoBanners) {
      if (pb.image_url) {
        list.push({
          id: `pb_${pb.id}`,
          imageUrl: pb.image_url,
          title: pb.title,
          href: desktopPromoHref(pb.link_type, pb.link_value),
          countdownMs: pb.countdown_to_ms,
          countdownLabel: pb.countdown_label,
        });
      }
    }
    for (const hb of allHeroBanners.slice(0, 6)) {
      if (hb.imageUrl) {
        list.push({
          id: `hb_${hb.id}`,
          imageUrl: hb.imageUrl,
          title: hb.title,
          href: desktopPromoHref(hb.actionType, hb.actionValue),
          countdownMs: null,
          countdownLabel: null,
        });
      }
    }
    if (list.length === 0) {
      [1, 2, 3, 4, 5].forEach((n) => {
        list.push({
          id: `def_noon_${n}`,
          imageUrl: `/images/mall/banner_all_${n}.webp`,
          title: null,
          href: "/deals",
          countdownMs: null,
          countdownLabel: null,
        });
      });
    }
    return list;
  }, [promoBanners, allHeroBanners]);

  // Top-right animated showcase slides (Card 1: Mega Sale Live Product Slides, Card 2: Wholesale / Flash Slides)
  const topDiscountSlides = useMemo(() => {
    const sorted = [...products]
      .filter((p) => Boolean(p.imageUrl))
      .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
      .slice(0, 5);
    return sorted;
  }, [products]);

  const topRightExpressSlides = useMemo(() => {
    if (wholesale.length > 0) {
      return wholesale.slice(0, 5).map((w) => ({
        id: w.id,
        href: `/wholesale/${w.id}`,
        title: w.title,
        imageUrl: w.image_url,
        priceText: formatTaka(w.wholesale_price),
        badgeText: `MOQ ${w.wholesale_min_qty} ${w.wholesale_unit}`,
      }));
    }
    return products.slice(0, 5).map((p) => ({
      id: p.id,
      href: `/product/${p.id}`,
      title: p.title,
      imageUrl: p.imageUrl,
      priceText: formatTaka(p.price),
      badgeText: p.discountPercent ? `-${p.discountPercent}%` : pick("EXPRESS", "দ্রুত"),
    }));
  }, [wholesale, products, pick]);

  useEffect(() => {
    if (shelfPaused) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setHeroTick((prev) => (prev + 1) % 100);
    }, 3800);
    return () => window.clearInterval(id);
  }, [shelfPaused]);

  useEffect(() => {
    if (noonPaused || noonSlides.length <= 1) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setNoonIdx((prev) => (prev + 1) % noonSlides.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [noonPaused, noonSlides.length]);

  useEffect(() => {
    if (sidePaused) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setSideTick((prev) => (prev + 1) % 100);
    }, 3000);
    return () => window.clearInterval(id);
  }, [sidePaused]);

  useEffect(() => {
    if (hubHovered) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setHubTick((prev) => (prev + 1) % 8);
    }, 1700);
    return () => window.clearInterval(id);
  }, [hubHovered]);

  const scrollHero = (dir: number) => {
    const el = heroRef.current;
    if (!el) return;
    if (dir > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 20) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (dir < 0 && el.scrollLeft <= 10) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * 780, behavior: "smooth" });
    }
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1600);
  };

  const getSlidesForCard = (card: Extract<HeroCard, { type: "slides" }>): string[] => {
    const liveBanners = (tabBanners[card.tabKey] ?? []).slice(0, 5);
    const liveCatImg = categoryImages[card.id];
    if (liveBanners.length > 0) {
      const merged = [...liveBanners];
      if (liveCatImg && liveCatImg.startsWith("http") && !merged.includes(liveCatImg)) {
        merged.push(liveCatImg);
      }
      return merged;
    }
    if (liveCatImg && liveCatImg.startsWith("http")) {
      return [liveCatImg, ...card.slides.slice(0, 4)];
    }
    return card.slides;
  };

  const dealProducts =
    flashSale && flashSale.products.length > 0 ? flashSale.products : products;
  const flashEndMs = flashSale?.endsAt ? new Date(flashSale.endsAt).getTime() : null;
  const comboProducts = products.filter((p) => p.isCombo);
  const herProducts = [...products].reverse();
  const techProducts = products.slice(2).concat(products.slice(0, 2));
  const himProducts = products.slice(4).concat(products.slice(0, 4));
  const activeNoonSlide = noonIdx % Math.max(1, noonSlides.length);
  const activeMegaSlide = sideTick % Math.max(1, topDiscountSlides.length);
  const activeExpressSlide = sideTick % Math.max(1, topRightExpressSlides.length);

  return (
    <div className="hidden lg:block bg-[#E3E6E6] pb-8 w-full">
      {/* Free Delivery & Promo Ticker Bar */}
      {(freeDeliveryThreshold > 0 || promoTickerText) && (
        <div className="bg-emerald-950 text-white px-5 py-1.5 flex items-center justify-between text-xs border-b border-emerald-900">
          <div className="flex items-center gap-2 font-semibold">
            <Truck className="h-4 w-4 text-amber-300" />
            <span>
              {freeDeliveryThreshold > 0
                ? pick(
                    `FREE Delivery on Ekanno orders ${formatTaka(freeDeliveryThreshold)}+ across Bangladesh!`,
                    `${formatTaka(freeDeliveryThreshold)}+ অর্ডারে সারা বাংলাদেশে ফ্রি ডেলিভারি!`
                  )
                : promoTickerText}
            </span>
          </div>
          {promoTickerText && (
            <span className="rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-bold text-amber-300">
              {promoTickerText}
            </span>
          )}
        </div>
      )}

      <div className="w-full px-3.5 pt-3 space-y-4">
        {/* ───── NOON-STYLE SMOOTH SLIDING SPLIT HERO STAGE ───── */}
        <section
          className="grid grid-cols-12 gap-3"
          onMouseEnter={() => {
            setNoonPaused(true);
            setSidePaused(true);
          }}
          onMouseLeave={() => {
            setNoonPaused(false);
            setSidePaused(false);
          }}
        >
          {/* Left 8 Cols: Main Promo Slider */}
          <div className="col-span-8 relative h-[255px] xl:h-[285px] overflow-hidden rounded-xl bg-zinc-900 shadow-sm group">
            <div
              className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translate3d(-${activeNoonSlide * 100}%, 0, 0)` }}
            >
              {noonSlides.map((slide, idx) => {
                const external = slide.href.startsWith("https://");
                return (
                  <Link
                    key={slide.id}
                    href={slide.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="relative h-full w-full shrink-0 block"
                  >
                    <LazyWebPImage
                      src={slide.imageUrl}
                      alt={slide.title || "Ekanno Promo"}
                      fill
                      priority={idx === 0}
                      sizes="960px"
                      className="object-cover"
                    />
                    {slide.countdownMs && (
                      <div className="absolute top-3 right-3 rounded-full bg-black/80 px-3 py-1 text-xs text-amber-300 flex items-center gap-1.5 shadow">
                        <span>{slide.countdownLabel || pick("Ends in", "শেষ হতে বাকি")}</span>
                        <DesktopCountdown targetMs={slide.countdownMs} />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>

            {noonSlides.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous banner"
                  onClick={() => setNoonIdx((activeNoonSlide - 1 + noonSlides.length) % noonSlides.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-900 shadow-lg opacity-0 group-hover:opacity-100 hover:bg-white transition cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next banner"
                  onClick={() => setNoonIdx((activeNoonSlide + 1) % noonSlides.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-900 shadow-lg opacity-0 group-hover:opacity-100 hover:bg-white transition cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 backdrop-blur-sm">
                  <button
                    type="button"
                    aria-label={noonPaused ? "Play" : "Pause"}
                    onClick={() => setNoonPaused((p) => !p)}
                    className="text-white/90 hover:text-white mr-1 cursor-pointer"
                  >
                    {noonPaused ? <Play className="h-3 w-3 fill-white" /> : <Pause className="h-3 w-3 fill-white" />}
                  </button>
                  {noonSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Banner ${idx + 1}`}
                      onClick={() => setNoonIdx(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        activeNoonSlide === idx ? "w-6 bg-amber-300" : "w-2 bg-white/60 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right 4 Cols: 2 Smoothly Animated Showcase Slider Cards */}
          <div className="col-span-4 grid grid-cols-2 gap-3 h-[255px] xl:h-[285px]">
            {/* Animated Card 1: Mega Sale Live Product Slider */}
            <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-[#2B0A4E] via-[#7E1259] to-[#E11D48] text-white shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col">
              <div className="relative z-10 px-3 pt-2.5 pb-1.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[9.5px] font-black text-gray-950 animate-pulse">
                  {megaSale?.heroBadge || pick("MEGA SALE", "মেগা সেল")}
                </span>
                <Link href="/deals" className="text-[10.5px] font-extrabold text-amber-200 hover:underline">
                  {pick("See all ›", "সব দেখুন ›")}
                </Link>
              </div>

              <div className="relative flex-1 overflow-hidden mx-2.5 mb-2.5 rounded-lg bg-white">
                {topDiscountSlides.length > 0 ? (
                  <div
                    className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `translate3d(-${activeMegaSlide * 100}%, 0, 0)` }}
                  >
                    {topDiscountSlides.map((prod) => (
                      <Link key={prod.id} href={`/product/${prod.id}`} className="relative h-full w-full shrink-0 block group/item">
                        <LazyWebPImage
                          src={prod.imageUrl}
                          alt={prod.title}
                          fill
                          sizes="220px"
                          className="object-cover transition-transform duration-500 group-hover/item:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-2 text-white">
                          <div className="truncate text-[11px] font-bold">{prod.title}</div>
                          <div className="flex items-center justify-between mt-0.5">
                            <span className="text-xs font-black text-amber-300">{formatTaka(prod.price)}</span>
                            {prod.discountPercent ? (
                              <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[9px] font-black">-{prod.discountPercent}%</span>
                            ) : null}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link href="/deals" className="flex h-full w-full flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-rose-600 to-purple-800 text-white">
                    <span className="text-xl font-black text-amber-300">{megaSale?.heroDiscount || pick("HOT", "হট")}</span>
                    <span className="text-xs font-bold mt-1">{megaSale?.heroTitle || "EKANNO"}</span>
                  </Link>
                )}
              </div>

              {topDiscountSlides.length > 1 && (
                <div className="absolute bottom-3.5 right-4 z-10 flex gap-1">
                  {topDiscountSlides.map((p, i) => (
                    <span key={p.id} className={`h-1 rounded-full transition-all duration-300 ${activeMegaSlide === i ? "w-3 bg-amber-300" : "w-1 bg-white/60"}`} />
                  ))}
                </div>
              )}
            </div>

            {/* Animated Card 2: Wholesale / Express Live Slider */}
            <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#0D9488] text-white shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col">
              <div className="relative z-10 px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur-sm px-2 py-0.5 text-[9.5px] font-extrabold text-amber-200 truncate">
                  {freeDeliveryThreshold > 0
                    ? pick(`FREE ${formatTaka(freeDeliveryThreshold)}+`, `${formatTaka(freeDeliveryThreshold)}+ ফ্রি`)
                    : pick("WHOLESALE", "পাইকারি")}
                </span>
                <Link href={wholesale.length > 0 ? "/wholesale" : "/flash-deals"} className="text-[10.5px] font-extrabold text-white hover:underline shrink-0">
                  {pick("Explore ›", "দেখুন ›")}
                </Link>
              </div>

              <div className="relative flex-1 overflow-hidden mx-2.5 mb-2.5 rounded-lg bg-white">
                {topRightExpressSlides.length > 0 ? (
                  <div
                    className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `translate3d(-${activeExpressSlide * 100}%, 0, 0)` }}
                  >
                    {topRightExpressSlides.map((item) => (
                      <Link key={item.id} href={item.href} className="relative h-full w-full shrink-0 block group/item">
                        <LazyWebPImage
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="220px"
                          className="object-cover transition-transform duration-500 group-hover/item:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-2 text-white">
                          <div className="truncate text-[11px] font-bold">{item.title}</div>
                          <div className="flex items-center justify-between mt-0.5">
                            <span className="text-xs font-black text-emerald-300">{item.priceText}</span>
                            <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[9px] font-black">{item.badgeText}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link href="/wholesale" className="flex h-full w-full flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-emerald-800 to-teal-900 text-white">
                    <span className="text-sm font-black text-amber-300">{pick("FACTORY RATE", "ফ্যাক্টরি দাম")}</span>
                    <span className="text-[11px] mt-1">{pick("All 64 Districts COD", "সারা দেশে COD")}</span>
                  </Link>
                )}
              </div>

              {topRightExpressSlides.length > 1 && (
                <div className="absolute bottom-3.5 right-4 z-10 flex gap-1">
                  {topRightExpressSlides.map((it, i) => (
                    <span key={it.id} className={`h-1 rounded-full transition-all duration-300 ${activeExpressSlide === i ? "w-3 bg-emerald-300" : "w-1 bg-white/60"}`} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ───── NOON-STYLE LIVE ROOT CATEGORIES STRIP ───── */}
        {rootCategories.length > 0 && (
          <section className="rounded-xl bg-white p-3 shadow-sm">
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {rootCategories.map((cat) => {
                const img = categoryImages[cat.slug] ?? cat.imageUrl ?? `/images/mall/cat_${cat.slug}.webp`;
                return (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className="group flex w-[84px] shrink-0 flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-emerald-100 bg-gray-50 shadow-sm group-hover:border-brand-red transition">
                      <LazyWebPImage
                        src={img}
                        fallbackKey={`cat_${cat.slug}`}
                        alt={cat.nameEn}
                        fill
                        sizes="72px"
                        fallbackEmoji={cat.emoji ?? "🛍️"}
                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <span className="mt-1.5 line-clamp-1 text-[11px] font-bold text-gray-800 group-hover:text-brand-red">
                      {lang === "bn" && cat.nameBn ? cat.nameBn : cat.nameEn}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ───── AMAZON-STYLE FULL-BLEED ZERO-GAP 5-CARD SLIDING HERO SHELF ───── */}
        <section
          className="relative group/hero"
          onMouseEnter={() => setShelfPaused(true)}
          onMouseLeave={() => setShelfPaused(false)}
        >
          <button
            type="button"
            onClick={() => scrollHero(-1)}
            aria-label="Previous categories"
            className="absolute left-0 top-1/2 z-20 -translate-y-1/2 flex h-24 w-11 items-center justify-center rounded-r-md bg-white/95 text-gray-900 shadow-lg opacity-0 group-hover/hero:opacity-100 hover:bg-white transition cursor-pointer"
          >
            <ChevronLeft className="h-7 w-7" />
          </button>

          <div
            ref={heroRef}
            className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth"
          >
            {HERO_CARDS.map((card, cardIndex) =>
              card.type === "quad" ? (
                <div
                  key={card.id}
                  className={`relative flex h-[380px] w-[calc((100vw-80px)/5.15)] min-w-[245px] shrink-0 flex-col justify-between overflow-hidden rounded-xl p-3.5 shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 text-white ${card.bg}`}
                >
                  <Link
                    href={card.href}
                    className="text-[21px] font-extrabold leading-[1.15] hover:underline mb-2.5"
                  >
                    {lang === "bn" ? card.titleBn : card.titleEn}
                  </Link>
                  <div className="grid grid-cols-2 gap-1.5 flex-1">
                    {(card.slideSets[heroTick % card.slideSets.length] ?? []).map((m) => (
                      <Link
                        key={m.label}
                        href={m.href}
                        className="relative overflow-hidden rounded-lg bg-white/10 group/tile"
                      >
                        <LazyWebPImage
                          src={categoryImages[m.catSlug] ?? m.image}
                          alt={m.label}
                          fill
                          priority={cardIndex < 5}
                          sizes="150px"
                          className="object-cover transition-transform duration-500 group-hover/tile:scale-105"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <HeroSlideCard
                  key={card.id}
                  card={card}
                  slides={getSlidesForCard(card)}
                  cardIndex={cardIndex}
                  globalTick={heroTick}
                  lang={lang}
                />
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => scrollHero(1)}
            aria-label="Next categories"
            className="absolute right-0 top-1/2 z-20 -translate-y-1/2 flex h-24 w-11 items-center justify-center rounded-l-md bg-white/95 text-gray-900 shadow-lg opacity-0 group-hover/hero:opacity-100 hover:bg-white transition cursor-pointer"
          >
            <ChevronRight className="h-7 w-7" />
          </button>
        </section>

        {/* ───── COLORFUL ANIMATED HUB STRIP (NO ICONS / NO EMOJIS — VIBRANT GLOSSY STYLE) ───── */}
        <section
          className="grid grid-cols-8 gap-2.5"
          onMouseEnter={() => setHubHovered(true)}
          onMouseLeave={() => setHubHovered(false)}
        >
          {[
            { href: "/deals", tag: pick("HOT DEAL", "হট ডিল"), title: pick("Mega Sale", "মেগা সেল"), sub: megaSale?.heroDiscount || pick("Big Offers", "বড় ছাড়"), cls: "from-[#FF1E56] via-[#E11D48] to-[#FB7185]" },
            { href: "/wholesale", tag: pick("FACTORY", "ফ্যাক্টরি"), title: pick("Wholesale", "পাইকারি"), sub: pick("Bulk Direct", "সরাসরি দাম"), cls: "from-[#059669] via-[#10B981] to-[#0D9488]" },
            { href: "/flash-deals", tag: pick("LIMITED", "সীমিত"), title: pick("Flash Deals", "ফ্ল্যাশ ডিল"), sub: pick("Grab Fast", "দ্রুত নিন"), cls: "from-[#EA580C] via-[#F97316] to-[#DC2626]" },
            { href: "/combos", tag: pick("BUNDLE", "বান্ডেল"), title: pick("Combo Zone", "কম্বো জোন"), sub: pick("Save More", "সাশ্রয়ী প্যাক"), cls: "from-[#7C3AED] via-[#9333EA] to-[#DB2777]" },
            { href: "/top-rankings", tag: pick("TOP 100", "সেরা পণ্য"), title: pick("Top Rankings", "টপ র‍্যাংকিং"), sub: pick("Best Sellers", "সর্বাধিক বিক্রি"), cls: "from-[#2563EB] via-[#4F46E5] to-[#7C3AED]" },
            { href: "/trending", tag: pick("WATCH", "ভিডিও"), title: pick("Trending Reels", "ট্রেন্ডিং রিলস"), sub: pick("Shop Videos", "দেখে কিনুন"), cls: "from-[#DB2777] via-[#E11D48] to-[#F43F5E]" },
            { href: "/shop", tag: pick("VERIFIED", "ভেরিফাইড"), title: pick("Official Stores", "অফিসিয়াল শপ"), sub: pick("Trusted Shops", "বিশ্বস্ত দোকান"), cls: "from-[#0891B2] via-[#0D9488] to-[#059669]" },
            { href: "/account/coupons", tag: pick("VOUCHER", "ভাউচার"), title: pick("Coupons", "কুপন"), sub: pick("Extra Savings", "অতিরিক্ত ছাড়"), cls: "from-[#D97706] via-[#F59E0B] to-[#EA580C]" },
          ].map((hub, idx) => {
            const highlighted = !hubHovered && hubTick === idx;
            return (
              <Link
                key={hub.href}
                href={hub.href}
                className={`group relative overflow-hidden rounded-xl bg-gradient-to-br ${hub.cls} p-3.5 text-white shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-xl ${
                  highlighted ? "-translate-y-1 scale-[1.02] ring-2 ring-amber-300 shadow-lg" : ""
                }`}
              >
                {/* Decorative Animated Light Circles & Glossy Sheen Sweep */}
                <span className="pointer-events-none absolute -right-4 -top-4 h-14 w-14 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
                <span className="pointer-events-none absolute -left-4 -bottom-5 h-12 w-12 rounded-full bg-black/10" />
                <span
                  className={`pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ${
                    highlighted ? "translate-x-[350%]" : "group-hover:translate-x-[350%]"
                  }`}
                />

                <div className="relative z-10 flex flex-col justify-between min-h-[68px]">
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-full bg-white/25 backdrop-blur-sm px-2 py-0.5 text-[9px] font-black tracking-wider uppercase">
                      {hub.tag}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 opacity-80 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                  <div className="mt-2.5">
                    <div className="text-[13px] font-black leading-tight truncate drop-shadow-sm">
                      {hub.title}
                    </div>
                    <div className="text-[10.5px] font-medium text-white/90 truncate mt-0.5">
                      {hub.sub}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>

        {/* Live Claimable Coupon Strip */}
        {coupons.length > 0 && (
          <section className="rounded-xl bg-white p-3.5 shadow-sm">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-gray-900">
                🎟️ {pick("Claimable Vouchers & Promo Codes", "কুপন ও প্রোমো কোড (ক্লিক করে কপি করুন)")}
              </h2>
              <Link href="/account/coupons" className="text-xs font-bold text-[#007185] hover:underline">
                {pick("View all coupons ›", "সব কুপন দেখুন ›")}
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {coupons.map((c) => {
                const isPct = c.type === "percent";
                return (
                  <button key={c.code} type="button" onClick={() => copyCoupon(c.code)} className="shrink-0 rounded-lg border border-dashed border-brand-red/70 bg-rose-50/70 hover:bg-rose-50 px-4 py-2 text-left transition cursor-pointer">
                    <div className="flex items-center gap-2 text-sm font-black text-brand-red">
                      <span>{isPct ? `${c.value}% ${pick("OFF", "ছাড়")}` : `${formatTaka(c.value)} ${pick("OFF", "ছাড়")}`}</span>
                      {copiedCode === c.code ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5 opacity-70" />}
                    </div>
                    <div className="text-xs font-bold text-gray-900 mt-0.5">
                      {pick("Code:", "কোড:")} <span className="font-mono">{c.code}</span>
                      {c.min_order ? ` • ${pick("Min", "সর্বনিম্ন")} ${formatTaka(c.min_order)}` : ""}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <AmazonColoredRail
          title={flashSale?.title ? flashSale.title : pick("Hot Deals & Finds", "হট ডিল ও সেরা অফার")}
          href={flashSale ? "/flash-deals" : "/deals"}
          bgClass="bg-[#56B194]"
          leadImage="/images/mall/flash_deals.webp"
          leadLabel={megaSale?.heroDiscount ? `${megaSale.heroTitle} • ${megaSale.heroDiscount}` : pick("Flash & Hot Deals", "ফ্ল্যাশ ও হট ডিল")}
          products={dealProducts}
          countdownMs={flashEndMs}
        />

        <AmazonQuadRow cards={QUAD_ROW_1} categoryImages={categoryImages} />

        {wholesale.length > 0 && (
          <section className="rounded-xl bg-[#065F46] p-4 text-white shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold">{pick("Factory Direct Wholesale", "ফ্যাক্টরি পাইকারি বাজার")}</h2>
                <p className="text-xs text-emerald-100">{pick("Bulk tier pricing across all 64 districts", "সারা ৬৪ জেলায় বাল্ক রেটে পাইকারি পণ্য")}</p>
              </div>
              <Link href="/wholesale" className="rounded-full bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-gray-900">
                {pick("Explore Wholesale ›", "পাইকারি দেখুন ›")}
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {wholesale.slice(0, 10).map((w) => (
                <Link key={w.id} href={`/wholesale/${w.id}`} className="w-[185px] shrink-0 rounded-lg bg-white p-2.5 text-gray-900 shadow-sm hover:shadow-md transition">
                  <div className="relative aspect-square w-full overflow-hidden rounded bg-gray-50">
                    <LazyWebPImage src={w.image_url} alt={w.title} fill sizes="190px" className="object-cover" />
                  </div>
                  <div className="mt-2 line-clamp-1 text-xs font-semibold">{w.title}</div>
                  <div className="mt-1 text-sm font-extrabold text-[#047857]">{formatTaka(w.wholesale_price)}<span className="text-[10px] font-normal">/{w.wholesale_unit}</span></div>
                  <div className="text-[10px] font-bold text-gray-500">{pick("MOQ:", "ন্যূনতম:")} {w.wholesale_min_qty} {w.wholesale_unit}</div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {comboProducts.length > 0 && (
          <AmazonColoredRail
            title={pick("Super Combo Zone — Bundle & Save", "সুপার কম্বো জোন — বান্ডেল সাশ্রয়")}
            href="/combos"
            bgClass="bg-[#C4B5FD]"
            leadImage="/images/mall/combo_package.webp"
            leadLabel={pick("Combo Packages", "কম্বো প্যাকেজ")}
            products={comboProducts}
          />
        )}

        <AmazonColoredRail
          title={pick("Our Top 100+ Picks for Her", "মেয়েদের জন্য সেরা ১০০+ কালেকশন")}
          href="/category/woman"
          bgClass="bg-[#F472B6]"
          leadImage={categoryImages.woman ?? "/images/mall/banner_woman_2.webp"}
          leadLabel={pick("Woman Fashion & Saree", "ওমেন ফ্যাশন ও শাড়ি")}
          products={herProducts}
        />

        <AmazonColoredRail
          title={pick("Top Electronics & Smart Gadgets", "সেরা ইলেকট্রনিক্স ও স্মার্ট গ্যাজেট")}
          href="/category/electronics"
          bgClass="bg-[#489A80]"
          leadImage={categoryImages.electronics ?? "/images/mall/banner_electronics_1.webp"}
          leadLabel={pick("Smart Tech Deals", "স্মার্ট টেক ডিলস")}
          products={techProducts}
        />

        <AmazonQuadRow cards={QUAD_ROW_2} categoryImages={categoryImages} />

        <AmazonColoredRail
          title={pick("Our Top 100+ Picks for Him", "ছেলেদের জন্য সেরা ১০০+ কালেকশন")}
          href="/category/man"
          bgClass="bg-[#5BB398]"
          leadImage={categoryImages.man ?? "/images/mall/banner_man_1.webp"}
          leadLabel={pick("Men's Panjabi & Shirts", "পাঞ্জাবি, শার্ট ও টি-শার্ট")}
          products={himProducts}
        />

        {shops.length > 0 && (
          <section className="rounded-xl bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-gray-900">
                🏪 {pick("Official Verified Stores", "অফিসিয়াল ভেরিফাইড শপ")}
              </h2>
              <Link href="/shop" className="text-xs font-bold text-[#007185] hover:underline">
                {pick("Browse all stores ›", "সব দোকান দেখুন ›")}
              </Link>
            </div>
            <div className="grid grid-cols-6 gap-3">
              {shops.slice(0, 6).map((v) => (
                <Link key={v.id} href={`/shop/${v.id}`} className="flex items-center gap-2.5 rounded-lg border border-gray-200 p-2.5 hover:border-[#007185] hover:shadow-sm transition">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border bg-gray-50">
                    <LazyWebPImage src={v.logoUrl} alt={v.storeName} fill fallbackEmoji={v.storeName.slice(0, 1)} className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-xs font-bold text-gray-900">{v.storeName}</span>
                      <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#007185]" />
                    </div>
                    <div className="text-[11px] text-amber-600 font-semibold">★ {v.rating.toFixed(1)} • {v.productCount} {pick("items", "পণ্য")}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {tabs.length > 0 && (
          <section className="rounded-xl bg-white p-3.5 shadow-sm">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-gray-900">
                {pick("Browse All 15 Departments", "সবগুলো ১৫টি ডিপার্টমেন্ট দেখুন")}
              </h2>
              <Link href="/category/all" className="text-xs font-bold text-[#007185] hover:underline">
                {pick("See all categories ›", "সব ক্যাটাগরি দেখুন ›")}
              </Link>
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {tabs.map((tab) => (
                <Link
                  key={tab.slug}
                  href={tab.slug === "all" ? "/category/all" : `/category/${tab.slug}`}
                  className="flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3.5 py-1.5 text-xs font-bold text-gray-800 hover:border-[#00453E] hover:bg-emerald-50 hover:text-[#00453E] transition"
                >
                  <span>{label(tab.title, tab.slug)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="rounded bg-brand-red px-3 py-1 text-sm font-black italic text-white">
                {t("hugePriceDrop")}
              </span>
              <h2 className="text-lg font-extrabold text-gray-900">
                {t("justForYou")}
              </h2>
            </div>
            <Link
              href="/category/all"
              className="rounded-full bg-[#00453E] px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-red transition"
            >
              {t("shopDeals")}
            </Link>
          </div>
          <div className="grid grid-cols-5 xl:grid-cols-6 gap-3">
            {products.map((p) => (
              <ProductCardDesktop key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
});