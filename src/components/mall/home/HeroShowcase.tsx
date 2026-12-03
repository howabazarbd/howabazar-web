"use client";
import Link from "next/link";
import { Truck, Zap, Gift, Store, ShieldCheck } from "lucide-react";
import { useTranslation } from "@/core/i18n/useTranslation";
import type { MallTab } from "@/core/domain/mall/Category";

export function HeroShowcase({ tabs }: { tabs: MallTab[] }) {
  const { label, pick } = useTranslation();
  return (
    <section className="hidden lg:block bg-white border-b border-gray-200">
      <div className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto no-scrollbar px-4 py-2.5 border-b border-gray-100 text-[13px] font-semibold text-gray-800">
        {tabs.map((tab) => (
          <Link key={tab.slug} href={tab.slug === "all" ? "/category/all" : `/category/${tab.slug}`} className="whitespace-nowrap hover:text-brand-red transition">{label(tab.title, tab.slug)}</Link>
        ))}
      </div>
      <div className="mx-auto grid max-w-[1440px] grid-cols-5 gap-3 px-4 py-4">
        <Link href="/deals" className="col-span-2 flex flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-red via-rose-600 to-orange-500 p-6 text-white shadow-sm hover:shadow-md transition">
          <div>
            <span className="inline-block rounded-full bg-amber-300 px-3 py-0.5 text-[11px] font-black text-gray-900">{pick("KUSHTIA & BANGLADESH", "কুষ্টিয়া ও বাংলাদেশ")}</span>
            <h1 className="mt-3 text-3xl font-black leading-tight">{pick("Mega Festival Sale!", "মেগা ফেস্টিভাল সেল!")}</h1>
            <p className="mt-1.5 text-sm text-white/90">{pick("Up to 70% OFF on Fashion, Electronics & Super Combos", "ফ্যাশন, ইলেকট্রনিক্স ও সুপার কম্বোতে ৭০% পর্যন্ত ছাড়")}</p>
          </div>
          <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-extrabold text-brand-red"><Zap className="h-4 w-4" />{pick("Shop Deals Now →", "এখনই কিনুন →")}</div>
        </Link>
        <Link href="/combos" className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-violet-700 to-purple-500 p-5 text-white hover:shadow-md transition">
          <div><Gift className="h-8 w-8 text-amber-300" /><h2 className="mt-3 text-lg font-extrabold leading-snug">{pick("Super Combo Zone", "সুপার কম্বো জোন")}</h2><p className="mt-1 text-xs text-white/85">{pick("Bundle & save up to ৳3,000", "বান্ডেলে ৩,০০০৳ পর্যন্ত সাশ্রয়")}</p></div>
          <span className="mt-4 text-xs font-bold text-amber-300">{pick("Explore Combos ›", "সব কম্বো দেখুন ›")}</span>
        </Link>
        <Link href="/shop" className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-300 p-5 text-gray-900 hover:shadow-md transition">
          <div><Truck className="h-8 w-8 text-gray-900" /><h2 className="mt-3 text-lg font-extrabold leading-snug">{pick("Express Delivery", "এক্সপ্রেস ডেলিভারি")}</h2><p className="mt-1 text-xs text-gray-800">{pick("Same-day in Kushtia • Fast COD nationwide", "কুষ্টিয়ায় সেম-ডে • সারাদেশে ক্যাশ অন ডেলিভারি")}</p></div>
          <span className="mt-4 text-xs font-extrabold underline">{pick("Browse Local Shops ›", "দোকানগুলো দেখুন ›")}</span>
        </Link>
        
      </div>
    </section>
  );
}