"use client";
import Link from "next/link";
import { useTranslation } from "@/core/i18n/useTranslation";

export function CategoryQuadGrid() {
  const { pick } = useTranslation();
  const quads = [
    { title: pick("Score top Electronics", "সেরা ইলেকট্রনিক্স"), href: "/category/electronics", items: [{ name: pick("Smart Watches", "স্মার্ট ওয়াচ"), emoji: "⌚", slug: "electronics" }, { name: pick("Earbuds", "ইয়ারবাডস"), emoji: "🎧", slug: "electronics" }, { name: pick("Mobile Cases", "মোবাইল কভার"), emoji: "📱", slug: "mobile" }, { name: pick("Accessories", "এক্সেসরিজ"), emoji: "🔌", slug: "mobile" }] },
    { title: pick("Apparel & Fashion", "পোশাক ও ফ্যাশন"), href: "/category/woman", items: [{ name: pick("Woman", "মহিলা"), emoji: "👗", slug: "woman" }, { name: pick("Man", "পুরুষ"), emoji: "👔", slug: "man" }, { name: pick("Kids", "শিশু"), emoji: "🧸", slug: "kids" }, { name: pick("Shoes", "জুতা"), emoji: "👟", slug: "shoes" }] },
    { title: pick("Beauty & Self Care", "বিউটি ও স্কিন কেয়ার"), href: "/category/beauty", items: [{ name: pick("Skincare", "স্কিনকেয়ার"), emoji: "🧴", slug: "beauty" }, { name: pick("Makeup", "মেকআপ"), emoji: "💄", slug: "beauty" }, { name: pick("Jewellery", "জুয়েলারি"), emoji: "💍", slug: "jewellery" }, { name: pick("Bags", "ব্যাগ"), emoji: "👜", slug: "bags" }] },
    { title: pick("Home & Super Combos", "হোম ও সুপার কম্বো"), href: "/combos", items: [{ name: pick("Home Living", "হোম লিভিং"), emoji: "🏠", slug: "home" }, { name: pick("Combo Packs", "কম্বো প্যাক"), emoji: "🎁", slug: "combo" }, { name: pick("Sports", "খেলাধুলা"), emoji: "⚽", slug: "sports" }, { name: pick("Gifts", "উপহার"), emoji: "🎀", slug: "gifts" }] },
  ];
  return (
    <section className="hidden lg:block mx-auto max-w-[1440px] px-4 mt-5">
      <div className="grid grid-cols-4 gap-4">
        {quads.map((q) => (
          <div key={q.title} className="flex flex-col rounded-2xl bg-white p-4 border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-3"><h3 className="text-base font-extrabold text-gray-900">{q.title}</h3><Link href={q.href} className="text-xs font-bold text-brand-red hover:underline">›</Link></div>
            <div className="grid grid-cols-2 gap-2.5 flex-1">
              {q.items.map((item) => (
                <Link key={item.name} href={item.slug === "combo" ? "/combos" : `/category/${item.slug}`} className="group flex flex-col items-center justify-center rounded-xl bg-gray-50 p-3 hover:bg-brand-redSoft/50 transition">
                  <span className="text-3xl mb-1.5 group-hover:scale-110 transition">{item.emoji}</span>
                  <span className="text-xs font-semibold text-gray-800 text-center">{item.name}</span>
                </Link>
              ))}
            </div>
            <Link href={q.href} className="mt-3 text-xs font-bold text-blue-700 hover:underline">{pick("See more", "আরও দেখুন")}</Link>
          </div>
        ))}
      </div>
    </section>
  );
}