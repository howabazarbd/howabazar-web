"use client";

import Link from "next/link";
import { memo, useRef, useState } from "react";
import {
  Star,
  Share2,
  Heart,
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShieldCheck,
  RotateCcw,
  Truck,
  Lock,
  X,
  ZoomIn,
} from "lucide-react";
import type { MallProduct, ProductDetail } from "@/core/domain/mall/Product";
import type { ProductReview } from "@/core/domain/mall/Review";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { resolveMallImageUrl, smartProductImageFallback } from "@/core/utils/localImages";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { useAppPrefsStore } from "@/state/useAppPrefsStore";
import { useTranslation } from "@/core/i18n/useTranslation";
import { ReviewSection } from "./ReviewSection";
import { ProductEngagementWeb } from "@/components/mall/ProductEngagementWeb";

interface Props {
  detail: ProductDetail;
  related: MallProduct[];
  reviews: ProductReview[];
  images: (string | null)[];
  imgIdx: number;
  setImgIdx: (i: number) => void;
  selectedVariantId: string | null;
  setSelectedVariantId: (id: string) => void;
  qty: number;
  setQty: (q: number) => void;
  addedToast: boolean;
  wished: boolean;
  onToggleWish: () => void;
  onAdd: (buyNow: boolean) => void;
}

function isSafeBgUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const t = url.trim();
  return t.startsWith("/") || t.startsWith("https://") || t.startsWith("http://");
}

export const AmazonProductDesktop = memo(function AmazonProductDesktop({
  detail,
  related,
  reviews,
  images,
  imgIdx,
  setImgIdx,
  selectedVariantId,
  setSelectedVariantId,
  qty,
  setQty,
  addedToast,
  wished,
  onToggleWish,
  onAdd,
}: Props) {
  const { pick, t } = useTranslation();
  const regionName = useAppPrefsStore((s) => s.regionName);

  const p = detail.product;
  const selectedVariant =
    detail.variants.find((v) => v.id === selectedVariantId) ?? null;
  const activePrice = selectedVariant?.price ?? p.price;
  const maxStock = Math.min(
    10,
    Math.max(1, selectedVariant?.stock ?? p.stock ?? 10)
  );
  const colors = Array.from(
    new Set(detail.variants.map((v) => v.color).filter((c): c is string => Boolean(c)))
  );
  const sizes = Array.from(
    new Set(detail.variants.map((v) => v.size).filter((s): s is string => Boolean(s)))
  );

  const [zoomOpen, setZoomOpen] = useState(false);
  const [openSection, setOpenSection] = useState<string>("highlights");
  const relatedRef = useRef<HTMLDivElement>(null);

  // Amazon Hover Zoom Lens State
  const imgBoxRef = useRef<HTMLDivElement>(null);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [lens, setLens] = useState({ x: 50, y: 50, px: 0, py: 0, w: 420, h: 420 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = imgBoxRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const px = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    setLens({
      x: (px / rect.width) * 100,
      y: (py / rect.height) * 100,
      px,
      py,
      w: rect.width,
      h: rect.height,
    });
  };

  const activeImgRaw = images[imgIdx] ?? null;
  const resolvedZoomSrc =
    resolveMallImageUrl(activeImgRaw) ?? smartProductImageFallback(p.title);
  const safeZoomSrc = isSafeBgUrl(resolvedZoomSrc) ? resolvedZoomSrc : null;

  const lensSize = 150;
  const lensLeft = Math.max(0, Math.min(lens.w - lensSize, lens.px - lensSize / 2));
  const lensTop = Math.max(0, Math.min(lens.h - lensSize, lens.py - lensSize / 2));

  const scrollRelated = (dir: number) => {
    relatedRef.current?.scrollBy({ left: dir * 720, behavior: "smooth" });
  };

  const ratingValue = p.rating ?? 0;
  const reviewCount = p.reviewCount ?? reviews.length;

  return (
    <div className="hidden lg:block bg-white min-h-screen w-full">
      {/* Top Official Store Strip */}
      <div className="border-b border-gray-200 bg-[#F7F8F8] w-full">
        <div className="flex w-full items-center justify-between px-6 py-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-bold text-gray-900">
              {p.isCombo
                ? pick("Ekanno Super Value Combo Collection", "একান্ন সুপার ভ্যালু কম্বো কালেকশন")
                : pick("Verified Ekanno Official Selection", "ভেরিফাইড একান্ন অফিসিয়াল সিলেকশন")}
            </span>
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              {pick("100% Authentic • Fast COD", "১০০% আসল • দ্রুত ক্যাশ অন ডেলিভারি")}
            </span>
          </div>
          <Link
            href={p.vendorId ? `/shop/${p.vendorId}` : "/shop"}
            className="font-semibold text-[#007185] hover:underline"
          >
            {pick("Visit Official Store ›", "অফিসিয়াল স্টোর দেখুন ›")}
          </Link>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="w-full px-6 pt-3 pb-2 text-xs text-gray-600 flex items-center gap-1.5">
        <Link href="/" className="hover:underline text-[#007185]">
          {pick("Home", "হোম")}
        </Link>
        <span>›</span>
        <Link
          href={p.categoryId ? `/category/${p.categoryId}` : "/category/all"}
          className="hover:underline text-[#007185] capitalize"
        >
          {p.categoryId ? p.categoryId.replace(/_/g, " ") : pick("All Categories", "সব ক্যাটাগরি")}
        </Link>
        <span>›</span>
        <span className="truncate max-w-xl text-gray-800 font-medium">{p.title}</span>
      </div>

      {/* Full-Width Amazon 3-Column Core Product Grid */}
      <div className="w-full px-6 py-4 grid grid-cols-12 gap-7 items-start">
        {/* LEFT COLUMN (5 cols): Vertical Thumbnails + Main Image + Amazon Hover Zoom Lens */}
        <div className="col-span-5 sticky top-20 flex gap-3">
          {/* Vertical Thumbnails */}
          <div className="flex w-14 shrink-0 flex-col gap-2">
            {images.slice(0, 6).map((u, idx) => (
              <button
                key={`${u ?? "img"}_${idx}`}
                type="button"
                onMouseEnter={() => setImgIdx(idx)}
                onClick={() => setImgIdx(idx)}
                className={`relative h-14 w-14 overflow-hidden rounded-md border bg-white transition ${
                  imgIdx === idx
                    ? "border-[#007185] ring-2 ring-[#007185]/30"
                    : "border-gray-300 hover:border-gray-500"
                }`}
              >
                <LazyWebPImage
                  src={u}
                  alt={`${p.title} ${idx + 1}`}
                  fill
                  sizes="60px"
                  className="object-contain p-0.5"
                />
              </button>
            ))}
          </div>

          {/* Main Image + Hover Lens + Flyout Zoom Panel */}
          <div className="relative flex-1 flex flex-col items-center">
            <div
              ref={imgBoxRef}
              onMouseEnter={() => setHoverZoom(true)}
              onMouseLeave={() => setHoverZoom(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setZoomOpen(true)}
              className="relative aspect-square w-full cursor-crosshair overflow-hidden rounded-lg border border-gray-200 bg-white"
            >
              <LazyWebPImage
                src={activeImgRaw}
                alt={p.title}
                fill
                priority
                sizes="(max-width: 1440px) 40vw, 560px"
                className="object-contain p-2"
              />

              {/* Amazon Blue Dotted Hover Lens */}
              {hoverZoom && safeZoomSrc && (
                <div
                  className="pointer-events-none absolute border border-[#007185] bg-sky-400/20 shadow-inner"
                  style={{
                    width: `${lensSize}px`,
                    height: `${lensSize}px`,
                    left: `${lensLeft}px`,
                    top: `${lensTop}px`,
                    backgroundImage:
                      "radial-gradient(rgba(0,113,133,0.35) 1px, transparent 1px)",
                    backgroundSize: "6px 6px",
                  }}
                />
              )}

              <button
                type="button"
                aria-label="Share product"
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.share?.({ title: p.title, url: window.location.href }).catch(() => {});
                }}
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white/95 text-gray-700 shadow-sm hover:bg-gray-100"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </div>

            {/* Amazon Right-Side Live 2.4x Zoom Flyout Preview */}
            {hoverZoom && safeZoomSrc && (
              <div className="pointer-events-none absolute left-[calc(100%+18px)] top-0 z-50 h-[520px] w-[540px] overflow-hidden rounded-lg border border-gray-300 bg-white shadow-2xl">
                <div
                  className="h-full w-full bg-no-repeat"
                  style={{
                    backgroundImage: `url("${safeZoomSrc}")`,
                    backgroundSize: "240%",
                    backgroundPosition: `${lens.x}% ${lens.y}%`,
                  }}
                />
              </div>
            )}

            <div className="mt-2.5 flex items-center gap-3 text-xs">
              <span className="text-gray-500">
                {pick("Roll over image to zoom in", "জুম করতে ছবির ওপর মাউস রাখুন")}
              </span>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="inline-flex items-center gap-1 font-medium text-[#007185] hover:underline"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                <span>{pick("Click to see full view", "বড় করে দেখুন")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN (4 cols) */}
        <div className="col-span-4 space-y-3">
          <div>
            <h1 className="text-[22px] font-semibold leading-snug text-gray-900">
              {p.title}
            </h1>
            <Link
              href={p.vendorId ? `/shop/${p.vendorId}` : "/shop"}
              className="mt-1 inline-block text-xs font-medium text-[#007185] hover:underline"
            >
              {pick("Visit the Ekanno Official Store", "একান্ন অফিসিয়াল স্টোর ভিজিট করুন")}
            </Link>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              {reviewCount > 0 && p.rating != null && p.rating > 0 ? (
                <>
                  <span className="font-semibold text-gray-900">{ratingValue.toFixed(1)}</span>
                  <div className="flex text-[#DE7921]">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-4 w-4 fill-[#DE7921]" />
                    ))}
                  </div>
                  <a href="#desktop-reviews" className="text-[#007185] hover:underline">
                    ({reviewCount} {pick("ratings", "রিভিউ")})
                  </a>
                </>
              ) : (
                <span className="text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</span>
              )}
              <span className="text-gray-300">|</span>
              <span className="font-medium text-gray-700">
                {p.soldCount
                  ? `${formatCompactCount(p.soldCount)}+ ${pick("sold", "টি বিক্রি হয়েছে")}`
                  : pick("Popular New Arrival", "নতুন জনপ্রিয় পণ্য")}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center rounded bg-[#232F3E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                Ekanno&apos;s <span className="ml-1 text-[#FF9900]">Choice</span>
              </span>
              {p.isCombo && (
                <span className="rounded bg-purple-700 px-2 py-0.5 text-[11px] font-bold text-white">
                  ⚡ SUPER COMBO
                </span>
              )}
            </div>
          </div>

          <hr className="border-gray-200" />

          <div className="space-y-1">
            <div className="flex items-baseline gap-2.5">
              {p.discountPercent && p.discountPercent > 0 && (
                <span className="text-2xl font-light text-[#CC0C39]">
                  -{p.discountPercent}%
                </span>
              )}
              <span className="text-[28px] font-semibold text-gray-900 leading-none">
                {formatTaka(activePrice)}
              </span>
            </div>
            {p.oldPrice && !selectedVariant && (
              <div className="text-xs text-gray-500">
                {pick("List Price:", "পূর্বমূল্য:")}{" "}
                <span className="line-through">{formatTaka(p.oldPrice)}</span>
              </div>
            )}
            <div className="text-xs text-gray-700">
              {pick("Inclusive of all taxes • Pay via COD, bKash, or Nagad", "সকল চার্জ অন্তর্ভুক্ত • ক্যাশ অন ডেলিভারি ও বিকাশ সুবিধা")}
            </div>
          </div>

          {p.comboItems.length > 0 && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
              <p className="text-xs font-bold text-gray-900 mb-2">
                {pick(
                  `Package Includes (${p.comboItems.length} Items)`,
                  `প্যাকেজে থাকছে (${p.comboItems.length}টি আইটেম)`
                )}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {p.comboItems.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(colors.length > 0 || sizes.length > 0) && (
            <div className="space-y-3 border-t border-gray-200 pt-3">
              {colors.length > 0 && (
                <div>
                  <div className="text-xs text-gray-700 mb-1.5">
                    {pick("Color:", "কালার:")}{" "}
                    <span className="font-bold text-gray-900">
                      {selectedVariant?.color ?? colors[0]}
                    </span>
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
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold border transition ${
                            active
                              ? "border-[#007185] bg-sky-50 text-gray-900 ring-1 ring-[#007185]"
                              : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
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
                  <div className="text-xs text-gray-700 mb-1.5">
                    {pick("Size:", "সাইজ:")}{" "}
                    <span className="font-bold text-gray-900">
                      {selectedVariant?.size ?? sizes[0]}
                    </span>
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
                          className={`rounded-md px-3.5 py-1.5 text-xs font-semibold border transition ${
                            active
                              ? "border-[#007185] bg-sky-50 text-gray-900 ring-1 ring-[#007185]"
                              : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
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

          <div className="divide-y divide-gray-200 border-t border-b border-gray-200 mt-3">
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenSection(openSection === "highlights" ? "" : "highlights")
                }
                className="flex w-full items-center justify-between py-3 text-left text-sm font-bold text-gray-900 hover:text-[#007185]"
              >
                <span>{pick("Top highlights", "মূল বৈশিষ্ট্য")}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openSection === "highlights" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openSection === "highlights" && (
                <ul className="pb-3 pl-4 list-disc space-y-1.5 text-xs text-gray-700">
                  <li>{pick("100% Authentic & Quality Checked by Ekanno", "১০০% আসল এবং একান্ন কোয়ালিটি চেকড পণ্য")}</li>
                  <li>{pick("Express Delivery in Dhaka (6-12 hours) & fast shipping all over Bangladesh", "ঢাকায় এক্সপ্রেস ডেলিভারি (৬-১২ ঘণ্টা) ও সারা বাংলাদেশে দ্রুত হোম ডেলিভারি")}</li>
                  <li>{pick("Easy 7-Day Return & Replacement Guarantee", "৭ দিনের সহজ রিটার্ন ও রিপ্লেসমেন্ট গ্যারান্টি")}</li>
                  <li>{pick("Cash on Delivery (COD) available nationwide", "সারা দেশে ক্যাশ অন ডেলিভারি সুবিধা")}</li>
                </ul>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenSection(openSection === "details" ? "" : "details")
                }
                className="flex w-full items-center justify-between py-3 text-left text-sm font-bold text-gray-900 hover:text-[#007185]"
              >
                <span>{pick("Item details", "পণ্যের বিস্তারিত")}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openSection === "details" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openSection === "details" && (
                <p className="pb-3 text-xs leading-relaxed text-gray-700 whitespace-pre-line">
                  {p.description ||
                    pick(
                      "Premium quality product curated for everyday comfort and durability. Verified merchant stock ready for immediate dispatch.",
                      "প্রিমিয়াম কোয়ালিটির পণ্য — দ্রুত ডেলিভারি ও সহজ পেমেন্ট সুবিধাসহ।"
                    )}
                </p>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenSection(openSection === "warranty" ? "" : "warranty")
                }
                className="flex w-full items-center justify-between py-3 text-left text-sm font-bold text-gray-900 hover:text-[#007185]"
              >
                <span>{pick("Warranty & Returns", "ওয়ারেন্টি ও রিটার্ন")}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openSection === "warranty" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openSection === "warranty" && (
                <div className="pb-3 grid grid-cols-3 gap-2 text-[11px] text-gray-700">
                  <div className="flex items-center gap-1.5 rounded bg-gray-50 p-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span>{pick("Buyer Protection", "ক্রেতা সুরক্ষা")}</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded bg-gray-50 p-2">
                    <RotateCcw className="h-4 w-4 text-[#007185] shrink-0" />
                    <span>{pick("7 Days Return", "৭ দিন রিটার্ন")}</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded bg-gray-50 p-2">
                    <Truck className="h-4 w-4 text-amber-700 shrink-0" />
                    <span>{pick("Fast Shipping", "দ্রুত ডেলিভারি")}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (3 cols): Amazon Buy Box */}
        <div className="col-span-3 sticky top-20 rounded-lg border border-gray-300 bg-white p-4 shadow-sm space-y-3">
          <div className="text-[26px] font-bold text-gray-900 leading-none">
            {formatTaka(activePrice)}
          </div>

          {p.freeDelivery && (
            <div className="ek-free-border">
              <div className="flex items-center justify-between gap-2 rounded-[8.5px] bg-emerald-50 px-2.5 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Truck className="h-4 w-4 shrink-0 text-emerald-700" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-emerald-900">{pick("FREE DELIVERY", "\u09AB\u09CD\u09B0\u09BF \u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF")}</div>
                    <div className="truncate text-[10px] font-semibold text-emerald-700">{pick("\u09F30 Delivery \u2022 Seller Covered", "\u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF \u09F3\u09E6")}</div>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">{pick("FREE", "\u09AB\u09CD\u09B0\u09BF")}</span>
              </div>
            </div>
          )}

          <div className="text-xs text-gray-700 space-y-1">
            <p>
              <span className="font-semibold text-[#007185]">
                {pick("Express Delivery", "এক্সপ্রেস ডেলিভারি")}
              </span>{" "}
              {pick("available in Dhaka (6-12 hours) & nationwide across Bangladesh.", "ঢাকায় (৬-১২ ঘণ্টা) ও সারা বাংলাদেশে।")}
            </p>
            <div className="flex items-center gap-1 text-xs font-medium text-[#007185] pt-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>
                {pick("Deliver to", "ডেলিভারি:")} <strong>{regionName}</strong>
              </span>
            </div>
          </div>

          <div className="text-base font-semibold text-[#007600]">
            {pick("In Stock", "স্টকে আছে")}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="desktop-qty" className="text-xs font-medium text-gray-700">
              {pick("Quantity:", "পরিমাণ:")}
            </label>
            <select
              id="desktop-qty"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="flex-1 rounded-lg border border-gray-300 bg-[#F0F2F2] px-2.5 py-1.5 text-xs font-semibold text-gray-900 shadow-sm outline-none hover:bg-gray-200 cursor-pointer"
            >
              {Array.from({ length: maxStock }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => onAdd(false)}
              className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 text-[13px] font-semibold text-gray-900 shadow-sm transition cursor-pointer"
            >
              {addedToast ? `✓ ${t("added")}` : t("addToCart")}
            </button>
            <button
              type="button"
              onClick={() => onAdd(true)}
              className="w-full rounded-full bg-[#FFA41C] hover:bg-[#FA8900] border border-[#FF8F00] py-2.5 text-[13px] font-semibold text-gray-900 shadow-sm transition cursor-pointer"
            >
              {t("buyNow")}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-y-1.5 pt-2 text-[11px] text-gray-600 border-t border-gray-200">
            <span>{pick("Ships from", "পাঠাবে")}</span>
            <span className="font-medium text-gray-900">Ekanno Express</span>

            <span>{pick("Sold by", "বিক্রেতা")}</span>
            <Link
              href={p.vendorId ? `/shop/${p.vendorId}` : "/shop"}
              className="font-medium text-[#007185] hover:underline truncate"
            >
              Ekanno Verified
            </Link>

            <span>{pick("Returns", "রিটার্ন")}</span>
            <span className="font-medium text-[#007185]">
              {pick("7-day easy return", "৭ দিনের সহজ রিটার্ন")}
            </span>

            <span>{pick("Payment", "পেমেন্ট")}</span>
            <span className="inline-flex items-center gap-1 font-medium text-gray-900">
              <Lock className="h-3 w-3 text-gray-500" />
              COD / bKash
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleWish}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 transition"
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                wished ? "fill-brand-red text-brand-red" : "text-gray-600"
              }`}
            />
            <span>
              {wished
                ? pick("Saved in Wishlist", "উইশলিস্টে সেভ আছে")
                : pick("Add to List", "উইশলিস্টে সেভ করুন")}
            </span>
          </button>
        </div>
      </div>

      {/* Related Products Carousel (Full Width) */}
      {related.length > 0 && (
        <section className="w-full px-6 py-6 border-t border-gray-200 mt-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              {pick("Products related to this item", "এই পণ্যের সাথে সম্পর্কিত আরও পণ্য")}
            </h2>
            <span className="text-xs text-gray-500">
              {pick("Ekanno Recommendations", "একান্ন রেকমেন্ডেশন")}
            </span>
          </div>

          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => scrollRelated(-1)}
              aria-label="Scroll related left"
              className="mr-2 flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              ref={relatedRef}
              className="flex flex-1 gap-4 overflow-x-auto no-scrollbar scroll-smooth py-1"
            >
              {related.map((item, idx) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="group flex w-[205px] shrink-0 flex-col"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded border border-gray-100 bg-gray-50">
                    <LazyWebPImage
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="210px"
                      className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-[13px] font-medium text-[#007185] group-hover:text-[#C7511F] group-hover:underline leading-snug min-h-[36px]">
                    {item.title}
                  </h3>
                  {(item.reviewCount ?? 0) > 0 && item.rating != null && item.rating > 0 ? (
                    <div className="mt-1 flex items-center gap-1 text-xs">
                      <span className="font-semibold text-gray-900">{item.rating.toFixed(1)}</span>
                      <div className="flex text-[#DE7921]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className="h-3.5 w-3.5 fill-[#DE7921]" />
                        ))}
                      </div>
                      <span className="text-[#007185]">
                        ({formatCompactCount(item.reviewCount ?? 0)})
                      </span>
                    </div>
                  ) : (
                    <div className="mt-1 text-xs text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</div>
                  )}
                  {idx % 3 === 0 && (
                    <span className="mt-1 inline-block w-fit rounded bg-[#232F3E] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      Ekanno&apos;s <span className="text-[#FF9900]">Choice</span>
                    </span>
                  )}
                  <div className="mt-1 flex items-baseline gap-1.5">
                    {item.discountPercent && (
                      <span className="text-xs font-semibold text-[#CC0C39]">
                        -{item.discountPercent}%
                      </span>
                    )}
                    <span className="text-base font-bold text-gray-900">
                      {formatTaka(item.price)}
                    </span>
                  </div>
                  {item.oldPrice && (
                    <div className="text-[11px] text-gray-500">
                      List: <span className="line-through">{formatTaka(item.oldPrice)}</span>
                    </div>
                  )}
                  <div className="mt-0.5 text-[11px] text-gray-600">
                    {pick("Express Delivery in BD", "সারা দেশে দ্রুত ডেলিভারি")}
                  </div>
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollRelated(1)}
              aria-label="Scroll related right"
              className="ml-2 flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </section>
      )}

      {/* Customer Reviews Section */}
      <section
        id="desktop-reviews"
        className="w-full px-6 py-6 border-t border-gray-200"
      >
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-4 space-y-2">
            <h2 className="text-lg font-bold text-gray-900">
              {pick("Customer reviews", "ক্রেতাদের রিভিউ")}
            </h2>
            {reviewCount > 0 && p.rating != null && p.rating > 0 ? (
              <div className="flex items-center gap-2">
                <div className="flex text-[#DE7921]">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-5 w-5 fill-[#DE7921]" />
                  ))}
                </div>
                <span className="text-base font-bold text-gray-900">
                  {ratingValue.toFixed(1)} out of 5
                </span>
              </div>
            ) : (
              <p className="text-sm text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</p>
            )}
            <p className="text-xs text-gray-600">
              {reviewCount} {pick("verified customer ratings", "ভেরিফাইড রেটিং")}
            </p>
          </div>

          <div className="col-span-8">
            <ReviewSection productId={p.id} initialReviews={reviews} />
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-xl bg-white p-4 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close full view"
              className="absolute right-3 top-3 z-10 rounded-full bg-gray-100 p-2 hover:bg-gray-200"
            >
              <X className="h-5 w-5 text-gray-800" />
            </button>
            <div className="relative aspect-square max-h-[75vh] w-full overflow-hidden rounded-lg bg-white">
              <LazyWebPImage
                src={activeImgRaw}
                alt={p.title}
                fill
                sizes="800px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
});