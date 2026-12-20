"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin, Search, Heart, Bell, PlusCircle } from "lucide-react";
import type { MarketAd, MarketCategory } from "@/infrastructure/supabase/repositories/SupabaseMarketRepo";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";
import { BD_DIVISIONS, KUSHTIA_UPAZILAS, districtsForDivision } from "@/core/config/regions";

const MARKET_BANNERS = ["drawable:banner_1", "drawable:banner_2", "drawable:banner_3", "drawable:banner_4", "drawable:banner_5"];

export function MarketHomeView({ categories, ads }: { categories: MarketCategory[]; ads: MarketAd[] }) {
  const { lang, pick } = useTranslation();
  const [bannerIdx, setBannerIdx] = useState(0);
  const [locationFilter, setLocationFilter] = useState<string>("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const id = setInterval(() => setBannerIdx((i) => (i + 1) % MARKET_BANNERS.length), 3800);
    return () => clearInterval(id);
  }, []);

  const filteredAds = ads.filter((a) => {
    const locOk = !locationFilter || a.location.toLowerCase().includes(locationFilter.toLowerCase());
    const qOk = !query.trim() || a.title.toLowerCase().includes(query.trim().toLowerCase());
    return locOk && qOk;
  });

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-16 lg:pb-10">
      {/* Exact Android HomeScreen.kt Banner + Floating Search Pill */}
      <div className="mx-auto max-w-[1280px]">
        <div className="relative aspect-[16/9] lg:aspect-[3/1] w-full overflow-hidden bg-sky-900 lg:rounded-b-2xl">
          <LazyWebPImage src={MARKET_BANNERS[bannerIdx]} alt="Ekanno Market" fallbackEmoji="" fill priority className="object-cover" />
          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white/50 backdrop-blur px-2 py-1">
            <Link href="/account" className="p-1 text-blue-700"><Bell className="h-4 w-4" /></Link>
            <Link href="/account/wishlist" className="p-1 text-blue-700"><Heart className="h-4 w-4" /></Link>
          </div>
          <Link href="/" className="lg:hidden absolute top-3 right-3 rounded-full bg-brand-red px-3 py-1 text-[11px] font-extrabold text-white shadow">
            {pick("Ekanno ›", "একান্ন ›")}
          </Link>
        </div>

        {/* Floating Search & Location Card */}
        <div className="-mt-5 relative z-10 mx-3 lg:mx-auto lg:max-w-3xl">
          <div className="flex h-11 items-center rounded-full bg-white border border-blue-100 shadow-md px-3 gap-2">
            <Search className="h-4 w-4 text-gray-400 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={pick("Search bike, phone, land...", "কী খুঁজছেন? (বাইক, মোবাইল...)")}
              className="flex-1 text-xs sm:text-sm outline-none bg-transparent"
            />
            <div className="h-5 w-[1px] bg-gray-200" />
            <div className="flex items-center gap-1 shrink-0">
              <MapPin className="h-4 w-4 text-brand-red" />
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-gray-800 outline-none max-w-[110px]"
              >
                <option value="">{pick("Whole Country", "সারাদেশ")}</option>
                <optgroup label={pick("Kushtia Upazilas", "কুষ্টিয়ার উপজেলা")}>
                  {KUSHTIA_UPAZILAS.map((u) => (
                    <option key={u.id} value={u.nameEn}>{lang === "bn" ? u.nameBn : u.nameEn}</option>
                  ))}
                </optgroup>
                {BD_DIVISIONS.map((division) => (
                  <optgroup key={division.slug} label={lang === "bn" ? division.bn : division.en}>
                    {districtsForDivision(division.en).map((d) => (
                      <option key={d.en} value={d.en}>{lang === "bn" ? d.bn : d.en}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Exact Android CategoryGrid5Col */}
        <div className="px-2 lg:px-4 mt-4">
          <div className="grid grid-cols-5 lg:grid-cols-8 gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/market/category/${encodeURIComponent(cat.nameEn)}`}
                className="flex flex-col items-center p-1.5 rounded-xl hover:bg-white transition text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white shadow-sm p-2">
                  <div className="relative h-9 w-9">
                    <LazyWebPImage src={cat.iconUrl} alt={cat.nameEn} fill fallbackEmoji="📦" className="object-contain" />
                  </div>
                </div>
                <span className="mt-1.5 text-[10.5px] font-semibold text-gray-900 line-clamp-2 leading-tight">
                  {lang === "bn" ? cat.nameBn : cat.nameEn}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Ads */}
        <div className="px-3 lg:px-4 mt-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-extrabold text-[#0F3B68]">{pick("Recent Ads", "সাম্প্রতিক বিজ্ঞাপন")}</h2>
              <p className="text-[11px] text-gray-500">{pick("See the latest uploaded ads", "সদ্য প্রকাশিত বিজ্ঞাপনগুলো দেখুন")}</p>
            </div>
            <Link href="/market/post-ad" className="inline-flex items-center gap-1 rounded-full bg-brand-red px-3 py-1.5 text-xs font-bold text-white">
              <PlusCircle className="h-3.5 w-3.5" /> {pick("Post Ad", "বিজ্ঞাপন দিন")}
            </Link>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-5 gap-2.5">
            {filteredAds.map((ad) => (
              <Link key={ad.id} href={`/market/ad/${ad.id}`} className="overflow-hidden rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition">
                <div className="relative aspect-square w-full bg-gray-100">
                  <LazyWebPImage src={ad.images[0] ?? null} alt={ad.title} fill className="object-cover" />
                  <span className="absolute top-1.5 left-1.5 rounded bg-brand-red px-1.5 py-0.5 text-[9px] font-bold text-white">New</span>
                </div>
                <div className="p-2">
                  <h3 className="truncate text-xs font-semibold text-gray-900">{ad.title}</h3>
                  <div className="mt-0.5 text-xs font-extrabold text-brand-red">{formatTaka(ad.price)}</div>
                  <div className="mt-0.5 truncate text-[10px] text-gray-500">📍 {ad.location}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
