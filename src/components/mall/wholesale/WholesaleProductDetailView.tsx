"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ShoppingCart,
  Store,
  MessageSquare,
  ShieldCheck,
  Truck,
  RotateCcw,
  Plus,
  Minus,
  Layers,
  Star,
  Check,
  X,
  ZoomIn,
} from "lucide-react";
import type { ProductReview } from "@/core/domain/mall/Review";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";
import { ProductEngagementWeb } from "@/components/mall/ProductEngagementWeb";
import {
  resolveTierUnitPrice,
  useWholesaleCartStore,
  type WholesaleTier,
} from "@/state/useWholesaleCartStore";
import type { WholesaleProductItem } from "./WholesaleHubView";

export interface WholesaleDetailData {
  product: {
    id: string;
    vendor_id: string | null;
    store_name: string;
    category_id: string | null;
    title: string;
    description: string;
    image_url: string | null;
    retail_price: number;
    wholesale_price: number;
    wholesale_min_qty: number;
    wholesale_unit: string;
    wholesale_tiers: WholesaleTier[];
    rating: number;
    sold_count: number;
    review_count: number;
    stock: number;
  };
  images: { id: string; url: string; sort_order: number }[];
  variants: { id: string; size: string | null; color: string | null; stock: number }[];
  more_from_store?: WholesaleProductItem[];
  vouchers?: { code: string; type: string; value: number; min_order: number }[];
}

export function WholesaleProductDetailView({
  detail,
  reviews,
  related,
}: {
  detail: WholesaleDetailData;
  reviews: ProductReview[];
  related: WholesaleProductItem[];
}) {
  const router = useRouter();
  const { pick } = useTranslation();
  const wsItems = useWholesaleCartStore((s) => s.items);
  const addWsItem = useWholesaleCartStore((s) => s.addItem);
  const wsCartCount = wsItems.reduce((sum, i) => sum + i.quantity, 0);

  const p = detail.product;
  const gallery =
    detail.images.length > 0
      ? detail.images.map((i) => i.url)
      : p.image_url
      ? [p.image_url]
      : [];

  const [imgIdx, setImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    detail.variants[0]?.id ?? null
  );
  const [qty, setQty] = useState(Math.max(1, p.wholesale_min_qty));
  const [addedToast, setAddedToast] = useState(false);

  const selectedVariant = detail.variants.find((v) => v.id === selectedVariantId) ?? null;
  const maxStock = Math.max(
    p.wholesale_min_qty,
    selectedVariant?.stock ?? p.stock ?? 500
  );

  const activeUnit = resolveTierUnitPrice(
    p.wholesale_price,
    p.wholesale_tiers ?? [],
    qty
  );
  const disc =
    p.retail_price > activeUnit
      ? Math.round(((p.retail_price - activeUnit) * 100) / p.retail_price)
      : 0;
  const totalSaved = Math.max(0, (p.retail_price - activeUnit) * qty);

  const colors = Array.from(
    new Set(detail.variants.map((v) => v.color).filter((c): c is string => Boolean(c)))
  );
  const sizes = Array.from(
    new Set(detail.variants.map((v) => v.size).filter((s): s is string => Boolean(s)))
  );

  const allTiers = [
    { min_qty: p.wholesale_min_qty, price: p.wholesale_price },
    ...(p.wholesale_tiers ?? []),
  ]
    .filter((t) => t.min_qty > 0 && t.price > 0)
    .filter((t, i, arr) => arr.findIndex((x) => x.min_qty === t.min_qty) === i)
    .sort((a, b) => a.min_qty - b.min_qty);

  const handleAdd = (buyNow: boolean) => {
    const vLabel = [selectedVariant?.color, selectedVariant?.size].filter(Boolean).join(" / ");
    addWsItem({
      productId: p.id,
      variantId: selectedVariant?.id ?? null,
      title: vLabel ? `${p.title} (${vLabel})` : p.title,
      imageUrl: gallery[0] ?? p.image_url,
      storeName: p.store_name,
      unitLabel: p.wholesale_unit,
      baseWholesalePrice: p.wholesale_price,
      retailPrice: p.retail_price,
      minQty: p.wholesale_min_qty,
      maxQty: maxStock,
      tiers: p.wholesale_tiers ?? [],
      quantity: qty,
      vendorId: p.vendor_id,
    });
    if (buyNow) {
      router.push("/wholesale/checkout");
    } else {
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 1600);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2FBF7] pb-24 lg:pb-12">
      {/* Sticky Top Navigation */}
      <div className="sticky top-0 lg:top-[60px] z-40 bg-white border-b border-emerald-100 shadow-sm">
        <div className="mx-auto max-w-[1320px] px-3 lg:px-6 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/wholesale"
              className="p-1.5 rounded-full hover:bg-emerald-50 text-gray-800 shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="hidden sm:flex items-center gap-5 text-xs font-bold text-gray-600">
              <a href="#ws-overview" className="text-emerald-700 border-b-2 border-emerald-700 py-3">
                {pick("Overview", "বিস্তারিত")}
              </a>
              <a href="#ws-reviews" className="hover:text-emerald-700 py-3">
                {pick("Reviews", "রিভিউ")} ({reviews.length})
              </a>
              <a href="#ws-details" className="hover:text-emerald-700 py-3">
                {pick("Specifications", "স্পেসিফিকেশন")}
              </a>
              <a href="#ws-recommend" className="hover:text-emerald-700 py-3">
                {pick("Recommend", "আরও পণ্য")}
              </a>
            </div>
            <span className="sm:hidden truncate text-xs font-bold text-gray-800">{p.title}</span>
          </div>

          <Link
            href="/wholesale/cart"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-extrabold shrink-0"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{pick("Bulk Cart", "পাইকারি কার্ট")} ({wsCartCount})</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div id="ws-overview" className="mx-auto max-w-[1320px] px-2.5 lg:px-6 pt-4 space-y-4">
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Gallery */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-100 p-3 space-y-2.5 lg:sticky lg:top-28">
            <div
              onClick={() => setZoomOpen(true)}
              className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-50 cursor-zoom-in"
            >
              <LazyWebPImage
                src={gallery[imgIdx] ?? null}
                alt={p.title}
                fill
                priority
                className="object-contain p-2"
              />
              <span className="absolute left-3 top-3 rounded-md bg-emerald-700 px-2.5 py-1 text-[10px] font-black text-white">
                WHOLESALE
              </span>
              {disc > 0 && (
                <span className="absolute right-3 top-3 rounded-md bg-[#DB2777] px-2 py-1 text-xs font-black text-white">
                  -{disc}%
                </span>
              )}
              {gallery.length > 0 && (
                <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {imgIdx + 1}/{gallery.length}
                </span>
              )}
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-gray-800 shadow">
                <ZoomIn className="h-3 w-3" /> {pick("Zoom", "জুম")}
              </span>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((u, idx) => (
                  <button
                    key={`${u}_${idx}`}
                    type="button"
                    onClick={() => setImgIdx(idx)}
                    className={`relative h-16 w-16 shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer ${
                      imgIdx === idx ? "border-emerald-600" : "border-gray-200"
                    }`}
                  >
                    <LazyWebPImage src={u} alt={`${p.title} ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Pricing, Tiers, Variants, Store & Actions */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="bg-white rounded-2xl border border-emerald-100 p-4 lg:p-5 space-y-3">
              <div className="rounded-xl bg-gradient-to-r from-[#064E3B] to-[#DB2777] px-3.5 py-2 text-white flex items-center justify-between text-xs font-extrabold">
                <span>🏭 {pick("FACTORY WHOLESALE MEGA OFFER", "কারখানা সরাসরি পাইকারি অফার")}</span>
                <span className="text-amber-300">MOQ: {p.wholesale_min_qty} {p.wholesale_unit}</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl font-black text-emerald-700">
                  {formatTaka(activeUnit)}
                </span>
                <span className="text-xs font-bold text-gray-500">/ {p.wholesale_unit}</span>
                {p.retail_price > activeUnit && (
                  <span className="text-sm text-gray-400 line-through">
                    {formatTaka(p.retail_price)}
                  </span>
                )}
                {disc > 0 && (
                  <span className="rounded bg-pink-50 px-2 py-0.5 text-xs font-black text-[#DB2777]">
                    {disc}% {pick("cheaper than retail", "খুচরার চেয়ে কম")}
                  </span>
                )}
              </div>

              {totalSaved > 0 && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800">
                  💰 {pick(
                    `You save ${formatTaka(totalSaved)} on ${qty} ${p.wholesale_unit} compared to retail!`,
                    `খুচরা দামের তুলনায় ${qty} ${p.wholesale_unit}-এ আপনার সাশ্রয় ${formatTaka(totalSaved)}!`
                  )}
                </div>
              )}

              <h1 className="text-base lg:text-xl font-extrabold text-gray-900 leading-snug">
                {p.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                <span className="inline-flex items-center gap-1 font-bold text-gray-900">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {Number(p.rating ?? 4.8).toFixed(1)}
                </span>
                <span>({p.review_count || reviews.length} {pick("Reviews", "রিভিউ")})</span>
                <span>•</span>
                <span>{formatCompactCount(p.sold_count)} {pick("Sold", "বিক্রি")}</span>
                <span>•</span>
                <span className="font-bold text-emerald-700">
                  {pick("In Stock:", "স্টক:")} {p.stock} {p.wholesale_unit}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs lg:text-sm font-extrabold text-gray-900 inline-flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-emerald-700" />
                  {pick("Bulk Price Tiers (Click to select quantity)", "পাইকারি টায়ার রেট (বেশি নিলে আরও কম দাম)")}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {allTiers.map((tier, idx) => {
                  const active = activeUnit === tier.price && qty >= tier.min_qty;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setQty(Math.min(maxStock, tier.min_qty))}
                      className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/30"
                          : "border-gray-200 bg-gray-50/50 hover:border-emerald-300"
                      }`}
                    >
                      <div className="text-[11px] font-bold text-gray-600">
                        {tier.min_qty}+ {p.wholesale_unit}
                      </div>
                      <div className="text-base font-black text-emerald-700">
                        {formatTaka(tier.price)}
                        <span className="text-[10px] font-semibold text-gray-500">/{p.wholesale_unit}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {(colors.length > 0 || sizes.length > 0) && (
                <div className="space-y-3 border-t pt-3">
                  {colors.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-gray-700 mb-1.5">
                        {pick("Color:", "কালার:")} {selectedVariant?.color ?? colors[0]}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {colors.map((c) => {
                          const match = detail.variants.find((v) => v.color === c);
                          const active = selectedVariant?.color === c;
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => match && setSelectedVariantId(match.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                                active ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-gray-200 bg-white"
                              }`}
                            >
                              {c}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {sizes.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-gray-700 mb-1.5">
                        {pick("Size / Option:", "সাইজ / অপশন:")} {selectedVariant?.size ?? sizes[0]}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {sizes.map((s) => {
                          const match =
                            detail.variants.find(
                              (v) =>
                                v.size === s &&
                                (!selectedVariant?.color || v.color === selectedVariant.color)
                            ) ?? detail.variants.find((v) => v.size === s);
                          const active = selectedVariant?.size === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => match && setSelectedVariantId(match.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                                active ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-gray-200 bg-white"
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                <div>
                  <div className="text-xs font-extrabold text-gray-900">
                    {pick("Order Quantity", "অর্ডারের পরিমাণ")}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Min: {p.wholesale_min_qty} {p.wholesale_unit}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(p.wholesale_min_qty, q - 1))}
                    className="h-9 w-9 rounded-lg border border-gray-300 flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min={p.wholesale_min_qty}
                    max={maxStock}
                    value={qty}
                    onChange={(e) => {
                      const v = Number(e.target.value) || p.wholesale_min_qty;
                      setQty(Math.min(maxStock, Math.max(p.wholesale_min_qty, v)));
                    }}
                    className="w-20 rounded-lg border border-gray-300 py-1.5 text-center text-sm font-extrabold"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                    className="h-9 w-9 rounded-lg border border-gray-300 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="hidden lg:grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="rounded-full bg-[#DB2777] hover:bg-[#BE185D] py-3 text-sm font-extrabold text-white shadow cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {addedToast ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                  {addedToast
                    ? pick("Added to Bulk Cart!", "পাইকারি কার্টে যুক্ত হয়েছে!")
                    : `${pick("Add to Bulk Cart", "পাইকারি কার্টে নিন")} (${formatTaka(activeUnit * qty)})`}
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="rounded-full bg-emerald-700 hover:bg-emerald-800 py-3 text-sm font-extrabold text-white shadow cursor-pointer"
                >
                  {pick("Buy Wholesale Now", "এখনই পাইকারি অর্ডার করুন")}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-gray-700 border-b pb-3">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  <span>{pick("Admin Approved", "অ্যাডমিন অনুমোদিত")}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="h-5 w-5 text-emerald-700" />
                  <span>{pick("All-BD Bulk Delivery", "সারা দেশে ডেলিভারি")}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RotateCcw className="h-5 w-5 text-emerald-700" />
                  <span>{pick("7-Day Inspection", "৭ দিন যাচাই সুবিধা")}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Store className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-gray-900 truncate">{p.store_name}</div>
                    <div className="text-[11px] text-emerald-700 font-semibold">
                      {pick("Verified Wholesale Supplier", "ভেরিফাইড পাইকারি সরবরাহকারী")}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  {p.vendor_id && (
                    <>
                      <Link
                        href={`/account/messages?vendor=${p.vendor_id}`}
                        className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-800"
                      >
                        {pick("Chat", "চ্যাট")}
                      </Link>
                      <Link
                        href={`/shop/${p.vendor_id}`}
                        className="rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        {pick("Visit Store", "দোকান দেখুন")}
                      </Link>
                    </>
                  )}
                </div>
              </div>

              {/* Mobile Only: More from this Store */}
              {Array.isArray(detail.more_from_store) && detail.more_from_store.length > 0 && (
                <div className="lg:hidden border-t pt-3 space-y-2">
                  <div className="text-xs font-extrabold text-emerald-800">
                    {pick("More from Store", "এই দোকানের আরও পাইকারি পণ্য")}
                  </div>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {detail.more_from_store.map((mp) => (
                      <Link
                        key={mp.id}
                        href={`/wholesale/${mp.id}`}
                        className="w-[110px] shrink-0 rounded-xl border border-emerald-100 p-1.5 bg-white"
                      >
                        <div className="relative aspect-square rounded-lg bg-gray-50 overflow-hidden">
                          <LazyWebPImage src={mp.image_url} alt={mp.title} fill className="object-cover" />
                        </div>
                        <div className="mt-1 text-[11px] font-bold line-clamp-1">{mp.title}</div>
                        <div className="text-xs font-black text-emerald-700">
                          {formatTaka(mp.wholesale_price)}/{mp.wholesale_unit}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full Product Specifications & Description */}
        <section id="ws-details" className="bg-white rounded-2xl border border-emerald-100 p-4 lg:p-6 space-y-3">
          <h2 className="text-base font-extrabold text-gray-900">
            {pick("Product Details & Wholesale Specifications", "পণ্যের বিস্তারিত ও পাইকারি তথ্য")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            <div className="rounded-xl bg-emerald-50/60 p-3">
              <span className="text-gray-500 block">{pick("Minimum Order (MOQ)", "সর্বনিম্ন অর্ডার")}</span>
              <strong className="text-emerald-900">{p.wholesale_min_qty} {p.wholesale_unit}</strong>
            </div>
            <div className="rounded-xl bg-emerald-50/60 p-3">
              <span className="text-gray-500 block">{pick("Unit Type", "ইউনিট")}</span>
              <strong className="text-emerald-900">{p.wholesale_unit}</strong>
            </div>
            <div className="rounded-xl bg-emerald-50/60 p-3">
              <span className="text-gray-500 block">{pick("Category", "ক্যাটাগরি")}</span>
              <strong className="text-emerald-900 capitalize">{(p.category_id ?? "wholesale").replace(/_/g, " ")}</strong>
            </div>
            <div className="rounded-xl bg-emerald-50/60 p-3">
              <span className="text-gray-500 block">{pick("Available Stock", "মজুদ স্টক")}</span>
              <strong className="text-emerald-900">{p.stock} {p.wholesale_unit}</strong>
            </div>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line pt-1">
            {p.description ||
              pick(
                "Admin-approved factory wholesale item with verified stock and nationwide courier shipping across Bangladesh.",
                "অ্যাডমিন যাচাইকৃত পাইকারি পণ্য — সরাসরি কারখানা রেটে সারাদেশে কুরিয়ার ডেলিভারি।"
              )}
          </p>

          {/* Mobile Only: Full-Width Visual Gallery Showcase (Daraz / Lazada Style) */}
          {gallery.length > 0 && (
            <div className="lg:hidden pt-3 space-y-2 border-t">
              <div className="text-xs font-extrabold text-gray-800">
                {pick("Product Visual Showcase", "পণ্যের বিস্তারিত ছবিসমূহ")}
              </div>
              <div className="space-y-2">
                {gallery.map((u, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={idx}
                    src={u}
                    alt={`${p.title} ${idx + 1}`}
                    onClick={() => {
                      setImgIdx(idx);
                      setZoomOpen(true);
                    }}
                    className="w-full rounded-xl border border-gray-100 object-contain cursor-zoom-in"
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Reviews + Fit Survey + Q&A */}
        <section id="ws-reviews">
          <ProductEngagementWeb productId={p.id} initialReviews={reviews} />
        </section>

        {/* Related Wholesale Recommendations */}
        {related.length > 0 && (
          <section id="ws-recommend" className="space-y-3">
            <h2 className="text-base font-extrabold text-gray-900 px-1">
              {pick("More Wholesale Recommendations", "আরও পাইকারি পণ্য দেখুন")}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/wholesale/${item.id}`}
                  className="rounded-xl bg-white border border-emerald-100 overflow-hidden hover:shadow-md transition flex flex-col"
                >
                  <div className="relative aspect-square bg-gray-50">
                    <LazyWebPImage src={item.image_url} alt={item.title} fill className="object-cover" />
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                      Min {item.wholesale_min_qty} {item.wholesale_unit}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <div className="text-xs font-bold text-gray-900 line-clamp-1">{item.title}</div>
                    <div className="text-sm font-black text-emerald-700 mt-0.5">
                      {formatTaka(item.wholesale_price)}
                      <span className="text-[10px] font-normal text-gray-500">/{item.wholesale_unit}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-emerald-200 px-2.5 py-2 flex items-center gap-2 shadow-lg">
        {p.vendor_id && (
          <>
            <Link href={`/shop/${p.vendor_id}`} className="flex flex-col items-center px-1.5 text-gray-700">
              <Store className="h-5 w-5 text-emerald-700" />
              <span className="text-[10px] font-semibold">{pick("Store", "দোকান")}</span>
            </Link>
            <Link href={`/account/messages?vendor=${p.vendor_id}`} className="flex flex-col items-center px-1.5 text-gray-700">
              <MessageSquare className="h-5 w-5 text-emerald-700" />
              <span className="text-[10px] font-semibold">{pick("Chat", "চ্যাট")}</span>
            </Link>
          </>
        )}
        <button
          type="button"
          onClick={() => handleAdd(false)}
          className="flex-1 rounded-full bg-[#DB2777] py-2.5 text-xs font-extrabold text-white cursor-pointer"
        >
          {addedToast ? "✓ Added" : pick("Add to Cart", "কার্টে নিন")}
        </button>
        <button
          type="button"
          onClick={() => handleAdd(true)}
          className="flex-1 rounded-full bg-emerald-700 py-2.5 text-xs font-extrabold text-white cursor-pointer"
        >
          {pick("Buy Now", "অর্ডার করুন")}
        </button>
      </div>

      {/* Full Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="relative w-full max-w-2xl aspect-square">
            <LazyWebPImage
              src={gallery[imgIdx] ?? null}
              alt={p.title}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}