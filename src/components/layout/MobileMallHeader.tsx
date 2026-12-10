"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Mail, Search, Heart, ShoppingCart } from "lucide-react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { useCartStore } from "@/state/useCartStore";
import { useWishlistStore } from "@/state/useWishlistStore";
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
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const wishCount = useWishlistStore((s) => s.items.length);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 90);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const baseColor = headerColorFor(selectedSlug);
  const solid = !overlay || scrolled;

  return (
    <header
      className={`lg:hidden ${overlay ? "fixed" : "sticky"} top-0 left-0 right-0 z-40 transition-colors duration-200`}
      style={{
        background: solid
          ? "#FFF1F3"
          : `linear-gradient(to bottom, rgba(0,0,0,0.55), ${baseColor}B8, transparent)`,
        color: solid ? "#111111" : "#FFFFFF",
      }}
    >
      <div className="flex w-full items-center gap-1 px-2 pt-1.5 pb-1">
        <Link href="/account/messages" className="p-1 rounded-full shrink-0" aria-label="Messages">
          <Mail className="h-[19px] w-[19px]" />
        </Link>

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
          className={`rounded px-1.5 py-1 text-[10px] font-extrabold shrink-0 ${
            solid ? "bg-gray-200 text-gray-900" : "bg-white/20 text-white"
          }`}
        >
          {lang === "en" ? "BN" : "EN"}
        </button>

        <div className="shrink-0">
          <NotificationBell variant="mobile" solid={solid} />
        </div>

        <Link href="/account/wishlist" className="relative p-1 shrink-0" aria-label="Wishlist">
          <Heart className="h-[19px] w-[19px]" />
          {wishCount > 0 && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-brand-red" />}
        </Link>

        <Link href="/cart" className="relative p-1 pr-1.5 shrink-0" aria-label="Cart">
          <ShoppingCart className="h-[19px] w-[19px]" />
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
  );
}