"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useTranslation } from "@/core/i18n/useTranslation";

const NAV_CATEGORIES = [
  { slug: "woman", en: "Woman", bn: "নারী" },
  { slug: "man", en: "Man", bn: "পুরুষ" },
  { slug: "kids", en: "Kids", bn: "কিডস" },
  { slug: "shoes", en: "Shoes", bn: "জুতা" },
  { slug: "bags", en: "Bags", bn: "ব্যাগ" },
  { slug: "jewellery", en: "Jewellery", bn: "গহনা" },
  { slug: "beauty", en: "Beauty", bn: "বিউটি" },
  { slug: "mobile", en: "Mobile", bn: "মোবাইল" },
  { slug: "electronics", en: "Electronics", bn: "ইলেকট্রনিক্স" },
  { slug: "home", en: "Home", bn: "হোম" },
  { slug: "sports", en: "Sports", bn: "স্পোর্টস" },
  { slug: "gifts", en: "Gifts", bn: "গিফটস" },
  { slug: "underwear", en: "Underwear", bn: "আন্ডারওয়্যার" },
  { slug: "others", en: "Others", bn: "অন্যান্য" },
];

export function DesktopSubNav() {
  const pathname = usePathname();
  const { lang, pick } = useTranslation();

  return (
    <nav className="hidden lg:block bg-[#195851] text-white">
      <div className="flex h-[39px] w-full items-center gap-0.5 px-3 text-[13px] font-medium overflow-x-auto no-scrollbar">
        <Link
          href="/category/all"
          className={`flex items-center gap-1 rounded-sm px-2 py-1 font-bold hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/category/all" ? "ring-1 ring-white" : ""
          }`}
        >
          <Menu className="h-4 w-4" />
          <span>{pick("All", "সব")}</span>
        </Link>

        <Link
          href="/deals"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/deals" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Today's Deals", "আজকের ডিলস")}
        </Link>

        <Link
          href="/flash-deals"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/flash-deals" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Flash Deals", "ফ্ল্যাশ ডিল")}
        </Link>

        <Link
          href="/combos"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/combos" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Combo Zone", "কম্বো জোন")}
        </Link>

        <Link
          href="/wholesale"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition font-bold text-emerald-200 ${
            pathname.startsWith("/wholesale") ? "ring-1 ring-white text-amber-300" : ""
          }`}
        >
          {pick("Wholesale", "পাইকারি")}
        </Link>

        <Link
          href="/top-rankings"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/top-rankings" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Top Rankings", "টপ র‍্যাংকিং")}
        </Link>

        <Link
          href="/trending"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/trending" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Reels", "রিলস")}
        </Link>

        <Link
          href="/shop"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname.startsWith("/shop") ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Stores", "দোকান")}
        </Link>

        <Link
          href="/account/coupons"
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/account/coupons" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Coupons", "কুপন")}
        </Link>

        {NAV_CATEGORIES.map((cat) => {
          const href = `/category/${cat.slug}`;
          const active = pathname === href;
          return (
            <Link
              key={cat.slug}
              href={href}
              className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition whitespace-nowrap ${
                active ? "ring-1 ring-white font-bold text-amber-300" : ""
              }`}
            >
              {lang === "bn" ? cat.bn : cat.en}
            </Link>
          );
        })}

        <div className="flex-1" />

        <Link
          href="/seller"
          className="rounded-sm px-2.5 py-1 text-[13px] font-bold text-amber-300 hover:ring-1 hover:ring-white shrink-0 transition"
        >
          {pick("Sell", "বিক্রি করুন")}
        </Link>
      </div>
    </nav>
  );
}