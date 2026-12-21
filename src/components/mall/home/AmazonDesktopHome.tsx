"use client";

import Link from "next/link";
import { memo, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Truck, Zap, Copy, Check, BadgeCheck } from "lucide-react";
import type { MallTab } from "@/core/domain/mall/Category";
import type { MallProduct } from "@/core/domain/mall/Product";
import type { Vendor } from "@/core/domain/mall/Vendor";
import type { HomeCoupon, HomeWholesaleItem } from "./AppMallSections";
import type { MegaSaleConfig, PromoBannerItem } from "@/core/config/mallRemote";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { ProductCardDesktop } from "./ProductCardDesktop";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";

interface QuadTile {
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
      type: "slides";
      bg: string;
      textColor: string;
      eyebrowEn: string;
      eyebrowBn: string;
      titleEn: string;
      titleBn: string;
      slides: string[];
      href: string;
    }
  | {
      id: string;
      type: "quad";
      bg: string;
      textColor: string;
      titleEn: string;
      titleBn: string;
      href: string;
      slideSets: Array<Array<{ image: string; label: string; href: string }>>;
    };

// ALL 15 Categories + Deals with 5 Verified Local WebP/JPG Slides Each (Zero 404s)
const HERO_CARDS: HeroCard[] = [
  {
    id: "deals",
    type: "slides",
    bg: "bg-[#F41840]",
    textColor: "text-white",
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
    id: "combo",
    type: "quad",
    bg: "bg-[#8ECAE6]",
    textColor: "text-gray-950",
    titleEn: "Combo Value Zone",
    titleBn: "কম্বো ভ্যালু জোন",
    href: "/combos",
    slideSets: [
      [
        { image: "/images/mall/cat_combo_man.webp", label: "Man Combo", href: "/combos" },
        { image: "/images/mall/cat_combo_woman.webp", label: "Woman Combo", href: "/combos" },
        { image: "/images/mall/cat_combo_beauty.webp", label: "Beauty Pack", href: "/combos" },
        { image: "/images/mall/cat_combo_electronics.webp", label: "Tech Pack", href: "/combos" },
      ],
      [
        { image: "/images/mall/cat_combo_couple.webp", label: "Couple Combo", href: "/combos" },
        { image: "/images/mall/cat_combo_gifts.webp", label: "Gift Pack", href: "/combos" },
        { image: "/images/mall/at_combo_kids.webp", label: "Kids Combo", href: "/combos" },
        { image: "/images/mall/cat_combo.webp", label: "Mega Combo", href: "/combos" },
      ],
    ],
  },
  {
    id: "home",
    type: "slides",
    bg: "bg-[#EAE5DC]",
    textColor: "text-gray-950",
    eyebrowEn: "Home & Living",
    eyebrowBn: "হোম ও লিভিং",
    titleEn: "Shop kitchen must-haves",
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
    type: "slides",
    bg: "bg-[#02473E]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#FAD2C5]",
    textColor: "text-gray-950",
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
    type: "slides",
    bg: "bg-[#1E293B]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#047857]",
    textColor: "text-white",
    eyebrowEn: "Gadgets & Smart Tech",
    eyebrowBn: "ইলেকট্রনিক্স ও টেক",
    titleEn: "Electronics & Tech",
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
    type: "slides",
    bg: "bg-[#0F172A]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#FEF3C7]",
    textColor: "text-gray-950",
    eyebrowEn: "Cute & Comfy",
    eyebrowBn: "বাচ্চাদের বিশ্ব",
    titleEn: "Kids & Baby World",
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
    type: "slides",
    bg: "bg-[#991B1B]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#581C87]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#78350F]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#0C4A6E]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#BE185D]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#3F3F46]",
    textColor: "text-white",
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
    type: "slides",
    bg: "bg-[#14532D]",
    textColor: "text-white",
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
];

const QUAD_ROW_1: QuadCardConfig[] = [
  {
    titleEn: "Score the top Electronics & Tech",
    titleBn: "সেরা ইলেকট্রনিক্স ও গ্যাজেট",
    href: "/category/electronics",
    items: [
      { labelEn: "Laptops", labelBn: "ল্যাপটপ", image: "/images/mall/cat_e_laptop.webp", href: "/category/electronics" },
      { labelEn: "Smartwatches", labelBn: "স্মার্টওয়াচ", image: "/images/mall/cat_e_smartwatch.webp", href: "/category/electronics" },
      { labelEn: "Speakers", labelBn: "স্পিকার", image: "/images/mall/cat_e_speaker.webp", href: "/category/electronics" },
      { labelEn: "Gaming", labelBn: "গেমিং", image: "/images/mall/cat_e_gaming.webp", href: "/category/electronics" },
    ],
  },
  {
    titleEn: "Gear up to get fit",
    titleBn: "ফিটনেস ও স্পোর্টস গিয়ার",
    href: "/category/sports",
    items: [
      { labelEn: "Activewear", labelBn: "অ্যাক্টিভওয়্যার", image: "/images/mall/cat_sp_active_m.webp", href: "/category/sports" },
      { labelEn: "Fitness Gear", labelBn: "ফিটনেস", image: "/images/mall/cat_sp_fitness.webp", href: "/category/sports" },
      { labelEn: "Cricket", labelBn: "ক্রিকেট", image: "/images/mall/cat_sp_cricket.webp", href: "/category/sports" },
      { labelEn: "Sports Shoes", labelBn: "স্পোর্টস সুজ", image: "/images/mall/cat_sp_shoes.webp", href: "/category/sports" },
    ],
  },
  {
    titleEn: "Apparel & Fashion Deals",
    titleBn: "ফ্যাশন ও পোশাক কালেকশন",
    href: "/category/woman",
    items: [
      { labelEn: "Women Kurti", labelBn: "কুর্তি", image: "/images/mall/cat_w_kurti.webp", href: "/category/woman" },
      { labelEn: "Men Panjabi", labelBn: "পাঞ্জাবি", image: "/images/mall/cat_man_panjabi.webp", href: "/category/man" },
      { labelEn: "Kids Dress", labelBn: "কিডস ড্রেস", image: "/images/mall/cat_k_dress.webp", href: "/category/kids" },
      { labelEn: "Classic Saree", labelBn: "শাড়ি", image: "/images/mall/cat_w_saree.webp", href: "/category/woman" },
    ],
  },
  {
    titleEn: "Fantastic Finds for Home",
    titleBn: "ঘর সাজানোর সেরা পণ্য",
    href: "/category/home",
    items: [
      { labelEn: "Kitchen", labelBn: "কিচেন", image: "/images/mall/cat_h_kitchen.webp", href: "/category/home" },
      { labelEn: "Home Decor", labelBn: "হোম ডেকর", image: "/images/mall/cat_h_decor.webp", href: "/category/home" },
      { labelEn: "Bedding", labelBn: "বেডিং", image: "/images/mall/cat_h_bedding.webp", href: "/category/home" },
      { labelEn: "Lighting", labelBn: "লাইটিং", image: "/images/mall/cat_h_lighting.webp", href: "/category/home" },
    ],
  },
];

const QUAD_ROW_2: QuadCardConfig[] = [
  {
    titleEn: "Beauty & Glow Essentials",
    titleBn: "বিউটি ও স্কিনকেয়ার",
    href: "/category/beauty",
    items: [
      { labelEn: "Skincare", labelBn: "স্কিনকেয়ার", image: "/images/mall/cat_b_skincare.webp", href: "/category/beauty" },
      { labelEn: "Makeup", labelBn: "মেকআপ", image: "/images/mall/cat_b_makeup.webp", href: "/category/beauty" },
      { labelEn: "Perfumes", labelBn: "পারফিউম", image: "/images/mall/cat_b_perfume.webp", href: "/category/beauty" },
      { labelEn: "Serums", labelBn: "সিরাম", image: "/images/mall/cat_b_serum.webp", href: "/category/beauty" },
    ],
  },
  {
    titleEn: "Bags, Shoes & Jewellery",
    titleBn: "ব্যাগ, জুতা ও গহনা",
    href: "/category/bags",
    items: [
      { labelEn: "Handbags", labelBn: "হ্যান্ডব্যাগ", image: "/images/mall/cat_bg_handbag.webp", href: "/category/bags" },
      { labelEn: "Sneakers", labelBn: "স্নিকার্স", image: "/images/mall/cat_s_sneakers.webp", href: "/category/shoes" },
      { labelEn: "Necklaces", labelBn: "নেকলেস", image: "/images/mall/cat_j_necklace.webp", href: "/category/jewellery" },
      { labelEn: "Watches", labelBn: "ঘড়ি", image: "/images/mall/cat_j_watch.webp", href: "/category/jewellery" },
    ],
  },
  {
    titleEn: "Best-Selling Combo Packs",
    titleBn: "সেরা ভ্যালু কম্বো প্যাক",
    href: "/combos",
    items: [
      { labelEn: "Men Combo", labelBn: "মেন কম্বো", image: "/images/mall/cat_combo_man.webp", href: "/combos" },
      { labelEn: "Women Combo", labelBn: "ওমেন কম্বো", image: "/images/mall/cat_combo_woman.webp", href: "/combos" },
      { labelEn: "Couple Combo", labelBn: "কাপল কম্বো", image: "/images/mall/cat_combo_couple.webp", href: "/combos" },
      { labelEn: "Gift Box", labelBn: "গিফট বক্স", image: "/images/mall/cat_combo_gifts.webp", href: "/combos" },
    ],
  },
  {
    titleEn: "Kids, Mobile & Daily Needs",
    titleBn: "কিডস, মোবাইল ও অন্যান্য",
    href: "/category/kids",
    items: [
      { labelEn: "Smartphones", labelBn: "স্মার্টফোন", image: "/images/mall/cat_m_smartphone.jpg", href: "/category/mobile" },
      { labelEn: "TWS & Audio", labelBn: "টিডব্লিউএস", image: "/images/mall/cat_m_tws.jpg", href: "/category/mobile" },
      { labelEn: "Toys & Kids", labelBn: "খেলনা", image: "/images/mall/cat_k_toys.webp", href: "/category/kids" },
      { labelEn: "Gifts & Decor", labelBn: "গিফটস", image: "/images/mall/cat_g_box.webp", href: "/category/gifts" },
    ],
  },
];

// Ultra-Lightweight 5-Slide Hero Card (Only 1 Active <img> in DOM — Billion-User Scale)
const HeroSlideCard = memo(function HeroSlideCard({
  card,
  cardIndex,
  globalTick,
  lang,
}: {
  card: Extract<HeroCard, { type: "slides" }>;
  cardIndex: number;
  globalTick: number;
  lang: string;
}) {
  const [manualOffset, setManualOffset] = useState<number | null>(null);
  const total = card.slides.length;
  // Staggered offset so cards don't all swap on the same frame
  const autoIdx = (globalTick + cardIndex) % total;
  const activeIdx = manualOffset !== null ? manualOffset % total : autoIdx;
  const activeSrc = card.slides[activeIdx] ?? card.slides[0];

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
      className={`group relative flex h-[375px] w-[calc((100vw-88px)/5.15)] min-w-[245px] shrink-0 flex-col justify-between overflow-hidden rounded-lg p-4 shadow-sm ${card.bg} ${card.textColor}`}
    >
      <div className="relative z-10">
        <div className="text-[12px] font-medium opacity-90">
          {lang === "bn" ? card.eyebrowBn : card.eyebrowEn}
        </div>
        <h2 className="mt-0.5 text-[22px] font-extrabold leading-[1.15]">
          {lang === "bn" ? card.titleBn : card.titleEn}
        </h2>
      </div>

      <div className="relative mt-3 flex-1 w-full overflow-hidden rounded-md bg-white/15 backdrop-blur-[1px]">
        <LazyWebPImage
          src={activeSrc} fallbackEmoji=""
          alt={card.titleEn}
          fill
          priority={cardIndex < 5 && activeIdx === 0}
          sizes="280px"
          className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Hover Mini Controls for 5 Slides */}
        <button
          type="button"
          aria-label="Previous slide"
          onClick={(e) => step(-1, e)}
          className="absolute left-1.5 top-1/2 z-10 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 hover:bg-black/75 transition"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={(e) => step(1, e)}
          className="absolute right-1.5 top-1/2 z-10 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 hover:bg-black/75 transition"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* 5-Dot Indicator Bar */}
        <div className="absolute bottom-2 left-1/2 z-10 -translate-x-1/2 flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 backdrop-blur-[2px]">
          {card.slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setManualOffset(idx);
              }}
              className={`h-1.5 rounded-full transition-all ${
                activeIdx === idx ? "w-3.5 bg-white" : "w-1.5 bg-white/55 hover:bg-white/85"
              }`}
            />
          ))}
        </div>
      </div>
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
}: {
  title: string;
  href: string;
  bgClass: string;
  leadImage: string;
  leadLabel: string;
  products: MallProduct[];
}) {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 680, behavior: "smooth" });
  };

  if (!products || products.length === 0) return null;

  return (
    <section className={`relative rounded-md p-3.5 shadow-sm ${bgClass}`}>
      <div className="mb-2.5 flex items-center justify-between">
        <Link
          href={href}
          className="group inline-flex items-center gap-1 text-[19px] font-extrabold text-gray-950 hover:underline"
        >
          <span>{title}</span>
          <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
        </Link>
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
            className="relative w-[185px] shrink-0 overflow-hidden rounded-md bg-white/90 shadow-sm group"
          >
            <LazyWebPImage
              src={leadImage}
              alt={leadLabel}
              fill
              sizes="190px"
              className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-[1.03]"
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
                className="flex w-[185px] shrink-0 flex-col rounded-md bg-white p-2.5 shadow-sm hover:shadow-md transition group"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded bg-gray-50">
                  <LazyWebPImage
                    src={p.imageUrl}
                    alt={p.title}
                    fill
                    sizes="190px"
                    className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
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
}: {
  cards: QuadCardConfig[];
}) {
  const { lang } = useTranslation();

  return (
    <section className="grid grid-cols-4 gap-3.5">
      {cards.map((card) => (
        <div
          key={card.titleEn}
          className="flex flex-col rounded-md bg-white p-4 shadow-sm"
        >
          <Link
            href={card.href}
            className="mb-3 flex items-start justify-between gap-2 text-[17px] font-extrabold leading-snug text-gray-900 hover:text-brand-red transition"
          >
            <span>{lang === "bn" ? card.titleBn : card.titleEn}</span>
            <ChevronRight className="h-5 w-5 shrink-0 text-gray-600 mt-0.5" />
          </Link>
          <div className="grid grid-cols-2 gap-2.5 flex-1">
            {card.items.map((item) => (
              <Link
                key={item.labelEn}
                href={item.href}
                className="group flex flex-col"
              >
                <div className="relative aspect-[1.08] w-full overflow-hidden rounded bg-gray-100">
                  <LazyWebPImage
                    src={item.image}
                    alt={item.labelEn}
                    fill
                    sizes="200px"
                    className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="mt-1.5 text-xs font-semibold text-gray-800 group-hover:text-brand-red truncate">
                  {lang === "bn" ? item.labelBn : item.labelEn}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
});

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
}) {
  const { lang, label, t, pick } = useTranslation();
  const heroRef = useRef<HTMLDivElement>(null);

  // Single shared ticker across the entire shelf (zero extra timer overhead, pauses when hidden/hovered)
  const [heroTick, setHeroTick] = useState(0);
  const [shelfPaused, setShelfPaused] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const flashEndMs = flashSale?.endsAt ? new Date(flashSale.endsAt).getTime() : null;
  const comboProducts = products.filter((p) => p.isCombo);
  const copyCoupon = (code: string) => { navigator.clipboard?.writeText(code).catch(() => {}); setCopiedCode(code); setTimeout(() => setCopiedCode(null), 1600); };

  useEffect(() => {
    if (shelfPaused) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setHeroTick((prev) => (prev + 1) % 100);
    }, 3800);
    return () => window.clearInterval(id);
  }, [shelfPaused]);

  const scrollHero = (dir: number) => {
    heroRef.current?.scrollBy({ left: dir * 640, behavior: "smooth" });
  };

  const dealProducts =
    flashSale && flashSale.products.length > 0 ? flashSale.products : products;
  const herProducts = [...products].reverse();
  const techProducts = products.slice(2).concat(products.slice(0, 2));
  const himProducts = products.slice(4).concat(products.slice(0, 4));

  return (
    <div className="hidden lg:block bg-[#E3E6E6] pb-8 w-full">
      {(freeDeliveryThreshold > 0 || promoTickerText) && (
        <div className="bg-emerald-950 text-white px-5 py-1.5 flex items-center justify-between text-xs border-b border-emerald-900">
          <div className="flex items-center gap-2 font-semibold">
            <Truck className="h-4 w-4 text-amber-300" />
            <span>{freeDeliveryThreshold > 0 ? pick(`FREE Delivery on Ekanno orders ${formatTaka(freeDeliveryThreshold)}+ across Bangladesh!`, `${formatTaka(freeDeliveryThreshold)}+ অর্ডারে সারা বাংলাদেশে ফ্রি ডেলিভারি!`) : promoTickerText}</span>
          </div>
          {promoTickerText && <span className="rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-bold text-amber-300">{promoTickerText}</span>}
        </div>
      )}
      <div className="w-full px-3.5 pt-3 space-y-4">
        {/* Exact Amazon 5.2-Card Hero Banner Shelf — 15 Categories + Deals, 5 Slides Each */}
        <section
          className="relative group/hero"
          onMouseEnter={() => setShelfPaused(true)}
          onMouseLeave={() => setShelfPaused(false)}
        >
          <button
            type="button"
            onClick={() => scrollHero(-1)}
            aria-label="Previous categories"
            className="absolute left-0 top-1/2 z-20 -translate-y-1/2 flex h-20 w-10 items-center justify-center rounded-r-md bg-white/95 text-gray-800 shadow-lg opacity-0 group-hover/hero:opacity-100 hover:bg-white transition"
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
                  className={`flex h-[375px] w-[calc((100vw-88px)/5.15)] min-w-[245px] shrink-0 flex-col justify-between rounded-lg p-4 shadow-sm ${card.bg} ${card.textColor}`}
                >
                  <Link
                    href={card.href}
                    className="text-[22px] font-extrabold leading-[1.15] hover:underline"
                  >
                    {lang === "bn" ? card.titleBn : card.titleEn}
                  </Link>
                  <div className="grid grid-cols-2 gap-2.5 mt-2">
                    {(card.slideSets[heroTick % card.slideSets.length] ?? []).map((m) => (
                      <Link
                        key={m.label}
                        href={m.href}
                        className="relative aspect-square overflow-hidden rounded-md bg-white p-1 shadow-sm hover:scale-[1.03] transition"
                      >
                        <LazyWebPImage
                          src={m.image}
                          alt={m.label}
                          fill
                          priority={cardIndex < 5}
                          sizes="130px"
                          className="object-contain p-0.5 rounded"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <HeroSlideCard
                  key={card.id}
                  card={card}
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
            className="absolute right-0 top-1/2 z-20 -translate-y-1/2 flex h-20 w-10 items-center justify-center rounded-l-md bg-white/95 text-gray-800 shadow-lg hover:bg-white transition"
          >
            <ChevronRight className="h-7 w-7" />
          </button>
        </section>

        <section className="grid grid-cols-8 gap-2.5">
          {[
            { href: "/deals", icon: "🔥", title: pick("Mega Sale", "মেগা সেল"), sub: megaSale?.heroDiscount || pick("Hot Deals", "সেরা অফার"), cls: "from-[#881337] to-[#4C0519] text-white" },
            { href: "/wholesale", icon: "🏭", title: pick("Wholesale", "পাইকারি"), sub: pick("Factory Rate", "ফ্যাক্টরি দাম"), cls: "from-[#065F46] to-[#022C22] text-white" },
            { href: "/flash-deals", icon: "⚡", title: pick("Flash Deals", "ফ্ল্যাশ ডিল"), sub: pick("Limited Time", "সীমিত সময়"), cls: "from-[#991B1B] to-[#450A0A] text-white" },
            { href: "/combos", icon: "🎁", title: pick("Combo Zone", "কম্বো জোন"), sub: pick("Bundle Save", "বান্ডেল সাশ্রয়"), cls: "from-[#581C87] to-[#2E1065] text-white" },
            { href: "/top-rankings", icon: "🏆", title: pick("Top Rankings", "টপ র‍্যাংকিং"), sub: pick("Best Sellers", "সেরা বিক্রি"), cls: "from-[#1E3A8A] to-[#0F172A] text-white" },
            { href: "/trending", icon: "🎬", title: pick("Trending Reels", "রিলস ভিডিও"), sub: pick("Watch & Shop", "দেখে কিনুন"), cls: "from-[#BE123C] to-[#18181B] text-white" },
            { href: "/shop", icon: "🏪", title: pick("Official Stores", "অফিসিয়াল শপ"), sub: pick("Verified", "ভেরিফাইড"), cls: "from-[#0F766E] to-[#134E4A] text-white" },
            { href: "/account/coupons", icon: "🎟️", title: pick("Coupons", "কুপন"), sub: pick("Collect Now", "সংগ্রহ করুন"), cls: "from-[#B45309] to-[#451A03] text-white" },
          ].map((hub) => (
            <Link key={hub.href} href={hub.href} className={`rounded-lg bg-gradient-to-br ${hub.cls} p-3 shadow-sm hover:opacity-95 transition flex flex-col justify-between`}>
              <div className="text-xl">{hub.icon}</div>
              <div className="mt-1.5">
                <div className="text-xs font-extrabold leading-tight truncate">{hub.title}</div>
                <div className="text-[10px] opacity-85 truncate">{hub.sub}</div>
              </div>
            </Link>
          ))}
        </section>

        {promoBanners.length > 0 && (
          <section className="grid grid-cols-2 xl:grid-cols-3 gap-3.5">
            {promoBanners.slice(0, 3).map((pb) => {
              const href = desktopPromoHref(pb.link_type, pb.link_value);
              const external = href.startsWith("https://");
              return (
                <Link key={pb.id} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="group relative h-36 overflow-hidden rounded-lg bg-zinc-900 shadow-sm border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pb.image_url} alt={pb.title ?? "Promo"} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                  {pb.countdown_to_ms && (
                    <div className="absolute top-2.5 right-2.5 rounded-full bg-black/80 px-3 py-1 text-xs text-amber-300 flex items-center gap-1.5">
                      <span>{pb.countdown_label || pick("Ends in", "শেষ হতে বাকি")}</span>
                      <DesktopCountdown targetMs={pb.countdown_to_ms} />
                    </div>
                  )}
                </Link>
              );
            })}
          </section>
        )}

        {coupons.length > 0 && (
          <section className="rounded-md bg-white p-3.5 shadow-sm">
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

        {flashEndMs && (
          <div className="flex items-center justify-between rounded-md bg-gradient-to-r from-[#880E4F] to-[#C2185B] px-4 py-2.5 text-white shadow-sm">
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <Zap className="h-4 w-4 fill-amber-300 text-amber-300" />
              <span>{flashSale?.title || pick("Flash Deals Live Now", "ফ্ল্যাশ ডিলস চলছে")}</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="rounded-full bg-black/40 px-3 py-1 text-amber-300"><DesktopCountdown targetMs={flashEndMs} /></span>
              <Link href="/flash-deals" className="rounded-full bg-white px-3 py-1 font-bold text-gray-900">{pick("Shop Flash Deals ›", "ফ্ল্যাশ ডিল দেখুন ›")}</Link>
            </div>
          </div>
        )}

        <AmazonColoredRail
          title={
            flashSale?.title
              ? flashSale.title
              : pick("Hot Deals & Finds", "হট ডিল ও সেরা অফার")
          }
          href="/deals"
          bgClass="bg-[#56B194]"
          leadImage="/images/mall/flash_deals.webp"
          leadLabel={megaSale?.heroDiscount ? `${megaSale.heroTitle} • ${megaSale.heroDiscount}` : pick("Flash & Hot Deals", "ফ্ল্যাশ ও হট ডিল")}
          products={dealProducts}
        />

        <AmazonQuadRow cards={QUAD_ROW_1} />

        <AmazonColoredRail
          title={pick("Our Top 100+ Picks for Her", "মেয়েদের জন্য সেরা ১০০+ কালেকশন")}
          href="/category/woman"
          bgClass="bg-[#F472B6]"
          leadImage="/images/mall/banner_woman_2.webp"
          leadLabel={pick("Woman Fashion & Saree", "ওমেন ফ্যাশন ও শাড়ি")}
          products={herProducts}
        />

        <AmazonColoredRail
          title={pick("Top Electronics & Smart Gadgets", "সেরা ইলেকট্রনিক্স ও স্মার্ট গ্যাজেট")}
          href="/category/electronics"
          bgClass="bg-[#489A80]"
          leadImage="/images/mall/banner_electronics_1.webp"
          leadLabel={pick("Smart Tech Deals", "স্মার্ট টেক ডিলস")}
          products={techProducts}
        />

        <AmazonQuadRow cards={QUAD_ROW_2} />

        <AmazonColoredRail
          title={pick("Our Top 100+ Picks for Him", "ছেলেদের জন্য সেরা ১০০+ কালেকশন")}
          href="/category/man"
          bgClass="bg-[#5BB398]"
          leadImage="/images/mall/banner_man_1.webp"
          leadLabel={pick("Men's Panjabi & Shirts", "পাঞ্জাবি, শার্ট ও টি-শার্ট")}
          products={himProducts}
        />

        {wholesale.length > 0 && (
          <section className="rounded-md bg-[#065F46] p-4 text-white shadow-sm">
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
                <Link key={w.id} href={`/wholesale/${w.id}`} className="w-[185px] shrink-0 rounded-md bg-white p-2.5 text-gray-900 shadow-sm hover:shadow-md transition">
                  <div className="relative aspect-square w-full overflow-hidden rounded bg-gray-50">
                    <LazyWebPImage src={w.image_url} alt={w.title} fill sizes="190px" className="object-contain p-1" />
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

        {shops.length > 0 && (
          <section className="rounded-md bg-white p-4 shadow-sm">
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
          <section className="rounded-md bg-white p-3.5 shadow-sm">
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

        <section className="rounded-md bg-white p-4 shadow-sm">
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
