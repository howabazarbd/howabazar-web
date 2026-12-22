"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Search,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Package,
  Check,
  Plus,
  Minus,
  X,
  Star,
  Store,
  Layers,
  Copy,
  Home,
  LayoutGrid,
  Ticket,
  Zap,
  ArrowLeft,
} from "lucide-react";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";
import {
  resolveTierUnitPrice,
  useWholesaleCartStore,
  type WholesaleTier,
} from "@/state/useWholesaleCartStore";

export interface WholesaleProductItem {
  id: string;
  vendor_id: string | null;
  store_name: string;
  category_id: string | null;
  title: string;
  image_url: string | null;
  retail_price: number;
  wholesale_price: number;
  wholesale_min_qty: number;
  wholesale_unit: string;
  wholesale_tiers: WholesaleTier[];
  wholesale_only: boolean;
  rating: number;
  sold_count: number;
  review_count: number;
  stock: number;
}

export interface WholesaleCouponItem {
  code: string;
  type: string;
  value: number;
  min_order: number;
}

const WS_CATEGORIES = [
  { slug: "all", en: "All Wholesale", bn: "সব পাইকারি" },
  { slug: "woman", en: "Women's", bn: "নারী" },
  { slug: "man", en: "Men's", bn: "পুরুষ" },
  { slug: "kids", en: "Kids", bn: "কিডস" },
  { slug: "electronics", en: "Electronics", bn: "ইলেকট্রনিক্স" },
  { slug: "mobile", en: "Mobile", bn: "মোবাইল" },
  { slug: "beauty", en: "Beauty", bn: "বিউটি" },
  { slug: "shoes", en: "Shoes", bn: "জুতা" },
  { slug: "bags", en: "Bags", bn: "ব্যাগ" },
  { slug: "home", en: "Home", bn: "হোম" },
];

export function WholesaleHubView({
  initialProducts,
  initialCoupons,
}: {
  initialProducts: WholesaleProductItem[];
  initialCoupons: WholesaleCouponItem[];
}) {
  const router = useRouter();
  const { pick } = useTranslation();
  const wsItems = useWholesaleCartStore((s) => s.items);
  const addWsItem = useWholesaleCartStore((s) => s.addItem);

  const wsCount = wsItems.reduce((sum, i) => sum + i.quantity, 0);

  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<"featured" | "price_low" | "price_high" | "popular">("featured");
  const [voucherTab, setVoucherTab] = useState<"all" | "percent" | "shipping">("all");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  // Quick Bulk Modal State
  const [activeProd, setActiveProd] = useState<WholesaleProductItem | null>(null);
  const [modalQty, setModalQty] = useState(5);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q) && !p.store_name.toLowerCase().includes(q)) {
        return false;
      }
      if (cat !== "all") {
        const c = (p.category_id ?? "").toLowerCase();
        if (c !== cat && !c.startsWith(`${cat}_`)) return false;
      }
      return true;
    });
    const sorted = [...list];
    if (sort === "price_low") return sorted.sort((a, b) => a.wholesale_price - b.wholesale_price);
    if (sort === "price_high") return sorted.sort((a, b) => b.wholesale_price - a.wholesale_price);
    if (sort === "popular") return sorted.sort((a, b) => b.sold_count - a.sold_count);
    return sorted;
  }, [initialProducts, query, cat, sort]);

  const shownCoupons = useMemo(() => {
    if (voucherTab === "percent") return initialCoupons.filter((c) => c.type === "percent");
    if (voucherTab === "shipping") return initialCoupons.filter((c) => c.type === "free_shipping");
    return initialCoupons;
  }, [initialCoupons, voucherTab]);

  const openModal = (p: WholesaleProductItem) => {
    setActiveProd(p);
    setModalQty(Math.max(1, p.wholesale_min_qty));
  };

  const quickAdd = (e: React.MouseEvent, p: WholesaleProductItem) => {
    e.stopPropagation();
    addWsItem({
      productId: p.id,
      variantId: null,
      title: p.title,
      imageUrl: p.image_url,
      storeName: p.store_name,
      unitLabel: p.wholesale_unit,
      baseWholesalePrice: p.wholesale_price,
      retailPrice: p.retail_price,
      minQty: p.wholesale_min_qty,
      maxQty: Math.max(p.wholesale_min_qty, p.stock || 500),
      tiers: p.wholesale_tiers ?? [],
      quantity: p.wholesale_min_qty,
      vendorId: p.vendor_id,
    });
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1400);
  };

  const addFromModal = (goCheckout: boolean) => {
    if (!activeProd) return;
    addWsItem({
      productId: activeProd.id,
      variantId: null,
      title: activeProd.title,
      imageUrl: activeProd.image_url,
      storeName: activeProd.store_name,
      unitLabel: activeProd.wholesale_unit,
      baseWholesalePrice: activeProd.wholesale_price,
      retailPrice: activeProd.retail_price,
      minQty: activeProd.wholesale_min_qty,
      maxQty: Math.max(activeProd.wholesale_min_qty, activeProd.stock || 500),
      tiers: activeProd.wholesale_tiers ?? [],
      quantity: modalQty,
      vendorId: activeProd.vendor_id,
    });
    setActiveProd(null);
    if (goCheckout) router.push("/wholesale/checkout");
    else {
      setAddedId(activeProd.id);
      setTimeout(() => setAddedId(null), 1400);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0FDF4]/60 pb-20 lg:pb-10">
      {/* ───── DISTINCT WHOLESALE TOP HEADER (Emerald & Magenta Daraz+Lazada Hybrid) ───── */}
      <div className="sticky top-0 lg:top-[60px] z-40 bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#047857] text-white shadow-md">
        <div className="mx-auto max-w-[1360px] px-3 lg:px-6 py-2.5 flex items-center gap-2">
          <Link href="/" aria-label="Back" className="shrink-0 text-white sm:hidden"><ArrowLeft className="h-5 w-5" /></Link>
          <Link href="/" className="shrink-0 hidden sm:flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 hover:bg-white/20">
            <Package className="h-4 w-4 text-amber-300" />
            <span className="text-xs lg:text-sm font-black tracking-tight">
              Ekanno <span className="text-amber-300">Wholesale</span>
            </span>
          </Link>

          <div className="flex-1 min-w-0 flex items-center rounded-lg bg-white pl-3 pr-1 h-10 text-gray-900">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={pick("Search factory wholesale...", "পাইকারি পণ্য খুঁজুন...")}
              className="flex-1 min-w-0 bg-transparent text-xs lg:text-sm outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="shrink-0 text-gray-400 px-1">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <span className="shrink-0 rounded-md bg-[#047857] px-3 py-2 text-xs font-extrabold text-white">{pick("Search", "খুঁজুন")}</span>
          </div>

          {/* SEPARATE WHOLESALE CART BUTTON */}
          <Link
            href="/wholesale/cart"
            className="relative flex items-center gap-1.5 rounded-lg text-white sm:bg-amber-400 sm:hover:bg-amber-300 sm:text-gray-950 px-1.5 sm:px-3 py-1.5 text-xs font-black shrink-0 sm:shadow"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">{pick("Bulk Cart", "পাইকারি কার্ট")}</span>
            <span className="absolute -right-1 -top-1 sm:static rounded-full bg-amber-400 sm:bg-[#064E3B] text-gray-950 sm:text-white px-1.5 py-0.5 text-[10px]">
              {wsCount}
            </span>
          </Link>
        </div>

        {/* Trust Strip (Lazada LazMart Style) */}
        <div className="bg-[#022C22]/80 px-3 py-1.5 text-[11px] font-semibold text-emerald-100 flex items-center justify-start lg:justify-center gap-4 lg:gap-8 overflow-x-auto no-scrollbar whitespace-nowrap">
          <span className="inline-flex items-center gap-1 shrink-0">
            <Layers className="h-3.5 w-3.5 text-amber-300" />
            {pick("Buy More, Save More Tiers", "বেশি পরিমাণে আরও কম দাম")}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            {pick("Admin-Approved Wholesalers Only", "শুধু অ্যাডমিন যাচাইকৃত পাইকার")}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Truck className="h-3.5 w-3.5 text-sky-300" />
            {pick("All-BD Bulk Courier Delivery", "সারা দেশে পাইকারি কুরিয়ার")}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-2.5 lg:px-6 pt-4 space-y-4">
        {/* ───── DESKTOP PC HERO BANNER (Amazon/Alibaba Style) ───── */}
        <section className="hidden lg:flex items-center justify-between gap-6 rounded-xl bg-gradient-to-r from-[#022C22] via-[#064E3B] to-[#047857] px-7 py-6 text-white shadow-sm">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded bg-amber-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950">EKANNO WHOLESALE</span>
              <span className="rounded border border-emerald-400/40 bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100">ALL 64 DISTRICTS</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              {pick("Direct Factory & Bulk Wholesale Marketplace", "সরাসরি কারখানা ও পাইকারি মার্কেটপ্লেস")}
            </h1>
            <p className="text-sm text-emerald-100">
              {pick("Tiered MOQ pricing • Verified manufacturers & bulk courier across Bangladesh", "বেশি পরিমাণে আরও কম দাম • যাচাইকৃত পাইকারি বিক্রেতা ও সারা দেশে কুরিয়ার")}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-center">
              <div className="text-lg font-black text-amber-300">{initialProducts.length}+</div>
              <div className="text-[11px] text-emerald-100 font-semibold">{pick("Bulk Products", "পাইকারি পণ্য")}</div>
            </div>
            <div className="rounded-xl bg-white text-slate-900 px-4 py-2.5 text-center">
              <div className="text-sm font-black text-[#047857]">MOQ</div>
              <div className="text-[11px] font-bold text-slate-600">{pick("Direct Rate", "সরাসরি রেট")}</div>
            </div>
          </div>
        </section>

        {/* ───── MOBILE APP HERO (lg:hidden only) ───── */}
        <section className="lg:hidden ek-tile overflow-hidden rounded-2xl bg-gradient-to-b from-[#065F46] to-[#047857] p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 whitespace-nowrap"><span className="text-[11px] sm:text-[13px] font-black text-amber-300">FACTORY SALE</span><span className="rounded bg-white px-1.5 py-0.5 text-[8px] sm:text-[9px] font-black text-gray-900">ALL BANGLADESH</span></div>
              <h1 className="mt-1 whitespace-nowrap text-[19px] leading-tight sm:text-2xl font-black text-white">DIRECT FACTORY RATE</h1>
              <p className="whitespace-nowrap text-[11px] sm:text-xs text-emerald-100">{pick("Direct Manufacturer Pricing", "সরাসরি কারখানা রেট")}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <span className="rounded-xl bg-white px-2.5 sm:px-3 py-2 text-center text-[10px] font-black text-emerald-800">MOQ<br /><span className="text-[12px] sm:text-[13px] text-gray-900">DIRECT</span></span>
              <span className="rounded-xl bg-amber-400 px-2.5 sm:px-3 py-2 text-center text-[10px] font-black text-gray-900">BULK<br /><span className="text-[14px] sm:text-[15px]">TIERS</span></span>
            </div>
          </div>
          {filtered.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {filtered.slice(0, 8).map((prod) => {
                const disc = prod.retail_price > prod.wholesale_price ? Math.round(((prod.retail_price - prod.wholesale_price) * 100) / prod.retail_price) : 0;
                return (
                <Link key={`hero_${prod.id}`} href={`/wholesale/${prod.id}`} className="ek-card w-[118px] shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
                  <div className="relative aspect-square bg-gray-100">
                    <LazyWebPImage src={prod.image_url} alt={prod.title} fill sizes="140px" className="object-cover" />
                    {disc > 0 && <span className="absolute left-0 top-0 rounded-br-lg bg-orange-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">-{disc}%</span>}
                  </div>
                  <div className="p-1.5">
                    <div className="flex items-stretch overflow-hidden rounded-md border border-emerald-700">
                      <span className="flex-1 bg-[#047857] px-1.5 py-1 text-[12px] font-extrabold text-white">{formatTaka(prod.wholesale_price)}</span>
                      <span className="flex items-center bg-white px-1.5 text-emerald-800"><ShoppingCart className="h-3.5 w-3.5" /></span>
                    </div>
                    {(prod.rating > 0 || prod.sold_count > 0) && <div className="mt-1 text-[9.5px] font-semibold text-gray-500">{prod.rating > 0 ? `★ ${prod.rating.toFixed(1)}` : ""}{prod.rating > 0 && prod.sold_count > 0 ? " | " : ""}{prod.sold_count > 0 ? `${formatCompactCount(prod.sold_count)} Sold` : ""}</div>}
                  </div>
                </Link>);})}
            </div>
          )}
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {[
              { href: "/wholesale", label: "BULK DEALS", btn: "HOT", bg: "bg-emerald-50", btnBg: "bg-[#064E3B]", labelCls: "text-emerald-900", Icon: Store },
              { href: "/flash-deals", label: "FLASH BULK", btn: "FLASH", bg: "bg-amber-50", btnBg: "bg-amber-800", labelCls: "text-amber-800", Icon: Zap },
              { href: "/account/coupons", label: pick("Factory Vouchers", "ফ্যাক্টরি ভাউচার"), btn: "COLLECT", bg: "bg-sky-50", btnBg: "bg-sky-800", labelCls: "text-sky-900", Icon: Ticket },
              { href: "/category/all", label: pick("All-BD Courier", "সারা দেশে কুরিয়ার"), btn: "BROWSE", bg: "bg-violet-50", btnBg: "bg-violet-700", labelCls: "text-violet-800", Icon: LayoutGrid },
            ].map((tile) => (
              <Link key={tile.btn} href={tile.href} className={`ek-card rounded-xl ${tile.bg} p-2 text-center`}>
                <div className={`min-h-[28px] text-[10px] font-extrabold leading-tight ${tile.labelCls}`}>{tile.label}</div>
                <span className="mx-auto my-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/5"><tile.Icon className={`h-4.5 w-4.5 h-[18px] w-[18px] ${tile.labelCls}`} /></span>
                <span className={`block rounded-full ${tile.btnBg} py-1.5 text-[9px] font-black text-white`}>{tile.btn}</span>
              </Link>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-[#064E3B] px-3 py-2.5">
            <span className="whitespace-nowrap text-[12px] font-black text-white">BULK TIER SAVINGS</span>
            <span className="whitespace-nowrap rounded-full bg-amber-400 px-2 py-1 text-[9.5px] font-black text-gray-900">Buy More Save More</span>
            <span className="whitespace-nowrap text-[11px] font-bold text-white">More ›</span>
          </div>
          {filtered.length > 0 && (
            <>
              <div className="mt-3 flex items-center justify-between"><h2 className="text-sm font-black text-white">BEST SELLERS</h2><span className="text-[11px] font-bold text-emerald-100">More ›</span></div>
              <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {[...filtered].sort((a, b) => b.sold_count - a.sold_count).slice(0, 8).map((prod) => (
                  <Link key={`best_${prod.id}`} href={`/wholesale/${prod.id}`} className="ek-card w-[118px] shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
                    <div className="relative aspect-square bg-gray-100">
                      <LazyWebPImage src={prod.image_url} alt={prod.title} fill sizes="140px" className="object-cover" />
                      <span className="absolute left-1 top-1 rounded bg-[#064E3B] px-1.5 py-0.5 text-[9px] font-bold text-white">{prod.wholesale_min_qty}+ {prod.wholesale_unit}</span>
                    </div>
                    <div className="p-1.5">
                      <div className="truncate text-[11px] font-medium text-gray-800">{prod.title}</div>
                      <div className="mt-1 rounded bg-[#047857] px-1.5 py-0.5 text-[12px] font-extrabold text-white">{formatTaka(prod.wholesale_price)}<span className="text-[9px]">/{prod.wholesale_unit}</span></div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ───── 1. DARAZ/LAZADA COLLECT VOUCHERS STRIP ───── */}
        {initialCoupons.length > 0 && (
          <section className="rounded-2xl bg-gradient-to-r from-[#064E3B] to-[#0F766E] p-3 lg:p-4 text-white shadow-sm space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-gray-950 uppercase">
                  Wholesale Vouchers
                </span>
                <h2 className="text-sm lg:text-base font-extrabold">
                  {pick("Collect Vouchers for Bulk Discounts", "পাইকারি অর্ডারে বাড়তি ছাড়ের ভাউচার")}
                </h2>
              </div>
              <div className="flex gap-1.5 text-[11px]">
                {[
                  { k: "all" as const, l: pick("All", "সব") },
                  { k: "percent" as const, l: pick("% Off", "% ছাড়") },
                  { k: "shipping" as const, l: pick("Free Shipping", "ফ্রি ডেলিভারি") },
                ].map((t) => (
                  <button
                    key={t.k}
                    type="button"
                    onClick={() => setVoucherTab(t.k)}
                    className={`rounded-full px-2.5 py-1 font-bold cursor-pointer ${
                      voucherTab === t.k ? "bg-amber-400 text-gray-950" : "bg-white/15 text-white"
                    }`}
                  >
                    {t.l}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {shownCoupons.map((c) => {
                const isCopied = copiedCode === c.code;
                return (
                  <div
                    key={c.code}
                    className="min-w-[205px] shrink-0 rounded-xl bg-white text-gray-900 p-3 flex items-center justify-between gap-2 border border-emerald-200"
                  >
                    <div>
                      <div className="text-sm font-black text-emerald-700">
                        {c.type === "percent"
                          ? `${c.value}% OFF`
                          : c.type === "free_shipping"
                          ? pick("Free Shipping", "ফ্রি ডেলিভারি")
                          : `৳${c.value} OFF`}
                      </div>
                      <div className="text-[11px] font-bold text-gray-800">{c.code}</div>
                      <div className="text-[10px] text-gray-500">Min. ৳{c.min_order}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code);
                        setCopiedCode(c.code);
                        setTimeout(() => setCopiedCode(null), 1500);
                      }}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold cursor-pointer ${
                        isCopied ? "bg-emerald-600 text-white" : "bg-[#DB2777] text-white hover:bg-[#BE185D]"
                      }`}
                    >
                      {isCopied ? (
                        <span className="inline-flex items-center gap-1">
                          <Check className="h-3 w-3" /> {pick("Copied", "কপি")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Copy className="h-3 w-3" /> {pick("Collect", "সংগ্রহ")}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ───── 2. DARAZ-STYLE 3-COLUMN "ICONICS / BEST BULK DEALS" ───── */}
        {filtered.length >= 3 && (
          <section className="rounded-2xl bg-gradient-to-b from-[#FCE7F3] to-white border border-pink-200 p-3 lg:p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm lg:text-base font-black text-[#831843]">
                ⚡ {pick("Add to Bulk Cart — Top Factory Deals", "সরাসরি কারখানা রেটে সেরা পাইকারি ডিল")}
              </h2>
              <span className="text-[11px] font-bold text-[#BE185D]">
                {pick("Verified Stock", "ভেরিফাইড স্টক")}
              </span>
            </div>
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 lg:gap-3">
              {filtered.slice(0, 6).map((p) => {
                const disc =
                  p.retail_price > p.wholesale_price
                    ? Math.round(((p.retail_price - p.wholesale_price) * 100) / p.retail_price)
                    : 0;
                const isAdded = addedId === p.id;
                return (
                  <div
                    key={`top_${p.id}`}
                    onClick={() => router.push(`/wholesale/${p.id}`)}
                    className="rounded-xl bg-white border border-pink-100 overflow-hidden shadow-sm flex flex-col cursor-pointer hover:shadow-md transition"
                  >
                    <div className="relative aspect-square bg-gray-50">
                      <LazyWebPImage src={p.image_url} alt={p.title} fill className="object-cover" />
                      {disc > 0 && (
                        <span className="absolute right-1.5 top-1.5 rounded bg-[#DB2777] px-1.5 py-0.5 text-[9px] font-black text-white">
                          -{disc}%
                        </span>
                      )}
                      <span className="absolute left-1.5 bottom-1.5 rounded bg-emerald-900/85 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                        Min {p.wholesale_min_qty} {p.wholesale_unit}
                      </span>
                    </div>
                    <div className="p-2 flex flex-1 flex-col">
                      <div className="text-[11px] font-bold text-gray-900 line-clamp-1">{p.title}</div>
                      <div className="mt-0.5 text-xs lg:text-sm font-black text-emerald-700">
                        {formatTaka(p.wholesale_price)}
                        <span className="text-[10px] font-semibold text-gray-500">/{p.wholesale_unit}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => quickAdd(e, p)}
                        className={`mt-2 w-full rounded-full py-1 text-[10px] font-extrabold text-white cursor-pointer ${
                          isAdded ? "bg-emerald-700" : "bg-[#DB2777] hover:bg-[#BE185D]"
                        }`}
                      >
                        {isAdded ? "✓ Added" : pick("Add to Cart", "কার্টে নিন")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ───── 3. CATEGORY & SORT CHIPS BAR ───── */}
        <div className="rounded-xl bg-white border border-emerald-100 p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {WS_CATEGORIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCat(c.slug)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                  cat === c.slug
                    ? "bg-emerald-700 text-white"
                    : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                }`}
              >
                {pick(c.en, c.bn)}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-2.5 py-1.5 text-xs font-bold text-emerald-950 outline-none cursor-pointer"
          >
            <option value="featured">{pick("Best Match", "সেরা ম্যাচ")}</option>
            <option value="popular">{pick("Top Sales", "সবচেয়ে বেশি বিক্রি")}</option>
            <option value="price_low">{pick("Price: Low to High", "কম দাম থেকে")}</option>
            <option value="price_high">{pick("Price: High to Low", "বেশি দাম থেকে")}</option>
          </select>
        </div>

        {/* ───── 4. LAZMART-STYLE WHOLESALE PRODUCT GRID ───── */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white border border-emerald-100 p-12 text-center space-y-2">
            <div className="text-4xl">🏭</div>
            <h3 className="text-sm font-extrabold text-gray-900">
              {pick("No approved wholesale products match yet", "এই মুহূর্তে কোনো অনুমোদিত পাইকারি পণ্য পাওয়া যায়নি")}
            </h3>
            <p className="text-xs text-gray-500">
              {pick(
                "Only admin-approved wholesale products appear here.",
                "শুধুমাত্র অ্যাডমিন অনুমোদিত পাইকারি পণ্যগুলো এখানে দেখানো হয়।"
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3.5">
            {filtered.map((p) => {
              const disc =
                p.retail_price > p.wholesale_price
                  ? Math.round(((p.retail_price - p.wholesale_price) * 100) / p.retail_price)
                  : 0;
              const bestTier = [...(p.wholesale_tiers ?? [])]
                .filter((t) => t.price > 0)
                .sort((a, b) => a.price - b.price)[0];
              const isAdded = addedId === p.id;

              return (
                <div
                  key={p.id}
                  onClick={() => router.push(`/wholesale/${p.id}`)}
                  className="rounded-2xl bg-white border border-emerald-100 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col cursor-pointer"
                >
                  <div className="relative aspect-[0.95] bg-gray-50">
                    <LazyWebPImage src={p.image_url} alt={p.title} fill className="object-cover" />
                    <span className="absolute left-2 top-2 rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
                      WHOLESALE
                    </span>
                    {disc > 0 && (
                      <span className="absolute right-2 top-2 rounded-md bg-[#DB2777] px-1.5 py-0.5 text-[10px] font-black text-white">
                        -{disc}%
                      </span>
                    )}
                    <span className="absolute left-2 bottom-2 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                      Min {p.wholesale_min_qty} {p.wholesale_unit}
                    </span>
                  </div>

                  <div className="p-3 flex flex-1 flex-col">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                      <Store className="h-3 w-3" />
                      <span className="truncate">{p.store_name}</span>
                    </div>

                    <h3 className="mt-1 text-xs lg:text-[13px] font-bold text-gray-900 line-clamp-2 min-h-[34px]">
                      {p.title}
                    </h3>

                    <div className="mt-1.5 flex items-baseline gap-1.5">
                      <span className="text-base lg:text-lg font-black text-emerald-700">
                        {formatTaka(p.wholesale_price)}
                      </span>
                      <span className="text-[10px] font-semibold text-gray-500">
                        / {p.wholesale_unit}
                      </span>
                    </div>

                    {p.retail_price > p.wholesale_price && (
                      <div className="text-[11px] text-gray-400">
                        Retail: <span className="line-through">{formatTaka(p.retail_price)}</span>
                      </div>
                    )}

                    {bestTier && (
                      <div className="mt-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        ⚡ {bestTier.min_qty}+ {p.wholesale_unit}: {formatTaka(bestTier.price)}/{p.wholesale_unit}
                      </div>
                    )}

                    <div className="mt-1.5 flex items-center gap-1 text-[11px] text-gray-500">
                      {p.review_count > 0 && p.rating > 0 ? (
                        <>
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span className="font-bold text-gray-800">{p.rating.toFixed(1)}</span>
                          <span>({formatCompactCount(p.review_count)})</span>
                        </>
                      ) : (
                        <span className="text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</span>
                      )}
                      {p.sold_count > 0 && <span>• {formatCompactCount(p.sold_count)} sold</span>}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => quickAdd(e, p)}
                      className={`mt-auto pt-2.5 w-full`}
                    >
                      <span
                        className={`flex w-full items-center justify-center gap-1 rounded-full py-2 text-xs font-extrabold text-white transition ${
                          isAdded ? "bg-emerald-900" : "bg-emerald-600 hover:bg-emerald-700"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> {pick("Added to Bulk Cart", "যুক্ত হয়েছে")}
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" /> {pick("Add to Cart", "পাইকারি কার্টে নিন")}
                          </>
                        )}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ───── WHOLESALE BULK TIER DETAIL MODAL ───── */}
      {activeProd && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
          onClick={() => setActiveProd(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start gap-3">
              <div className="relative h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-gray-100 border">
                <LazyWebPImage src={activeProd.image_url} alt={activeProd.title} fill className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                  {activeProd.store_name}
                </span>
                <h3 className="mt-1 text-sm font-extrabold text-gray-900 line-clamp-2">{activeProd.title}</h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-black text-emerald-700">
                    {formatTaka(
                      resolveTierUnitPrice(
                        activeProd.wholesale_price,
                        activeProd.wholesale_tiers,
                        modalQty
                      )
                    )}
                    /{activeProd.wholesale_unit}
                  </span>
                  {activeProd.retail_price > activeProd.wholesale_price && (
                    <span className="text-xs text-gray-400 line-through">
                      {formatTaka(activeProd.retail_price)}
                    </span>
                  )}
                </div>
              </div>
              <button type="button" onClick={() => setActiveProd(null)} className="rounded-full bg-gray-100 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Bulk Tier Pricing Cards */}
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-gray-800">
                {pick("Select Bulk Tier (Buy More, Save More):", "বাল্ক টায়ার বেছে নিন (বেশি নিলে কম দাম):")}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { min_qty: activeProd.wholesale_min_qty, price: activeProd.wholesale_price },
                  ...(activeProd.wholesale_tiers ?? []),
                ]
                  .filter((t) => t.min_qty > 0 && t.price > 0)
                  .map((tier, idx) => {
                    const activeUnit = resolveTierUnitPrice(
                      activeProd.wholesale_price,
                      activeProd.wholesale_tiers,
                      modalQty
                    );
                    const selected = activeUnit === tier.price && modalQty >= tier.min_qty;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setModalQty(tier.min_qty)}
                        className={`rounded-xl border p-2.5 text-center cursor-pointer transition ${
                          selected
                            ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600"
                            : "border-gray-200 bg-white hover:bg-gray-50"
                        }`}
                      >
                        <div className="text-[11px] font-bold text-gray-600">
                          {tier.min_qty}+ {activeProd.wholesale_unit}
                        </div>
                        <div className="text-sm font-black text-emerald-700">{formatTaka(tier.price)}</div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Quantity Stepper with MOQ lock */}
            <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3 border">
              <div>
                <div className="text-xs font-extrabold text-gray-900">
                  {pick("Order Quantity", "অর্ডারের পরিমাণ")}
                </div>
                <div className="text-[11px] text-gray-500">
                  Min: {activeProd.wholesale_min_qty} {activeProd.wholesale_unit} · Stock: {activeProd.stock}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalQty((q) => Math.max(activeProd.wholesale_min_qty, q - 1))}
                  className="h-8 w-8 rounded-lg border bg-white flex items-center justify-center cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={activeProd.wholesale_min_qty}
                  max={Math.max(activeProd.wholesale_min_qty, activeProd.stock || 500)}
                  value={modalQty}
                  onChange={(e) => {
                    const n = Number(e.target.value) || activeProd.wholesale_min_qty;
                    setModalQty(Math.max(activeProd.wholesale_min_qty, n));
                  }}
                  className="w-16 rounded-lg border bg-white py-1 text-center text-sm font-extrabold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setModalQty((q) =>
                      Math.min(Math.max(activeProd.wholesale_min_qty, activeProd.stock || 500), q + 1)
                    )
                  }
                  className="h-8 w-8 rounded-lg border bg-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm font-extrabold px-1">
              <span>{pick("Total Wholesale Price:", "মোট পাইকারি মূল্য:")}</span>
              <span className="text-lg text-emerald-700">
                {formatTaka(
                  resolveTierUnitPrice(
                    activeProd.wholesale_price,
                    activeProd.wholesale_tiers,
                    modalQty
                  ) * modalQty
                )}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => addFromModal(false)}
                className="rounded-xl bg-zinc-900 py-3 text-xs font-extrabold text-white cursor-pointer"
              >
                {pick("Add to Bulk Cart", "পাইকারি কার্টে নিন")}
              </button>
              <button
                type="button"
                onClick={() => addFromModal(true)}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 text-xs font-extrabold text-white cursor-pointer"
              >
                {pick("Buy Wholesale Now", "এখনই অর্ডার করুন")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───── SEPARATE WHOLESALE MOBILE BOTTOM NAV ───── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-emerald-200 grid grid-cols-4 h-[56px] items-center text-[10px] font-bold">
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex flex-col items-center text-emerald-700">
          <LayoutGrid className="h-5 w-5" />
          <span>{pick("Wholesale", "পাইকারি")}</span>
        </button>
        <Link href="/account/coupons" className="flex flex-col items-center text-gray-600">
          <Ticket className="h-5 w-5" />
          <span>{pick("Vouchers", "ভাউচার")}</span>
        </Link>
        <Link href="/wholesale/cart" className="relative flex flex-col items-center text-gray-600">
          <ShoppingCart className="h-5 w-5" />
          {wsCount > 0 && (
            <span className="absolute top-0 right-5 rounded-full bg-[#DB2777] px-1.5 text-[9px] text-white">
              {wsCount}
            </span>
          )}
          <span>{pick("Bulk Cart", "পাইকারি কার্ট")}</span>
        </Link>
        <Link href="/" className="flex flex-col items-center text-gray-600">
          <Home className="h-5 w-5" />
          <span>{pick("Retail Mall", "একান্ন")}</span>
        </Link>
      </nav>
    </div>
  );
}