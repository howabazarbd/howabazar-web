"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  Heart,
  Share2,
  Star,
  ShieldCheck,
  RotateCcw,
  Banknote,
  Headphones,
  Store,
  CheckCircle2,
  Minus,
  Plus,
  X,
  Truck,
} from "lucide-react";
import type { MallProduct, ProductDetail } from "@/core/domain/mall/Product";
import type { ProductReview } from "@/core/domain/mall/Review";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { ProductCardMobile } from "@/components/mall/home/ProductCardMobile";
import { AmazonProductDesktop } from "./AmazonProductDesktop";
import { ReviewSection } from "./ReviewSection";
import { ProductEngagementWeb } from "@/components/mall/ProductEngagementWeb";
import { useCartStore } from "@/state/useCartStore";
import { useWishlistStore } from "@/state/useWishlistStore";
import { useTranslation } from "@/core/i18n/useTranslation";

interface Props {
  detail: ProductDetail;
  related: MallProduct[];
  reviews: ProductReview[];
}

export function ProductDetailView({ detail, related, reviews }: Props) {
  const router = useRouter();
  const { t, pick } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) =>
    s.items.some((p) => p.id === detail.product.id)
  );

  const p = detail.product;
  const images =
    detail.images.length > 0 ? detail.images.map((i) => i.url) : [p.imageUrl];
  const [imgIdx, setImgIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    detail.variants[0]?.id ?? null
  );
  const [qty, setQty] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const touchX = useRef<number | null>(null);
  const pinchDist = useRef(0);
  const swipe = (dx: number) => {
    if (dx < -40) setImgIdx((i) => Math.min(images.length - 1, i + 1));
    if (dx > 40) setImgIdx((i) => Math.max(0, i - 1));
  };

  const selectedVariant =
    detail.variants.find((v) => v.id === selectedVariantId) ?? null;
  const activePrice = selectedVariant?.price ?? p.price;
  const colors = Array.from(
    new Set(detail.variants.map((v) => v.color).filter((c): c is string => Boolean(c)))
  );
  const sizes = Array.from(
    new Set(detail.variants.map((v) => v.size).filter((s): s is string => Boolean(s)))
  );

  const handleAdd = (buyNow: boolean) => {
    const vLabel =
      [selectedVariant?.color, selectedVariant?.size].filter(Boolean).join(" / ") ||
      null;
    addItem({
      productId: p.id,
      variantId: selectedVariant?.id ?? null,
      title: p.title,
      imageUrl: images[0] ?? p.imageUrl,
      variantLabel: vLabel,
      unitPrice: activePrice,
      quantity: qty,
      maxQuantity: Math.min(10, Math.max(1, selectedVariant?.stock ?? p.stock ?? 10)),
      vendorId: p.vendorId ?? null,
      freeDelivery: Boolean(p.freeDelivery),
    });
    if (buyNow) {
      router.push("/checkout");
    } else {
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 1800);
    }
  };

  return (
    <SafeBoundary>
      {/* ───── DESKTOP VIEW (Exact Amazon 3-Column Product Detail Page) ───── */}
      <AmazonProductDesktop
        detail={detail}
        related={related}
        reviews={reviews}
        images={images}
        imgIdx={imgIdx}
        setImgIdx={setImgIdx}
        selectedVariantId={selectedVariantId}
        setSelectedVariantId={setSelectedVariantId}
        qty={qty}
        setQty={setQty}
        addedToast={addedToast}
        wished={wished}
        onToggleWish={() => toggleWish(p)}
        onAdd={handleAdd}
      />

      {/* ───── MOBILE VIEW (Exact Unchanged Android/SHEIN Mobile Layout) ───── */}
      <div className="lg:hidden min-h-screen bg-[#F6F6F7] pb-24">
        <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
          <div className="flex items-center justify-around px-4 h-10 text-xs font-bold">
            <a href="#goods" className="text-gray-900 border-b-2 border-gray-900 py-2.5">
              {pick("Goods", "পণ্য")}
            </a>
            <a href="#details" className="text-gray-500 hover:text-gray-900 py-2.5">
              {pick("Details", "বিস্তারিত")}
            </a>
            <a href="#reviews" className="text-gray-500 hover:text-gray-900 py-2.5">
              {pick("Reviews", "রিভিউ")} ({reviews.length})
            </a>
            <a href="#recommend" className="text-gray-500 hover:text-gray-900 py-2.5">
              {pick("Recommend", "আরও দেখুন")}
            </a>
          </div>
        </div>

        <div id="goods">
          <div className="bg-white">
            <div role="button" aria-label="Open image gallery" className="relative aspect-[0.88] w-full cursor-pointer overflow-hidden bg-gray-100"
              onClick={() => { setZoom(1); setGalleryOpen(true); }}
              onTouchStart={(e) => { touchX.current = e.touches.item(0)?.clientX ?? null; }}
              onTouchEnd={(e) => { const x = e.changedTouches.item(0)?.clientX; if (touchX.current != null && x != null) swipe(x - touchX.current); touchX.current = null; }}
            >
              <LazyWebPImage
                src={images[imgIdx] ?? null}
                alt={p.title}
                fill
                priority
                className="object-cover"
              />
              <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {imgIdx + 1}/{images.length}
              </span>
              <div className="absolute top-3 right-3 flex gap-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); toggleWish(p); }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow"
                >
                  <Heart
                    className={`h-4 w-4 ${wished ? "fill-brand-red text-brand-red" : "text-gray-800"}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); navigator.share?.({ title: p.title, url: window.location.href }).catch(() => {}); }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow"
                >
                  <Share2 className="h-4 w-4 text-gray-800" />
                </button>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {images.map((u, idx) => (
                  <button
                    key={`${u}_${idx}`}
                    type="button"
                    onClick={() => setImgIdx(idx)}
                    className={`relative h-14 w-14 shrink-0 overflow-hidden rounded border-2 ${
                      imgIdx === idx ? "border-gray-900" : "border-gray-200"
                    }`}
                  >
                    <LazyWebPImage src={u} alt={`${p.title} ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            {(p.freeDelivery || p.isCombo || p.discountPercent) && (
              <div
                className={`flex items-center justify-between px-4 py-2 text-xs font-extrabold text-white ${
                  p.freeDelivery
                    ? "ek-free-strip"
                    : p.isCombo
                    ? "bg-gradient-to-r from-zinc-900 to-purple-700"
                    : "bg-gradient-to-r from-zinc-900 to-brand-orange"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {p.freeDelivery ? (
                    <><Truck className="h-4 w-4" /> {pick("FREE DELIVERY", "\u09AB\u09CD\u09B0\u09BF \u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF")}</>
                  ) : p.isCombo ? "⚡ SUPER COMBO DEAL" : "🔥 MEGA DEAL"}
                </span>
                <span className="text-amber-200">
                  {p.freeDelivery
                    ? `${pick("\u09F30 Shipping", "\u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF \u09F3\u09E6")}${p.discountPercent ? ` \u2022 -${p.discountPercent}% OFF` : ""}`
                    : p.discountPercent ? `-${p.discountPercent}% OFF` : "Bundle Value"}
                </span>
              </div>
            )}

            <div className="bg-white p-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-black text-brand-orange">
                  {formatTaka(activePrice)}
                </span>
                {p.oldPrice && !selectedVariant && (
                  <span className="text-sm text-gray-400 line-through">
                    {formatTaka(p.oldPrice)}
                  </span>
                )}
                {p.discountPercent && (
                  <span className="rounded bg-[#FFF1EC] px-2 py-0.5 text-xs font-extrabold text-brand-orange">
                    -{p.discountPercent}%
                  </span>
                )}
                <span className="ml-auto text-xs text-gray-500">
                  {p.soldCount
                    ? `${formatCompactCount(p.soldCount)}+ ${pick("Sold", "বিক্রি")}`
                    : pick("New Arrival", "নতুন")}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5">
                <span className="rounded bg-purple-100 px-2 py-0.5 text-[10px] font-extrabold italic text-purple-700">
                  {p.isCombo ? "Combo" : "Trends"}
                </span>
                <span className="text-xs font-semibold text-gray-500">Ekanno Choice</span>
              </div>

              <h1 className="mt-2 text-base font-bold text-gray-900 leading-snug">{p.title}</h1>

              {(p.reviewCount ?? reviews.length) > 0 && p.rating != null ? (
                <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                  <div className="flex text-amber-500">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="font-bold text-gray-900">{p.rating.toFixed(1)}</span>
                  <span className="text-gray-400">
                    ({p.reviewCount ?? reviews.length} {pick("Reviews", "রিভিউ")})
                  </span>
                </div>
              ) : (
                <p className="mt-2.5 text-xs text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</p>
              )}

              {p.comboItems.length > 0 && (
                <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-xs font-extrabold text-gray-900 mb-2">
                    {pick(
                      `Package Includes (${p.comboItems.length} Items)`,
                      `প্যাকেজে থাকছে (${p.comboItems.length}টি আইটেম)`
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {p.comboItems.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 rounded bg-white border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(colors.length > 0 || sizes.length > 0) && (
                <div className="mt-4 space-y-3 border-t pt-3">
                  {colors.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-gray-800 mb-1.5">
                        {pick("Color", "কালার")}: {selectedVariant?.color ?? colors[0]}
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
                              className={`rounded px-3 py-1.5 text-xs font-semibold border ${
                                active
                                  ? "border-gray-900 bg-white text-gray-900 ring-1 ring-gray-900"
                                  : "border-gray-200 bg-gray-50 text-gray-700"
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
                      <div className="text-xs font-bold text-gray-800 mb-1.5">
                        {pick("Size", "সাইজ")}: {selectedVariant?.size ?? sizes[0]}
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
                              className={`rounded px-3.5 py-1.5 text-xs font-semibold border ${
                                active
                                  ? "border-gray-900 bg-white text-gray-900 ring-1 ring-gray-900"
                                  : "border-gray-200 bg-gray-50 text-gray-700"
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

              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="text-xs font-bold text-gray-800">{pick("Quantity", "পরিমাণ")}</span>
                <div className="flex items-center rounded border border-gray-300">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 hover:bg-gray-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    className="p-2 hover:bg-gray-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 bg-white py-3 text-center text-[11px] text-gray-600">
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="h-5 w-5 text-gray-900" />
                <span>100% Original</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="h-5 w-5 text-gray-900" />
                <span>7 Days Return</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Banknote className="h-5 w-5 text-gray-900" />
                <span>Cash on Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Headphones className="h-5 w-5 text-gray-900" />
                <span>24/7 Support</span>
              </div>
            </div>

            <div id="details" className="bg-white p-4 space-y-4">
              {p.vendorId && (
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900">
                        {pick("Official Seller Store", "অফিসিয়াল সেলার স্টোর")}
                      </div>
                      <div className="text-xs text-gray-500">
                        {pick("Verified Merchant", "ভেরিফাইড বিক্রেতা")}
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/shop/${p.vendorId}`}
                    className="rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white"
                  >
                    {pick("Visit Shop", "দোকান দেখুন")}
                  </Link>
                </div>
              )}

              <div>
                <h2 className="text-sm font-extrabold text-gray-900 mb-2">
                  {pick("Details", "পণ্যের বিবরণ")}
                </h2>
                <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-line">
                  {p.description ||
                    pick(
                      "100% authentic product available with fast delivery across Kushtia & Cash on Delivery nationwide.",
                      "১০০% আসল পণ্য — ঢাকায় দ্রুত ডেলিভারি ও সারাদেশে ক্যাশ অন ডেলিভারি সুবিধা।"
                    )}
                </p>
              </div>
            </div>

            <div id="reviews">
              <ProductEngagementWeb productId={p.id} initialReviews={reviews} />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section id="recommend" className="px-2 mt-5">
            <h2 className="text-base font-extrabold text-gray-900 mb-3 px-1">
              {pick("Recommend For You", "আপনার জন্য আরও")}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {related.map((item) => (
                <ProductCardMobile key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center gap-2 bg-white border-t border-gray-200 px-3 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] shadow-lg">
          {p.vendorId && (
            <Link href={`/shop/${p.vendorId}`} className="flex flex-col items-center px-2 text-gray-700">
              <Store className="h-5 w-5" />
              <span className="text-[10px]">{pick("Store", "দোকান")}</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => toggleWish(p)}
            className="flex flex-col items-center px-2 text-gray-700"
          >
            <Heart className={`h-5 w-5 ${wished ? "fill-brand-red text-brand-red" : ""}`} />
            <span className="text-[10px]">{pick("Save", "সেভ")}</span>
          </button>
          <button
            type="button"
            onClick={() => handleAdd(false)}
            className="flex-1 rounded-md bg-zinc-900 py-2.5 text-xs font-extrabold text-white"
          >
            {addedToast ? t("added") : t("addToCart")}
          </button>
          <button
            type="button"
            onClick={() => handleAdd(true)}
            className="flex-1 rounded-md bg-brand-red py-2.5 text-xs font-extrabold text-white"
          >
            {t("buyNow")}
          </button>
        </div>
      </div>

      {galleryOpen && (
        <div className="fixed inset-0 z-[90] flex flex-col bg-black lg:hidden">
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="text-sm font-bold">{imgIdx + 1}/{images.length}</span>
            <button type="button" aria-label="Close" onClick={() => setGalleryOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"><X className="h-5 w-5" /></button>
          </div>
          <div className="relative flex-1 overflow-hidden"
            onTouchStart={(e) => {
              const a = e.touches.item(0); const b = e.touches.item(1);
              if (a && b) pinchDist.current = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
              else touchX.current = a?.clientX ?? null;
            }}
            onTouchMove={(e) => {
              const a = e.touches.item(0); const b = e.touches.item(1);
              if (a && b && pinchDist.current > 0) {
                const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
                setZoom((z) => Math.min(4, Math.max(1, z * (d / pinchDist.current))));
                pinchDist.current = d;
              }
            }}
            onTouchEnd={(e) => {
              const x = e.changedTouches.item(0)?.clientX;
              if (zoom <= 1 && touchX.current != null && x != null) swipe(x - touchX.current);
              touchX.current = null; pinchDist.current = 0;
            }}
            onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
          >
            <div className="absolute inset-0 transition-transform duration-150" style={{ transform: `scale(${zoom})` }}>
              <LazyWebPImage src={images[imgIdx] ?? null} alt={p.title} fill priority className="object-contain" />
            </div>
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-3">
              {images.map((u, idx) => (
                <button key={`${u}_${idx}`} type="button" onClick={() => { setImgIdx(idx); setZoom(1); }} className={`relative h-14 w-14 shrink-0 overflow-hidden rounded border-2 ${imgIdx === idx ? "border-white" : "border-white/30"}`}>
                  <LazyWebPImage src={u} alt={`${p.title} ${idx + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </SafeBoundary>
  );
}