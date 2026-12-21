"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Mail, Search, Heart, ShoppingCart, MapPin, X } from "lucide-react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { useCartStore } from "@/state/useCartStore";
import { useWishlistStore } from "@/state/useWishlistStore";
import { useAppPrefsStore } from "@/state/useAppPrefsStore";
import { KUSHTIA_UPAZILAS, BD_DIVISIONS, districtsForDivision } from "@/core/config/regions";
import type { MallTab } from "@/core/domain/mall/Category";
import { NotificationBell } from "@/components/layout/NotificationBell";

function headerColorFor(slug: string): string {
  switch (slug) {
    case "man": return "#7B1E2B";
    case "woman": return "#B0245A";
    case "underwear": return "#881337";
    case "kids": return "#9A6B3F";
    case "shoes": return "#B91C1C";
    case "home": return "#9F1239";
    case "beauty": return "#831843";
    case "jewellery": return "#92400E";
    case "sports": return "#1E3A5F";
    case "bags": return "#581C87";
    case "electronics": return "#1E293B";
    case "gifts": return "#C2185B";
    default: return "#C8102E";
  }
}

export function MobileMallHeader({
  tabs = [],
  selectedSlug = "all",
  onSelectTab,
  overlay = true,
}: {
  tabs?: MallTab[];
  selectedSlug?: string;
  onSelectTab?: (slug: string) => void;
  overlay?: boolean;
}) {
  const router = useRouter();
  const { lang, setLang, label, pick } = useTranslation();
  const regionName = useAppPrefsStore((s) => s.regionName);
  const setRegionName = useAppPrefsStore((s) => s.setRegionName);
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const wishCount = useWishlistStore((s) => s.items.length);
  const [scrolled, setScrolled] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 90);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const baseColor = headerColorFor(selectedSlug);
  const solid = !overlay || scrolled;

  return (
    <>
      <header
        className={`lg:hidden ${overlay ? "fixed" : "sticky"} top-0 left-0 right-0 z-40 transition-colors duration-200`}
        style={{
          background: solid
            ? "#FFF1F3"
            : `linear-gradient(to bottom, rgba(0,0,0,0.55), ${baseColor}B8, transparent)`,
          color: solid ? "#111111" : "#FFFFFF",
        }}
      >
        <div className="flex w-full items-center gap-0.5 px-1.5 pt-2 pb-1">
          <Link href="/" className="flex h-8 w-8 shrink-0 items-center justify-center" aria-label="Ekanno home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ekanno-icon-white.svg" alt="Ekanno" width={32} height={32} className="h-8 w-8" />
          </Link>
          <Link href="/account/messages" className="flex h-8 w-7 shrink-0 items-center justify-center rounded-full" aria-label="Messages">
            <Mail className="h-[18px] w-[18px]" />
          </Link>

          <button
            type="button"
            onClick={() => setRegionOpen(true)}
            aria-label={pick("Delivery location", "ডেলিভারি এলাকা")}
            className={`flex h-7 items-center gap-0.5 rounded px-1.5 text-[10px] font-bold shrink-0 max-w-[64px] ${
              solid ? "bg-white text-gray-900 border border-gray-300" : "bg-black/30 text-white"
            }`}
          >
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{regionName}</span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/search")}
            className={`flex flex-1 min-w-0 h-8 items-center gap-1 rounded bg-white pl-2 pr-0.5 text-left border ${
              solid ? "border-gray-900" : "border-transparent"
            }`}
          >
            <span className="flex-1 min-w-0 truncate text-[11px] text-gray-500">
              {pick("Three-Piece, Saree & Fashion", "কী খুঁজছেন?")}
            </span>
            <span
              className="flex h-6 w-7 shrink-0 items-center justify-center rounded text-white"
              style={{ backgroundColor: solid ? "#111111" : baseColor }}
            >
              <Search className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "bn" : "en")}
            className={`flex h-8 shrink-0 items-center rounded px-1.5 text-[10px] font-extrabold ${
              solid ? "bg-gray-200 text-gray-900" : "bg-white/20 text-white"
            }`}
          >
            {lang === "en" ? "BN" : "EN"}
          </button>

          <NotificationBell variant="mobile" solid={solid} />

          <Link href="/account/wishlist" className="relative flex h-8 w-7 shrink-0 items-center justify-center" aria-label="Wishlist">
            <Heart className="h-[18px] w-[18px]" />
            {wishCount > 0 && <span className="absolute right-0.5 top-1 h-2 w-2 rounded-full bg-brand-red" />}
          </Link>

          <Link href="/cart" className="relative flex h-8 w-8 shrink-0 items-center justify-center" aria-label="Cart">
            <ShoppingCart className="h-[18px] w-[18px]" />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-black text-gray-900">
                {cartCount > 99 ? "99" : cartCount}
              </span>
            )}
          </Link>
        </div>

        {tabs.length > 0 && (
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar px-3 pb-1">
            {tabs.map((tab) => {
              const active = tab.slug === selectedSlug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => onSelectTab?.(tab.slug)}
                  className="flex flex-col items-center shrink-0 pt-0.5"
                >
                  <span className={`text-[14px] whitespace-nowrap ${active ? "font-extrabold" : "font-semibold opacity-95"}`}>
                    {label(tab.title, tab.slug)}
                  </span>
                  <span
                    className="mt-0.5 h-[3px] w-5 rounded-full"
                    style={{ backgroundColor: active ? (solid ? "#111111" : "#FFFFFF") : "transparent" }}
                  />
                </button>
              );
            })}
          </div>
        )}
      </header>

      {regionOpen && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h3 className="text-sm font-extrabold text-gray-900">
                {pick("Choose Delivery Location", "ডেলিভারি এলাকা বেছে নিন")}
              </h3>
              <button type="button" onClick={() => setRegionOpen(false)} className="rounded p-1 hover:bg-gray-100">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <div className="mt-3">
              <p className="text-[11px] font-bold uppercase text-brand-red mb-2">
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
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold ${
                        regionName === lbl
                          ? "border-brand-red bg-brand-redSoft text-brand-red"
                          : "border-gray-200 text-gray-800"
                      }`}
                    >
                      📍 {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-3">
              <p className="text-[11px] font-bold uppercase text-gray-500 mb-2">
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
                      className="rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700"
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
                className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-800 outline-none"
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