"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Plus, Check, Store, Zap, Ticket, LayoutGrid, Flame, Gift, TicketPercent, Sparkles, Search, ShoppingBag } from "lucide-react";
import type { MallProduct } from "@/core/domain/mall/Product";
import type { Vendor } from "@/core/domain/mall/Vendor";
import type { MegaSaleConfig } from "@/core/config/mallRemote";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useCartStore } from "@/state/useCartStore";
import { useWishlistStore } from "@/state/useWishlistStore";
import { useTranslation } from "@/core/i18n/useTranslation";
import { Reveal } from "@/components/common/Reveal";

export interface HomeWholesaleItem {
  id: string;
  title: string;
  image_url: string | null;
  wholesale_price: number;
  retail_price: number;
  wholesale_min_qty: number;
  wholesale_unit: string;
  sold_count: number;
}

export interface HomeCoupon {
  code: string;
  type: string;
  value: number;
  min_order: number;
}

function useCountdown(endsAt: string | null) {
  const [left, setLeft] = useState("--:--:--");
  useEffect(() => {
    const target = () => {
      if (endsAt) return new Date(endsAt).getTime();
      const now = new Date();
      const bd = new Date(now.getTime() + 6 * 3600 * 1000);
      bd.setUTCHours(24, 0, 0, 0);
      return bd.getTime() - 6 * 3600 * 1000;
    };
    const tick = () => {
      const ms = Math.max(0, target() - Date.now());
      const s = Math.floor(ms / 1000);
      const p = (n: number) => String(n).padStart(2, "0");
      setLeft(`${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  return left;
}

function RailCard({ product, green }: { product: MallProduct; green?: boolean }) {
  const { pick } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.items.some((p) => p.id === product.id));
  const [added, setAdded] = useState(false);
  return (
    <Link prefetch href={`/product/${product.id}`} className="ek-card w-[118px] shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="relative aspect-square bg-gray-100">
        <LazyWebPImage src={product.imageUrl} alt={product.title} fill sizes="140px" className="object-cover" />
        {product.discountPercent ? (
          <span className="absolute left-0 top-0 rounded-br-lg bg-[#E91E63] px-1.5 py-0.5 text-[10px] font-extrabold text-white">-{product.discountPercent}%</span>
        ) : null}
        <button type="button" aria-label={pick("Wishlist", "পছন্দ")} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(product); }} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 shadow">
          <Heart className={`h-3.5 w-3.5 ${wished ? "fill-brand-red text-brand-red" : "text-gray-500"}`} />
        </button>
      </div>
      <div className="p-1.5">
        <div className="truncate text-[11px] font-medium text-gray-800">{product.title}</div>
        <div className="mt-1 flex items-center justify-between gap-1">
          <span className={`rounded px-1.5 py-0.5 text-[12px] font-extrabold text-white ${green ? "bg-[#047857]" : "bg-[#E91E63]"}`}>{formatTaka(product.price)}</span>
          <button type="button" aria-label={pick("Add to cart", "কার্টে যোগ করুন")} onClick={(e) => { e.preventDefault(); e.stopPropagation(); addItem({ productId: product.id, variantId: null, title: product.title, imageUrl: product.imageUrl, variantLabel: null, unitPrice: product.price, quantity: 1, maxQuantity: 10, vendorId: product.vendorId ?? null }); setAdded(true); setTimeout(() => setAdded(false), 1200); }} className={`flex h-6 w-6 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-700 ${added ? "ek-pop" : ""}`}>
            {added ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Plus className="h-3.5 w-3.5" />}
          </button>
        </div>
        {product.oldPrice ? <div className="mt-0.5 text-[10px] text-gray-400 line-through">{formatTaka(product.oldPrice)}</div> : null}
        <span className="mt-1 inline-block rounded bg-emerald-50 px-1 py-0.5 text-[8.5px] font-extrabold text-emerald-700">
          {pick("FAST COD", "দ্রুত COD")}
        </span>
      </div>
    </Link>
  );
}

function MegaCard({ product, index }: { product: MallProduct; index: number }) {
  const { pick } = useTranslation();
  const labels = [
    pick("Best Deal", "সেরা ডিল"),
    pick("Combo Pack", "কম্বো প্যাক"),
    pick("Mega Deals", "মেগা ডিল"),
  ];
  return (
    <Link prefetch href={`/product/${product.id}`} className="ek-card relative w-[118px] shrink-0 overflow-hidden rounded-xl border-2 border-amber-400 bg-white shadow-sm">
      <div className="relative aspect-[0.82] bg-gray-100">
        <LazyWebPImage src={product.imageUrl} alt={product.title} fill sizes="140px" className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#D81B60] via-[#E91E63]/95 to-[#E91E63]/40 px-2 pb-2 pt-6">
          {product.discountPercent ? <div className="text-[10px] font-bold text-white">-{product.discountPercent}%</div> : null}
          <div className="mt-1 text-center text-[12px] font-extrabold text-white">
            {product.isCombo ? pick("Combo Pack", "কম্বো প্যাক") : labels[index % labels.length]}
          </div>
        </div>
      </div>
    </Link>
  );
}

function TopDealCard({ product }: { product: MallProduct }) {
  return (
    <Link prefetch href={`/product/${product.id}`} className="ek-card w-[118px] shrink-0">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
        <LazyWebPImage src={product.imageUrl} alt={product.title} fill sizes="140px" className="object-cover" />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
        <span className="text-[13px] font-extrabold text-gray-900">{formatTaka(product.price)}</span>
        {product.discountPercent ? <span className="rounded-md bg-amber-300 px-1.5 py-1 text-[10px] font-black text-gray-900">-{product.discountPercent}%</span> : null}
      </div>
    </Link>
  );
}

function FlashCard({ product }: { product: MallProduct }) {
  return (
    <Link prefetch href={`/product/${product.id}`} className="ek-card w-[118px] shrink-0 overflow-hidden rounded-2xl bg-white shadow-sm">
      <div className="relative aspect-square bg-gray-100">
        <LazyWebPImage src={product.imageUrl} alt={product.title} fill sizes="140px" className="object-cover" />
        {product.discountPercent ? <span className="absolute left-1.5 top-1.5 rounded-md bg-[#E91E63] px-1.5 py-0.5 text-[10px] font-extrabold text-white">-{product.discountPercent}%</span> : null}
      </div>
      <div className="p-2">
        <div className="text-[13px] font-extrabold text-[#E91E63]">{formatTaka(product.price)}</div>
        {product.oldPrice ? <div className="text-[10px] text-gray-400 line-through">{formatTaka(product.oldPrice)}</div> : null}
      </div>
    </Link>
  );
}

export type AppSectionKind = "flash" | "mega" | "shops" | "vouchers" | "wholesale";
export function AppMallSections({
  products = [],
  flashSale = null,
  wholesale = [],
  shops = [],
  coupons = [],
  megaSale,
  only,
}: {
  products?: MallProduct[];
  flashSale?: { id: string; title: string; endsAt: string; products: MallProduct[] } | null;
  wholesale?: HomeWholesaleItem[];
  shops?: Vendor[];
  coupons?: HomeCoupon[];
  megaSale?: MegaSaleConfig;
  only?: AppSectionKind;
}) {
  const show = (k: AppSectionKind) => !only || only === k;
  const { pick } = useTranslation();
  const countdown = useCountdown(flashSale?.endsAt ?? null);
  const byDiscount = [...products].sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
  const bySold = [...products].sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
  const flashProducts = flashSale?.products?.length ? flashSale.products : byDiscount.slice(0, 8);
  const [h, m, s] = countdown.split(":");

  const maxProductDiscount = products.reduce((mx, p) => Math.max(mx, p.discountPercent ?? 0), 0);
  const maxWsDiscount = wholesale.reduce((mx, w) => {
    if (w.retail_price <= w.wholesale_price) return mx;
    return Math.max(mx, Math.round(((w.retail_price - w.wholesale_price) * 100) / w.retail_price));
  }, 0);
  const bestCoupon = coupons[0];
  const couponHeadline = bestCoupon
    ? bestCoupon.type === "percent"
      ? pick(`Up to ${bestCoupon.value}% OFF`, `${bestCoupon.value}% পর্যন্ত ছাড়`)
      : bestCoupon.type === "free_shipping"
      ? pick("Free Delivery", "ফ্রি ডেলিভারি")
      : pick(`Up to ${formatTaka(bestCoupon.value)} OFF`, `${formatTaka(bestCoupon.value)} পর্যন্ত ছাড়`)
    : pick("Exclusive Deals", "এক্সক্লুসিভ ডিল");

  if (products.length === 0 && wholesale.length === 0 && shops.length === 0 && only !== "vouchers") return null;

  return (
    <div className="mx-auto w-full max-w-[1360px] space-y-2 px-2 pt-2">
      {show("mega") && (<Reveal>
      <div className="flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#2A0A4A] to-[#4A148C] px-3 py-2">
        <span className="flex items-center gap-1.5 text-[12px] font-extrabold text-white">
          <Zap className="h-4 w-4 fill-amber-300 text-amber-300" />
          {megaSale
            ? `${megaSale.heroTitle} • ${megaSale.heroSubtitle}`
            : maxProductDiscount > 0
            ? pick(`Hot Deals • Up to ${maxProductDiscount}% OFF Today`, `হট ডিল • আজ ${maxProductDiscount}% পর্যন্ত ছাড়`)
            : pick("Hot Deals • Live Offers Today", "হট ডিল • আজকের সেরা অফার")}
        </span>
        <Link href="/flash-deals" className="shrink-0 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-black text-gray-900">{pick("Shop", "কিনুন")} ›</Link>
      </div>
      <div className="mt-2 flex gap-1 overflow-x-auto no-scrollbar rounded-2xl bg-white px-2 py-3">
        {[
          { href: "/deals", label: pick("Mega Deals", "মেগা ডিল"), badge: pick("HOT", "হট"), bg: "bg-pink-50", badgeBg: "bg-[#E91E63]", Icon: Zap, iconCls: "fill-amber-400 text-amber-400" },
          { href: "/combos", label: pick("Combo Offers", "কম্বো অফার"), badge: pick("SAVE", "সাশ্রয়"), bg: "bg-violet-50", badgeBg: "bg-violet-600", Icon: Gift, iconCls: "text-red-500" },
          { href: "/account/coupons", label: pick("Collect Voucher", "ভাউচার নিন"), badge: pick("FREE", "ফ্রি"), bg: "bg-orange-50", badgeBg: "bg-orange-500", Icon: TicketPercent, iconCls: "text-orange-500" },
          { href: "/shop", label: pick("Official Stores", "অফিসিয়াল শপ"), badge: pick("MALL", "মল"), bg: "bg-sky-50", badgeBg: "bg-sky-600", Icon: Store, iconCls: "text-sky-600" },
          { href: "/category/beauty", label: pick("Beauty Deals", "বিউটি ডিল"), badge: pick("GLOW", "গ্লো"), bg: "bg-pink-50", badgeBg: "bg-[#E91E63]", Icon: Sparkles, iconCls: "text-pink-500" },
          { href: "/flash-deals", label: pick("Flash Sale", "ফ্ল্যাশ সেল"), badge: pick("FLASH", "ফ্ল্যাশ"), bg: "bg-amber-50", badgeBg: "bg-amber-600", Icon: Flame, iconCls: "text-amber-500" },
        ].map((i) => (
          <Link key={i.href + i.badge} href={i.href} className="flex w-[68px] shrink-0 flex-col items-center gap-1.5 text-center">
            <span className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border border-gray-100 ${i.bg}`}>
              <i.Icon className={`h-7 w-7 ${i.iconCls}`} />
              <span className={`absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[8px] font-black text-white shadow ${i.badgeBg}`}>{i.badge}</span>
            </span>
            <span className="mt-1.5 text-[10.5px] font-semibold leading-tight text-gray-800">{i.label}</span>
          </Link>
        ))}
      </div>
      <section className="mt-2 rounded-2xl border border-pink-200 bg-white p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-extrabold text-gray-900">{pick("Welcome: Special Vouchers + Deals", "স্বাগতম: স্পেশাল ভাউচার + ডিল")}</h2>
          <span className="flex shrink-0 items-center gap-2"><span className="rounded-md bg-[#E91E63] px-1.5 py-0.5 text-[9px] font-black text-white">{pick("HOT", "হট")}</span><Link href="/account/coupons" className="text-[11px] font-bold text-gray-500">{pick("More Voucher", "আরো ভাউচার")} ›</Link></span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div><div className="text-sm font-black text-[#E91E63]">{couponHeadline}</div><div className="text-[10.5px] text-gray-500">{pick("Exclusive Deals", "এক্সক্লুসিভ ডিল")}</div></div>
          <div className="hidden min-[380px]:block"><div className="text-sm font-black text-emerald-600">{pick("Fast Delivery", "দ্রুত ডেলিভারি")}</div><div className="text-[10.5px] text-gray-500">{pick("Cash on Delivery", "ক্যাশ অন ডেলিভারি")}</div></div>
          <Link href="/account/coupons" className="shrink-0 rounded-full bg-gradient-to-r from-orange-500 to-[#E91E63] px-4 py-2.5 text-xs font-extrabold text-white">{pick("Collect All", "সব নিন")}</Link>
        </div>
      </section></Reveal>)}

      {show("vouchers") && (<Reveal><section className="rounded-2xl border border-pink-200 bg-white p-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-extrabold text-gray-900">{pick("Welcome: Special Vouchers + Deals", "স্বাগতম: স্পেশাল ভাউচার + ডিল")}</h2>
          <Link href="/account/coupons" className="text-[11px] font-bold text-gray-500">{pick("More Voucher", "আরো ভাউচার")} ›</Link>
        </div>
        {coupons.length > 0 ? (
          <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
            {coupons.slice(0, 6).map((c) => (
              <Link key={c.code} href="/account/coupons" className="min-w-[150px] shrink-0 rounded-xl border border-pink-100 bg-pink-50 p-2.5">
                <div className="text-sm font-black text-[#E91E63]">{c.type === "percent" ? `${c.value}% ${pick("OFF", "ছাড়")}` : c.type === "free_shipping" ? pick("Free Shipping", "ফ্রি ডেলিভারি") : `${formatTaka(c.value)} ${pick("OFF", "ছাড়")}`}</div>
                <div className="text-[11px] font-bold text-gray-800">{c.code}</div>
                <div className="text-[10px] text-gray-500">{pick("Min.", "সর্বনিম্ন")} {formatTaka(c.min_order)}</div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-2 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-black text-[#E91E63]">{pick("Fast Delivery", "দ্রুত ডেলিভারি")}</div>
              <div className="text-[11px] text-gray-500">{pick("Cash on delivery, all 64 districts", "ক্যাশ অন ডেলিভারি, সারা ৬৪ জেলা")}</div>
            </div>
            <Link href="/account/coupons" className="rounded-full bg-gradient-to-r from-orange-500 to-[#E91E63] px-4 py-2 text-xs font-extrabold text-white">{pick("Collect", "সংগ্রহ করুন")}</Link>
          </div>
        )}
      </section></Reveal>)}

      {show("flash") && flashProducts.length > 0 && (<Reveal>
        <div className="rounded-2xl bg-white px-3 py-2.5">
          <div className="flex items-center gap-2">
            <h1 className="shrink-0 text-[17px] font-black text-gray-900 flex items-center gap-1">
              <Zap className="inline h-4 w-4 fill-amber-400 text-amber-400" />
              {pick("Flash Sale", "ফ্ল্যাশ সেল")}
            </h1>
            <Link href="/search" className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full border-2 border-orange-500 px-3 text-[12px] text-gray-500"><Search className="h-4 w-4 shrink-0" /><span className="truncate">{pick("What are you looking for?", "কী খুঁজছেন?")}</span></Link>
            <Link href="/cart" aria-label={pick("Cart", "কার্ট")} className="shrink-0 text-gray-900"><ShoppingBag className="h-5 w-5" /></Link>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between rounded-xl bg-pink-50 px-3 py-2 text-[12px] font-extrabold"><span className="flex items-center gap-1 text-[#E91E63]"><Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{pick("Limited-time offer", "সীমিত সময়ের অফার")}</span><span className="text-rose-800">{pick("Extra discount", "বাড়তি ছাড়")}</span></div>
        <div className="mt-1 flex gap-4 overflow-x-auto no-scrollbar bg-white px-3 pt-2 text-[13px] font-bold text-gray-600">
          {([
            [pick("All", "সব"), "/flash-deals"],
            [pick("Best Sale", "সেরা বিক্রি"), "/top-rankings"],
            [pick("Man", "পুরুষ"), "/category/man"],
            [pick("Woman", "নারী"), "/category/woman"],
            [pick("Kids", "শিশু"), "/category/kids"],
            [pick("Shoes", "জুতা"), "/category/shoes"],
            [pick("Beauty", "বিউটি"), "/category/beauty"],
          ] as const).map(([label, href], i) => (
            <Link key={href + i} href={href} className={`shrink-0 pb-2 ${i === 0 ? "border-b-[3px] border-[#E91E63] text-[#E91E63]" : ""}`}>{label}</Link>
          ))}
        </div>
        <section className="mt-2 overflow-hidden rounded-2xl bg-gradient-to-br from-[#880E4F] to-[#C2185B] p-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1 text-[15px] font-extrabold text-white"><Zap className="h-4 w-4 fill-amber-300 text-amber-300" /> {flashSale?.title || pick("Daily Flash Deals!", "ডেইলি ফ্ল্যাশ ডিল!")}</h2>
            <div className="flex items-center gap-1 text-[13px] font-black text-gray-900">
              {[h, m, s].map((v, i) => (
                <span key={i} className="flex items-center gap-1"><span className="ek-countdown rounded-md bg-white px-1.5 py-0.5">{v}</span>{i < 2 && <span className="text-white">:</span>}</span>
              ))}
            </div>
          </div>
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {flashProducts.slice(0, 8).map((p) => <FlashCard key={p.id} product={p} />)}
          </div>
          <Link href="/flash-deals" className="mt-1 inline-block text-[11px] font-bold text-white/90">{pick("See all flash deals", "সব ফ্ল্যাশ ডিল দেখুন")} ›</Link>
        </section></Reveal>
      )}

      {show("mega") && byDiscount.length > 0 && (<Reveal>
        <section className="ek-tile overflow-hidden rounded-2xl bg-gradient-to-br from-[#311B92] to-[#6A1B9A] p-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#4527A0] px-2 py-1 text-sm font-black text-amber-300">
              {megaSale?.heroBadge || pick("MEGA", "মেগা")}
            </span>
            <span className="flex-1 rounded-lg bg-gradient-to-r from-[#E91E63] to-[#EC407A] px-2.5 py-1.5 text-[12px] font-extrabold text-white">
              {megaSale?.festivalTitle || pick("MEGA SALE • LIMITED TIME", "মেগা সেল • সীমিত সময়")} 🔥
            </span>
          </div>
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {byDiscount.slice(0, 8).map((p, i) => <MegaCard key={p.id} product={p} index={i} />)}
          </div>
        </section></Reveal>
      )}

      {show("mega") && bySold.length > 0 && (<Reveal>
        <section className="rounded-2xl bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-gray-900">
              {pick("Daily Top Deals", "ডেইলি টপ ডিল")}
              <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[9px] font-black text-gray-900">{pick("EKANNO PICK", "একান্ন পিক")}</span>
            </h2>
            <Link href="/deals" className="text-[11px] font-bold text-[#E91E63]">{pick("Shop Now", "কিনুন")} ›</Link>
          </div>
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {bySold.slice(0, 8).map((p) => <TopDealCard key={p.id} product={p} />)}
          </div>
        </section></Reveal>
      )}

      {show("wholesale") && wholesale.length > 0 && (<Reveal>
        <section className="ek-tile overflow-hidden rounded-2xl bg-gradient-to-b from-[#065F46] to-[#047857] p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-black text-amber-300">{pick("FACTORY SALE", "ফ্যাক্টরি সেল")}</span>
                <span className="rounded bg-white px-1.5 py-0.5 text-[8.5px] font-black text-gray-900">{pick("ALL BANGLADESH", "সারা বাংলাদেশ")}</span>
              </div>
              <h2 className="mt-1 text-xl font-black text-white">
                {maxWsDiscount > 0 ? pick(`UP TO ${maxWsDiscount}% OFF`, `${maxWsDiscount}% পর্যন্ত ছাড়`) : pick("WHOLESALE DEALS", "পাইকারি ডিল")}
              </h2>
              <p className="text-[11px] text-emerald-100">{pick("Direct Manufacturer Pricing", "সরাসরি কারখানা রেট")}</p>
            </div>
            <div className="flex gap-1.5">
              <span className="rounded-xl bg-white px-2.5 py-2 text-center text-[10px] font-black text-emerald-800">{pick("MOQ", "ন্যূনতম")}<br /><span className="text-[12px] text-gray-900">{pick("DIRECT", "সরাসরি")}</span></span>
              <span className="rounded-xl bg-amber-400 px-2.5 py-2 text-center text-[10px] font-black text-gray-900">{pick("SAVE", "সাশ্রয়")}<br /><span className="text-[14px]">{maxWsDiscount > 0 ? `${maxWsDiscount}%` : pick("BULK", "বাল্ক")}</span></span>
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {wholesale.slice(0, 8).map((p) => {
              const disc = p.retail_price > p.wholesale_price ? Math.round(((p.retail_price - p.wholesale_price) * 100) / p.retail_price) : 0;
              return (
                <Link key={p.id} href={`/wholesale/${p.id}`} className="ek-card w-[118px] shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
                  <div className="relative aspect-square bg-gray-100">
                    <LazyWebPImage src={p.image_url} alt={p.title} fill sizes="140px" className="object-cover" />
                    {disc > 0 && <span className="absolute left-0 top-0 rounded-br-lg bg-orange-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">-{disc}%</span>}
                  </div>
                  <div className="p-1.5">
                    <div className="truncate text-[11px] font-medium text-gray-800">{p.title}</div>
                    <div className="mt-1 rounded bg-[#047857] px-1.5 py-0.5 text-[12px] font-extrabold text-white">{formatTaka(p.wholesale_price)}<span className="text-[9px] font-semibold">/{p.wholesale_unit}</span></div>
                    <div className="mt-1 text-[9.5px] font-bold text-emerald-700">{pick("MOQ:", "ন্যূনতম:")} {p.wholesale_min_qty} {p.wholesale_unit}</div>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[
              { href: "/wholesale", label: pick("Bulk Deals", "পাইকারি ডিল"), btn: pick("HOT", "হট"), bg: "bg-emerald-50", btnBg: "bg-[#064E3B]" },
              { href: "/flash-deals", label: pick("Flash Deals", "ফ্ল্যাশ ডিল"), btn: pick("FLASH", "ফ্ল্যাশ"), bg: "bg-amber-50", btnBg: "bg-amber-800" },
              { href: "/account/coupons", label: pick("Factory Vouchers", "ফ্যাক্টরি ভাউচার"), btn: pick("COLLECT", "সংগ্রহ"), bg: "bg-sky-50", btnBg: "bg-sky-800" },
              { href: "/category/all", label: pick("All-BD Courier", "সারা দেশে কুরিয়ার"), btn: pick("BROWSE", "দেখুন"), bg: "bg-violet-50", btnBg: "bg-violet-700" },
            ].map((t) => (
              <Link key={t.href} href={t.href} className={`rounded-xl ${t.bg} p-2 text-center`}>
                <div className="min-h-[28px] text-[10px] font-extrabold leading-tight text-gray-800">{t.label}</div>
                <span className={`mt-1 block rounded-full ${t.btnBg} py-1 text-[9px] font-black text-white`}>{t.btn}</span>
              </Link>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between rounded-xl bg-[#064E3B] px-3 py-2">
            <span className="text-[12px] font-black text-white">{pick("BULK TIER SAVINGS", "বেশি নিলে বেশি ছাড়")}</span>
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[9.5px] font-black text-gray-900">{pick("Buy More Save More", "বাল্ক সাশ্রয়")}</span>
            <Link href="/wholesale" className="text-[11px] font-bold text-white">{pick("More", "আরও")} ›</Link>
          </div>
        </section></Reveal>
      )}

      {show("shops") && shops.length > 0 && (<Reveal>
        <section className="rounded-2xl bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[15px] font-extrabold text-gray-900"><Store className="h-4 w-4 text-emerald-700" /> {pick("Official Stores", "অফিসিয়াল শপ")}</h2>
            <Link href="/shop" className="text-[11px] font-bold text-[#E91E63]">{pick("See all", "সব দেখুন")} ›</Link>
          </div>
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {shops.slice(0, 10).map((shop) => (
              <Link key={shop.id} href={`/shop/${shop.id}`} className="w-[104px] shrink-0 rounded-xl border border-gray-100 bg-gray-50 p-2 text-center">
                <div className="relative mx-auto h-12 w-12 overflow-hidden rounded-full bg-white">
                  {shop.logoUrl ? <LazyWebPImage src={shop.logoUrl} alt={shop.storeName} fill sizes="64px" className="object-cover" /> : <span className="flex h-full items-center justify-center text-lg font-black text-emerald-700">{shop.storeName.slice(0, 1)}</span>}
                </div>
                <div className="mt-1 truncate text-[11px] font-bold text-gray-900">{shop.storeName}</div>
                <div className="truncate text-[9.5px] text-gray-500">{shop.district ?? shop.upazila ?? "Bangladesh"}</div>
                {shop.productCount > 0 && <div className="text-[9.5px] font-semibold text-emerald-700">{shop.productCount} {pick("products", "পণ্য")}</div>}
              </Link>
            ))}
          </div>
        </section></Reveal>
      )}

      {show("mega") && bySold.length > 0 && (<Reveal>
        <section className="rounded-2xl bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[15px] font-extrabold text-gray-900"><Flame className="h-4 w-4 text-orange-500" /> {pick("Top Ranking", "টপ র‍্যাংকিং")}</h2>
            <Link href="/top-rankings" className="text-[11px] font-bold text-[#E91E63]">{pick("Discover", "দেখুন")} ›</Link>
          </div>
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {bySold.slice(0, 8).map((p, i) => (
              <div key={p.id} className="relative shrink-0">
                <span className="absolute -left-0.5 -top-0.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-black text-gray-900 shadow">{i + 1}</span>
                <RailCard product={p} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10.5px] font-semibold text-gray-500">
            <Ticket className="h-3.5 w-3.5" /> {pick("Cash on delivery across Bangladesh", "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি")}
            <LayoutGrid className="ml-2 h-3.5 w-3.5" /> <Link href="/category/all" className="text-emerald-700">{pick("All categories", "সব ক্যাটাগরি")}</Link>
          </div>
        </section></Reveal>
      )}

      {show("mega") && (
        <Link href="/combos" aria-label={pick("Combo offers", "কম্বো অফার")} className="fixed bottom-24 right-3 z-40 flex h-16 w-16 flex-col items-center justify-center rounded-full bg-gradient-to-br from-violet-700 to-[#E91E63] text-white shadow-lg ring-2 ring-amber-300 lg:hidden">
          <Zap className="h-4 w-4 fill-amber-300 text-amber-300" />
          <span className="text-[10px] font-black">{pick("COMBO", "কম্বো")}</span>
        </Link>
      )}
    </div>
  );
}