"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useEffect, useState } from "react";
import {
  MapPin,
  Search,
  ShoppingCart,
  Heart,
  Globe,
  ChevronDown,
  X,
  Mail,
} from "lucide-react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { KUSHTIA_UPAZILAS, BD_DIVISIONS, districtsForDivision } from "@/core/config/regions";
import { useAppPrefsStore } from "@/state/useAppPrefsStore";
import { useCartStore } from "@/state/useCartStore";
import { useWishlistStore } from "@/state/useWishlistStore";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { useSearchSuggestions, SuggestionDropdown } from "@/components/mall/search/SearchSuggestions";

const SEARCH_CATS = [
  { slug: "all", en: "All", bn: "সব" },
  { slug: "woman", en: "Woman", bn: "নারী" },
  { slug: "man", en: "Man", bn: "পুরুষ" },
  { slug: "kids", en: "Kids", bn: "কিডস" },
  { slug: "shoes", en: "Shoes", bn: "জুতা" },
  { slug: "bags", en: "Bags", bn: "ব্যাগ" },
  { slug: "jewellery", en: "Jewellery", bn: "গহনা" },
  { slug: "beauty", en: "Beauty", bn: "বিউটি" },
  { slug: "mobile", en: "Mobile", bn: "মোবাইল" },
  { slug: "electronics", en: "Electronics", bn: "ইলেকট্রনিক্স" },
  { slug: "home", en: "Home & Living", bn: "হোম ও লিভিং" },
  { slug: "sports", en: "Sports", bn: "স্পোর্টস" },
  { slug: "gifts", en: "Gifts", bn: "গিফটস" },
  { slug: "underwear", en: "Underwear", bn: "আন্ডারওয়্যার" },
  { slug: "combo", en: "Combo", bn: "কম্বো" },
  { slug: "others", en: "Others", bn: "অন্যান্য" },
];

const ANIMATED_HINTS_EN = [
  "Search Panjabi, Shirts & Men's Combo...",
  "Search Jamdani Saree, Kurti & Three-Piece...",
  "Search Smart Watch, Earbuds & Gadgets...",
  "Search Family Combo Packs (Up to 60% Off)...",
  "Search Korean Skincare, Serum & Perfume...",
  "Search Sneakers, Bags & Home Decor...",
];

const ANIMATED_HINTS_BN = [
  "পাঞ্জাবি, শার্ট ও মেনস কম্বো খুঁজুন...",
  "জামদানি শাড়ি, কুর্তি ও থ্রি-পিস খুঁজুন...",
  "স্মার্টওয়াচ, ইয়ারবাড ও গ্যাজেট খুঁজুন...",
  "ফ্যামিলি কম্বো প্যাক (৬০% পর্যন্ত ছাড়)...",
  "স্কিনকেয়ার, সিরাম ও পারফিউম খুঁজুন...",
];

const AnimatedSearchBar = memo(function AnimatedSearchBar() {
  const router = useRouter();
  const { lang } = useTranslation();
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [focused, setFocused] = useState(false);
  const suggestions = useSearchSuggestions(query, focused);

  const hints = lang === "bn" ? ANIMATED_HINTS_BN : ANIMATED_HINTS_EN;
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (focused || query.length > 0) return;
    const current = hints[phraseIdx % hints.length] ?? "";
    const delay = deleting ? 26 : charIdx >= current.length ? 1600 : 52;

    const timer = setTimeout(() => {
      if (!deleting) {
        if (charIdx < current.length) {
          setCharIdx((c) => c + 1);
        } else {
          setDeleting(true);
        }
      } else {
        if (charIdx > 0) {
          setCharIdx((c) => c - 1);
        } else {
          setDeleting(false);
          setPhraseIdx((p) => (p + 1) % hints.length);
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charIdx, deleting, phraseIdx, focused, query.length, hints]);

  const activeHint = hints[phraseIdx % hints.length] ?? "";
  const animatedPlaceholder =
    focused || query.length > 0
      ? lang === "bn"
        ? "পণ্য, কম্বো বা দোকান খুঁজুন..."
        : "Search Ekanno..."
      : `${activeHint.slice(0, charIdx)}|`;

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeSearchQuery(query, 60);
    const params = new URLSearchParams();
    if (clean) params.set("q", clean);
    if (catFilter !== "all") params.set("cat", catFilter);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <form
      onSubmit={onSearch}
      className="relative flex flex-1 h-[40px] rounded-[4px] bg-white focus-within:ring-[3px] focus-within:ring-[#FF9900]"
    >
      <select
        value={catFilter}
        onChange={(e) => setCatFilter(e.target.value)}
        aria-label="Category filter"
        className="bg-[#E6E6E6] px-2.5 text-xs font-medium text-[#555555] border-r border-[#CDCDCD] outline-none cursor-pointer hover:bg-[#D4D4D4] hover:text-black max-w-[130px]"
      >
        {SEARCH_CATS.map((c) => (
          <option key={c.slug} value={c.slug}>
            {lang === "bn" ? c.bn : c.en}
          </option>
        ))}
      </select>
      <input
        type="text"
        value={query}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={animatedPlaceholder}
        maxLength={80}
        className="flex-1 px-3 text-[14px] text-gray-900 placeholder:text-gray-500 outline-none"
      />
      <button
        type="submit"
        aria-label="Search"
        className="flex items-center justify-center bg-[#A91D7A] hover:bg-[#8E1565] px-3.5 text-white transition cursor-pointer"
      >
        <Search className="h-5 w-5" />
      </button>
      {focused && <SuggestionDropdown items={suggestions} onPick={(s) => router.push(s.href)} />}
    </form>
  );
});

export function DesktopHeader() {
  const { lang, setLang, t, pick } = useTranslation();
  const regionName = useAppPrefsStore((s) => s.regionName);
  const setRegionName = useAppPrefsStore((s) => s.setRegionName);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0)
  );
  const wishCount = useWishlistStore((s) => s.items.length);
  const [regionOpen, setRegionOpen] = useState(false);

  return (
    <>
      <header className="hidden lg:block bg-[#00453E] text-white sticky top-0 z-50">
        <div className="flex h-[60px] w-full items-center gap-2.5 px-4">
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 rounded-sm px-2 py-1 hover:ring-1 hover:ring-white transition"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ekanno-logo-white.svg"
              alt="Ekanno"
              width={166}
              height={30}
              className="h-[30px] w-auto"
            />
          </Link>

          <button
            type="button"
            onClick={() => setRegionOpen(true)}
            className="flex items-end gap-1 rounded-sm px-2 py-1.5 text-left hover:ring-1 hover:ring-white shrink-0 transition"
          >
            <MapPin className="h-4 w-4 text-white shrink-0 mb-0.5" />
            <div className="leading-tight">
              <div className="text-[11px] text-[#CCCCCC] font-normal">
                {t("deliverTo")}
              </div>
              <div className="text-[13px] font-bold text-white leading-tight">
                {regionName}
              </div>
            </div>
          </button>

          <AnimatedSearchBar />

          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "bn" : "en")}
            className="flex items-center gap-1 rounded-sm px-2 py-2.5 text-[13px] font-bold hover:ring-1 hover:ring-white shrink-0 transition"
          >
            <Globe className="h-4 w-4 text-amber-300" />
            <span>{lang === "en" ? "EN" : "বাংলা"}</span>
            <ChevronDown className="h-3 w-3 opacity-80" />
          </button>

          <Link
            href="/account"
            className="rounded-sm px-2 py-1.5 hover:ring-1 hover:ring-white shrink-0 leading-tight transition"
          >
            <div className="text-[11px] text-white/90 font-normal">
              {pick("Hello, sign in", "হ্যালো, সাইন ইন")}
            </div>
            <div className="flex items-center gap-0.5 text-[13px] font-bold">
              <span>{pick("Account & Lists", "অ্যাকাউন্ট")}</span>
              <ChevronDown className="h-3 w-3 opacity-80" />
            </div>
          </Link>

          <Link
            href="/account/orders"
            className="rounded-sm px-2 py-1.5 hover:ring-1 hover:ring-white shrink-0 leading-tight transition"
          >
            <div className="text-[11px] text-white/90 font-normal">
              {pick("Returns", "রিটার্ন")}
            </div>
            <div className="text-[13px] font-bold">
              {pick("& Orders", "ও অর্ডার")}
            </div>
          </Link>

          <Link
            href="/account/messages"
            aria-label="Messages"
            title={pick("Messages", "মেসেজ")}
            className="relative flex items-center justify-center rounded-sm p-2 hover:ring-1 hover:ring-white shrink-0 transition"
          >
            <Mail className="h-5 w-5" />
          </Link>

          <NotificationBell variant="desktop" />

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="relative flex items-center justify-center rounded-sm p-2 hover:ring-1 hover:ring-white shrink-0 transition"
          >
            <Heart className="h-5 w-5" />
            {wishCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF9900] px-1 text-[10px] font-black text-gray-900">
                {wishCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="flex items-end gap-1 rounded-sm px-2 py-1.5 hover:ring-1 hover:ring-white shrink-0 transition"
          >
            <div className="relative">
              <ShoppingCart className="h-7 w-7" />
              <span className="absolute -right-1 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF9900] px-1 text-[11px] font-black text-gray-900">
                {cartCount}
              </span>
            </div>
            <span className="text-[13px] font-bold mb-0.5">{t("cart")}</span>
          </Link>
        </div>
      </header>

      {regionOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-extrabold text-gray-900">
                {pick("Choose Delivery Location", "ডেলিভারি এলাকা বেছে নিন")}
              </h3>
              <button
                type="button"
                onClick={() => setRegionOpen(false)}
                className="rounded p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-red mb-2">
                {pick("Kushtia (Local Areas)", "কুষ্টিয়া (স্থানীয় এলাকা)")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {KUSHTIA_UPAZILAS.map((u) => {
                  const lbl = lang === "bn" ? u.nameBn : u.nameEn;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setRegionName(lbl);
                        setRegionOpen(false);
                      }}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                        regionName === lbl
                          ? "border-brand-red bg-brand-redSoft text-brand-red"
                          : "border-gray-200 hover:border-gray-300 text-gray-800"
                      }`}
                    >
                      📍 {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                {pick("All Bangladesh Divisions", "সারা বাংলাদেশ (বিভাগ)")}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BD_DIVISIONS.map((d) => {
                  const lbl = lang === "bn" ? d.bn : d.en;
                  return (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => {
                        setRegionName(lbl);
                        setRegionOpen(false);
                      }}
                      className="rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:border-brand-red hover:text-brand-red"
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
              <select
                value=""
                aria-label={pick("Choose your district", "আপনার জেলা বেছে নিন")}
                onChange={(e) => {
                  const district = districtsForDivision(
                    e.target.selectedOptions[0]?.dataset.division
                  ).find((d) => d.en === e.target.value);
                  if (!district) return;
                  setRegionName(lang === "bn" ? district.bn : district.en);
                  setRegionOpen(false);
                }}
                className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-800 outline-none hover:border-gray-300"
              >
                <option value="" disabled>
                  {pick("Choose your district (all 64 districts)", "আপনার জেলা বেছে নিন (সব ৬৪ জেলা)")}
                </option>
                {BD_DIVISIONS.map((division) => (
                  <optgroup key={division.slug} label={lang === "bn" ? division.bn : division.en}>
                    {districtsForDivision(division.en).map((d) => (
                      <option key={d.en} value={d.en} data-division={division.en}>
                        {lang === "bn" ? d.bn : d.en}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </>
  );
}