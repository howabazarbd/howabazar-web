"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Lock,
  Share2,
} from "lucide-react";
import type { ProductReview } from "@/core/domain/mall/Review";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { resolveMallImageUrl, smartProductImageFallback } from "@/core/utils/localImages";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { useAppPrefsStore } from "@/state/useAppPrefsStore";
import { useTranslation } from "@/core/i18n/useTranslation";
import { ProductEngagementWeb } from "@/components/mall/ProductEngagementWeb";
import { ReviewSection } from "@/components/mall/product/ReviewSection";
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

function isSafeBgUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const t = url.trim();
  return t.startsWith("/") || t.startsWith("https://") || t.startsWith("http://");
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
  const regionName = useAppPrefsStore((s) => s.regionName);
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
  const [openSection, setOpenSection] = useState<string>("highlights");
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    detail.variants[0]?.id ?? null
  );
  const [qty, setQty] = useState(Math.max(1, p.wholesale_min_qty));
  const [addedToast, setAddedToast] = useState(false);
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

  const activeImgRaw = gallery[imgIdx] ?? null;
  const resolvedZoomSrc =
    resolveMallImageUrl(activeImgRaw) ?? smartProductImageFallback(p.title);
  const safeZoomSrc = isSafeBgUrl(resolvedZoomSrc) ? resolvedZoomSrc : null;
  const lensSize = 150;
  const lensLeft = Math.max(0, Math.min(lens.w - lensSize, lens.px - lensSize / 2));
  const lensTop = Math.max(0, Math.min(lens.h - lensSize, lens.py - lensSize / 2));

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

  const ratingValue = Number(p.rating ?? 0);
  const reviewCount = p.review_count || reviews.length;

  return (
    <>
      {/* ───── DESKTOP VIEW (Exact Amazon 3-Column Retail Style for Wholesale) ───── */}
      <div className="hidden lg:block bg-white min-h-screen w-full">
        {/* Top Official Store Strip */}
        <div className="border-b border-gray-200 bg-[#F7F8F8] w-full">
          <div className="flex w-full items-center justify-between px-6 py-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold text-gray-900">
                {pick("Verified Ekanno Factory Wholesale", "ভেরিফাইড একান্ন ফ্যাক্টরি হোলসেল")}
              </span>
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                {pick(`Direct Bulk Price • MOQ: ${p.wholesale_min_qty} ${p.wholesale_unit}`, `সরাসরি পাইকারি রেট • ন্যূনতম ${p.wholesale_min_qty} ${p.wholesale_unit}`)}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/wholesale/cart"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 text-white px-3 py-1 text-[11px] font-bold hover:bg-emerald-800 transition"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>{pick("Bulk Cart", "পাইকারি কার্ট")} ({wsCartCount})</span>
              </Link>
              <Link
                href={p.vendor_id ? `/shop/${p.vendor_id}` : "/shop"}
                className="font-semibold text-[#007185] hover:underline"
              >
                {pick(`Visit ${p.store_name} ›`, `${p.store_name} দেখুন ›`)}
              </Link>
            </div>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="w-full px-6 pt-3 pb-2 text-xs text-gray-600 flex items-center gap-1.5">
          <Link href="/" className="hover:underline text-[#007185]">
            {pick("Home", "হোম")}
          </Link>
          <span>›</span>
          <Link href="/wholesale" className="hover:underline text-[#007185]">
            {pick("Wholesale", "পাইকারি")}
          </Link>
          <span>›</span>
          <span className="capitalize">{(p.category_id ?? "wholesale").replace(/_/g, " ")}</span>
          <span>›</span>
          <span className="truncate max-w-xl text-gray-800 font-medium">{p.title}</span>
        </div>

        {/* Full-Width Amazon 3-Column Core Product Grid */}
        <div className="w-full px-6 py-4 grid grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN (5 cols): Vertical Thumbnails + Main Image + Amazon Hover Zoom */}
          <div className="col-span-5 sticky top-20 flex gap-3">
            <div className="flex w-14 shrink-0 flex-col gap-2">
              {gallery.slice(0, 6).map((u, idx) => (
                <button
                  key={`${u}_${idx}`}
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
                <span className="absolute left-3 top-3 z-10 rounded bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  WHOLESALE
                </span>
                {hoverZoom && safeZoomSrc && (
                  <div
                    className="pointer-events-none absolute border border-[#007185] bg-sky-400/20 shadow-inner"
                    style={{
                      width: `${lensSize}px`,
                      height: `${lensSize}px`,
                      left: `${lensLeft}px`,
                      top: `${lensTop}px`,
                      backgroundImage: "radial-gradient(rgba(0,113,133,0.35) 1px, transparent 1px)",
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

          {/* MIDDLE COLUMN (4 cols): Title, Wholesale Price, Bulk Tiers, Variants, Accordions */}
          <div className="col-span-4 space-y-3">
            <div>
              <h1 className="text-[22px] font-semibold leading-snug text-gray-900">
                {p.title}
              </h1>
              <Link
                href={p.vendor_id ? `/shop/${p.vendor_id}` : "/shop"}
                className="mt-1 inline-block text-xs font-medium text-[#007185] hover:underline"
              >
                {pick(`Visit ${p.store_name} Store`, `${p.store_name} স্টোর ভিজিট করুন`)}
              </Link>

              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                {reviewCount > 0 && ratingValue > 0 ? (
                  <>
                    <span className="font-semibold text-gray-900">{ratingValue.toFixed(1)}</span>
                    <div className="flex text-[#DE7921]">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="h-4 w-4 fill-[#DE7921]" />
                      ))}
                    </div>
                    <a href="#desktop-ws-reviews" className="text-[#007185] hover:underline">
                      ({reviewCount} {pick("ratings", "রিভিউ")})
                    </a>
                  </>
                ) : (
                  <span className="text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</span>
                )}
                {p.sold_count > 0 && (
                  <>
                    <span className="text-gray-300">|</span>
                    <span className="font-medium text-gray-700">
                      {formatCompactCount(p.sold_count)} {pick("sold in bulk", "বিক্রি হয়েছে")}
                    </span>
                  </>
                )}
              </div>

              <div className="mt-2 flex items-center gap-2">
                <span className="inline-flex items-center rounded bg-[#232F3E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Ekanno <span className="ml-1 text-[#FF9900]">Wholesale</span>
                </span>
                <span className="rounded bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white">
                  MOQ: {p.wholesale_min_qty} {p.wholesale_unit}
                </span>
              </div>
            </div>

            <hr className="border-gray-200" />

            <div className="space-y-1">
              <div className="flex items-baseline gap-2.5">
                {disc > 0 && (
                  <span className="text-2xl font-light text-[#CC0C39]">-{disc}%</span>
                )}
                <span className="text-[28px] font-semibold text-gray-900 leading-none">
                  {formatTaka(activeUnit)}
                </span>
                <span className="text-xs font-semibold text-gray-500">/ {p.wholesale_unit}</span>
              </div>
              {p.retail_price > activeUnit && (
                <div className="text-xs text-gray-500">
                  {pick("Retail Price:", "খুচরা মূল্য:")}{" "}
                  <span className="line-through">{formatTaka(p.retail_price)}</span>
                </div>
              )}
              {totalSaved > 0 && (
                <div className="text-xs font-semibold text-[#007600]">
                  {pick(
                    `You save ${formatTaka(totalSaved)} on ${qty} ${p.wholesale_unit} vs retail`,
                    `${qty} ${p.wholesale_unit}-এ সাশ্রয় ${formatTaka(totalSaved)}`
                  )}
                </div>
              )}
            </div>

            {/* Bulk Price Tiers */}
            {allTiers.length > 0 && (
              <div className="border-t border-gray-200 pt-3">
                <div className="text-xs font-bold text-gray-800 mb-2 inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#007185]" />
                  <span>{pick("Bulk Price Tiers (Click to select):", "পাইকারি টায়ার রেট (সিলেক্ট করুন):")}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {allTiers.map((tier, idx) => {
                    const active = activeUnit === tier.price && qty >= tier.min_qty;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setQty(Math.min(maxStock, tier.min_qty))}
                        className={`rounded-md border p-2 text-left transition cursor-pointer ${
                          active
                            ? "border-[#007185] bg-sky-50 ring-1 ring-[#007185]"
                            : "border-gray-300 bg-white hover:bg-gray-50"
                        }`}
                      >
                        <div className="text-[11px] text-gray-600">
                          {tier.min_qty}+ {p.wholesale_unit}
                        </div>
                        <div className="text-sm font-bold text-gray-900">
                          {formatTaka(tier.price)}
                          <span className="text-[10px] font-normal text-gray-500">/{p.wholesale_unit}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Variants */}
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

            {/* Amazon Accordions */}
            <div className="divide-y divide-gray-200 border-t border-b border-gray-200 mt-3">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === "highlights" ? "" : "highlights")}
                  className="flex w-full items-center justify-between py-3 text-left text-sm font-bold text-gray-900 hover:text-[#007185]"
                >
                  <span>{pick("Top highlights", "মূল বৈশিষ্ট্য")}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSection === "highlights" ? "rotate-180" : ""}`} />
                </button>
                {openSection === "highlights" && (
                  <ul className="pb-3 pl-4 list-disc space-y-1.5 text-xs text-gray-700">
                    <li>{pick("Admin-approved factory direct wholesale stock", "অ্যাডমিন অনুমোদিত ফ্যাক্টরি ডাইরেক্ট পাইকারি পণ্য")}</li>
                    <li>{pick(`Minimum Order Quantity (MOQ): ${p.wholesale_min_qty} ${p.wholesale_unit}`, `সর্বনিম্ন অর্ডার: ${p.wholesale_min_qty} ${p.wholesale_unit}`)}</li>
                    <li>{pick("Nationwide bulk courier & express delivery", "সারা দেশে দ্রুত বাল্ক কুরিয়ার ডেলিভারি")}</li>
                    <li>{pick("7-day bulk quality inspection support", "৭ দিন যাচাই ও সাপোর্ট সুবিধা")}</li>
                  </ul>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === "details" ? "" : "details")}
                  className="flex w-full items-center justify-between py-3 text-left text-sm font-bold text-gray-900 hover:text-[#007185]"
                >
                  <span>{pick("Wholesale specifications", "পাইকারি বিস্তারিত")}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSection === "details" ? "rotate-180" : ""}`} />
                </button>
                {openSection === "details" && (
                  <p className="pb-3 text-xs leading-relaxed text-gray-700 whitespace-pre-line">
                    {p.description ||
                      pick(
                        "Factory direct wholesale item with verified stock and nationwide shipping across Bangladesh.",
                        "সরাসরি কারখানা রেটে পাইকারি পণ্য — সারা দেশে কুরিয়ার ডেলিভারি।"
                      )}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === "warranty" ? "" : "warranty")}
                  className="flex w-full items-center justify-between py-3 text-left text-sm font-bold text-gray-900 hover:text-[#007185]"
                >
                  <span>{pick("Warranty & Bulk Shipping", "ওয়ারেন্টি ও ডেলিভারি")}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSection === "warranty" ? "rotate-180" : ""}`} />
                </button>
                {openSection === "warranty" && (
                  <div className="pb-3 grid grid-cols-3 gap-2 text-[11px] text-gray-700">
                    <div className="flex items-center gap-1.5 rounded bg-gray-50 p-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                      <span>{pick("Verified Stock", "যাচাইকৃত স্টক")}</span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded bg-gray-50 p-2">
                      <RotateCcw className="h-4 w-4 text-[#007185] shrink-0" />
                      <span>{pick("7-Day Check", "৭ দিন যাচাই")}</span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded bg-gray-50 p-2">
                      <Truck className="h-4 w-4 text-amber-700 shrink-0" />
                      <span>{pick("All-BD Bulk", "সারা দেশে")}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (3 cols): Amazon Wholesale Buy Box */}
          <div className="col-span-3 sticky top-20 rounded-lg border border-gray-300 bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[26px] font-bold text-gray-900 leading-none">
                {formatTaka(activeUnit)}
              </span>
              <span className="text-xs font-semibold text-gray-500">/ {p.wholesale_unit}</span>
            </div>

            <div className="rounded bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-800">
              {pick("Order Total:", "মোট মূল্য:")}{" "}
              <span className="font-bold text-gray-900">{formatTaka(activeUnit * qty)}</span>{" "}
              ({qty} {p.wholesale_unit})
            </div>

            <div className="text-xs text-gray-700 space-y-1">
              <p>
                <span className="font-semibold text-[#007185]">
                  {pick("Express Bulk Delivery", "এক্সপ্রেস পাইকারি ডেলিভারি")}
                </span>{" "}
                {pick("available in Kushtia & nationwide.", "কুষ্টিয়া ও সারা বাংলাদেশে।")}
              </p>
              <div className="flex items-center gap-1 text-xs font-medium text-[#007185] pt-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {pick("Deliver to", "ডেলিভারি:")} <strong>{regionName}</strong>
                </span>
              </div>
            </div>

            <div className="text-base font-semibold text-[#007600]">
              {p.stock > 0
                ? pick(`In Stock (${p.stock} ${p.wholesale_unit})`, `স্টকে আছে (${p.stock} ${p.wholesale_unit})`)
                : pick("Made to Order / Available", "অর্ডার অনুযায়ী সরবরাহ")}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-gray-700">
                <span className="font-medium">{pick("Order Quantity:", "পরিমাণ:")}</span>
                <span className="text-[11px] text-gray-500">Min: {p.wholesale_min_qty}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(p.wholesale_min_qty, q - 1))}
                  className="h-8 w-8 rounded-lg border border-gray-300 bg-[#F0F2F2] flex items-center justify-center hover:bg-gray-200 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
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
                  className="flex-1 rounded-lg border border-gray-300 py-1 text-center text-xs font-bold text-gray-900"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                  className="h-8 w-8 rounded-lg border border-gray-300 bg-[#F0F2F2] flex items-center justify-center hover:bg-gray-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 text-[13px] font-semibold text-gray-900 shadow-sm transition cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                {addedToast && <Check className="h-4 w-4 text-emerald-700" />}
                <span>
                  {addedToast
                    ? pick("Added to Bulk Cart!", "পাইকারি কার্টে যুক্ত হয়েছে!")
                    : pick("Add to Bulk Cart", "পাইকারি কার্টে যোগ করুন")}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="w-full rounded-full bg-[#FFA41C] hover:bg-[#FA8900] border border-[#FF8F00] py-2.5 text-[13px] font-semibold text-gray-900 shadow-sm transition cursor-pointer"
              >
                {pick("Buy Wholesale Now", "এখনই পাইকারি কিনুন")}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-y-1.5 pt-2 text-[11px] text-gray-600 border-t border-gray-200">
              <span>{pick("Ships from", "পাঠাবে")}</span>
              <span className="font-medium text-gray-900">Ekanno Bulk</span>

              <span>{pick("Sold by", "বিক্রেতা")}</span>
              <Link
                href={p.vendor_id ? `/shop/${p.vendor_id}` : "/shop"}
                className="font-medium text-[#007185] hover:underline truncate"
              >
                {p.store_name}
              </Link>

              <span>{pick("Returns", "রিটার্ন")}</span>
              <span className="font-medium text-[#007185]">
                {pick("7-day inspection", "৭ দিন যাচাই")}
              </span>

              <span>{pick("Payment", "পেমেন্ট")}</span>
              <span className="inline-flex items-center gap-1 font-medium text-gray-900">
                <Lock className="h-3 w-3 text-gray-500" />
                COD / bKash
              </span>
            </div>

            {p.vendor_id && (
              <Link
                href={`/account/messages?vendor=${p.vendor_id}`}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 transition"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#007185]" />
                <span>{pick("Chat with Supplier", "সাপ্লায়ারের সাথে চ্যাট করুন")}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Related Wholesale Products Carousel */}
        {related.length > 0 && (
          <section className="w-full px-6 py-6 border-t border-gray-200 mt-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {pick("More Wholesale Products", "আরও পাইকারি পণ্য দেখুন")}
              </h2>
              <Link href="/wholesale" className="text-xs font-semibold text-[#007185] hover:underline">
                {pick("See all wholesale ›", "সব পাইকারি পণ্য ›")}
              </Link>
            </div>
            <div className="relative flex items-center">
              <button
                type="button"
                onClick={() => relatedRef.current?.scrollBy({ left: -720, behavior: "smooth" })}
                aria-label="Scroll left"
                className="mr-2 flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div ref={relatedRef} className="flex flex-1 gap-4 overflow-x-auto no-scrollbar scroll-smooth py-1">
                {related.map((item) => (
                  <Link key={item.id} href={`/wholesale/${item.id}`} className="group flex w-[205px] shrink-0 flex-col">
                    <div className="relative aspect-square w-full overflow-hidden rounded border border-gray-100 bg-gray-50">
                      <LazyWebPImage
                        src={item.image_url}
                        alt={item.title}
                        fill
                        sizes="210px"
                        className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-[13px] font-medium text-[#007185] group-hover:text-[#C7511F] group-hover:underline leading-snug min-h-[36px]">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-base font-bold text-gray-900">{formatTaka(item.wholesale_price)}</span>
                      <span className="text-[11px] text-gray-500">/{item.wholesale_unit}</span>
                    </div>
                    <div className="text-[11px] text-emerald-700 font-semibold">
                      MOQ: {item.wholesale_min_qty} {item.wholesale_unit}
                    </div>
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={() => relatedRef.current?.scrollBy({ left: 720, behavior: "smooth" })}
                aria-label="Scroll right"
                className="ml-2 flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </section>
        )}

        {/* Reviews */}
        <section id="desktop-ws-reviews" className="w-full px-6 py-6 border-t border-gray-200">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-4 space-y-2">
              <h2 className="text-lg font-bold text-gray-900">
                {pick("Customer reviews", "ক্রেতাদের রিভিউ")}
              </h2>
              {reviewCount > 0 && ratingValue > 0 ? (
                <div className="flex items-center gap-2">
                  <div className="flex text-[#DE7921]">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-5 w-5 fill-[#DE7921]" />
                    ))}
                  </div>
                  <span className="text-base font-bold text-gray-900">{ratingValue.toFixed(1)} out of 5</span>
                </div>
              ) : (
                <p className="text-sm text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</p>
              )}
              <p className="text-xs text-gray-600">{reviewCount} {pick("verified ratings", "ভেরিফাইড রেটিং")}</p>
            </div>
            <div className="col-span-8">
              <ReviewSection productId={p.id} initialReviews={reviews} />
            </div>
          </div>
        </section>
      </div>

      {/* ───── MOBILE VIEW (Exact Android Wholesale Detail Style) ───── */}
      <div className="lg:hidden min-h-screen bg-[#F2FBF7] pb-24">
        <div className="sticky top-0 z-40 bg-white border-b border-emerald-100 shadow-sm">
          <div className="px-3 h-12 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Link href="/wholesale" className="p-1.5 rounded-full hover:bg-emerald-50 text-gray-800 shrink-0">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <span className="truncate text-xs font-bold text-gray-800">{p.title}</span>
            </div>
            <Link href="/wholesale/cart" className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-extrabold shrink-0">
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>{pick("Bulk Cart", "কার্ট")} ({wsCartCount})</span>
            </Link>
          </div>
        </div>

        <div className="px-2.5 pt-3 space-y-3.5">
          <div className="bg-white rounded-2xl border border-emerald-100 p-3 space-y-2.5">
            <div onClick={() => setZoomOpen(true)} className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-50">
              <LazyWebPImage src={gallery[imgIdx] ?? null} alt={p.title} fill priority className="object-contain p-2" />
              <span className="absolute left-3 top-3 rounded-md bg-emerald-700 px-2.5 py-1 text-[10px] font-black text-white">WHOLESALE</span>
              {disc > 0 && (
                <span className="absolute right-3 top-3 rounded-md bg-[#DB2777] px-2 py-1 text-xs font-black text-white">-{disc}%</span>
              )}
              {gallery.length > 0 && (
                <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {imgIdx + 1}/{gallery.length}
                </span>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((u, idx) => (
                  <button
                    key={`${u}_${idx}`}
                    type="button"
                    onClick={() => setImgIdx(idx)}
                    className={`relative h-14 w-14 shrink-0 rounded-lg overflow-hidden border-2 ${imgIdx === idx ? "border-emerald-600" : "border-gray-200"}`}
                  >
                    <LazyWebPImage src={u} alt={`${p.title} ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-emerald-100 p-4 space-y-3">
            <div className="rounded-xl bg-gradient-to-r from-[#064E3B] to-[#DB2777] px-3.5 py-2 text-white flex items-center justify-between text-xs font-extrabold">
              <span>{pick("FACTORY WHOLESALE DEAL", "কারখানা পাইকারি ডিল")}</span>
              <span className="text-amber-300">MOQ: {p.wholesale_min_qty} {p.wholesale_unit}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-700">{formatTaka(activeUnit)}</span>
              <span className="text-xs font-bold text-gray-500">/ {p.wholesale_unit}</span>
              {p.retail_price > activeUnit && (
                <span className="text-sm text-gray-400 line-through">{formatTaka(p.retail_price)}</span>
              )}
            </div>
            <h1 className="text-base font-extrabold text-gray-900 leading-snug">{p.title}</h1>
            <div className="flex flex-wrap items-center gap-2"><span className="rounded bg-amber-600 px-2 py-0.5 text-[10px] font-extrabold text-white">Best Sellers</span><span className="text-[11px] font-bold text-emerald-700">Admin-Approved Wholesale</span></div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
              {reviewCount > 0 && ratingValue > 0 ? (
                <>
                  <span className="inline-flex items-center gap-1 font-bold text-gray-900">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {ratingValue.toFixed(1)}
                  </span>
                  <span>({reviewCount})</span>
                </>
              ) : (
                <span className="text-gray-400">{pick("No reviews yet", "এখনো কোনো রিভিউ নেই")}</span>
              )}
              {p.sold_count > 0 && (
                <>
                  <span>•</span>
                  <span>{formatCompactCount(p.sold_count)} {pick("Sold", "বিক্রি")}</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-emerald-100 p-4 space-y-3">
            <span className="text-xs font-extrabold text-gray-900 inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-emerald-700" />
              {pick("Bulk Price Tiers", "পাইকারি টায়ার রেট")}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {allTiers.map((tier, idx) => {
                const active = activeUnit === tier.price && qty >= tier.min_qty;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQty(Math.min(maxStock, tier.min_qty))}
                    className={`rounded-xl border p-2.5 text-left ${active ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/30" : "border-gray-200 bg-gray-50/50"}`}
                  >
                    <div className="text-[11px] font-bold text-gray-600">{tier.min_qty}+ {p.wholesale_unit}</div>
                    <div className="text-sm font-black text-emerald-700">{formatTaka(tier.price)}/{p.wholesale_unit}</div>
                  </button>
                );
              })}
            </div>

            {(colors.length > 0 || sizes.length > 0) && (
              <div className="space-y-2.5 border-t pt-3">
                {colors.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {colors.map((c) => {
                      const match = detail.variants.find((v) => v.color === c);
                      const active = selectedVariant?.color === c;
                      return (
                        <button key={c} type="button" onClick={() => match && setSelectedVariantId(match.id)} className={`rounded-lg px-3 py-1 text-xs font-bold border ${active ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-gray-200"}`}>
                          {c}
                        </button>
                      );
                    })}
                  </div>
                )}
                {sizes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((s) => {
                      const match = detail.variants.find((v) => v.size === s && (!selectedVariant?.color || v.color === selectedVariant.color)) ?? detail.variants.find((v) => v.size === s);
                      const active = selectedVariant?.size === s;
                      return (
                        <button key={s} type="button" onClick={() => match && setSelectedVariantId(match.id)} className={`rounded-lg px-3 py-1 text-xs font-bold border ${active ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-gray-200"}`}>
                          {s}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between border-t pt-3">
              <div>
                <div className="text-xs font-extrabold text-gray-900">{pick("Order Quantity", "পরিমাণ")}</div>
                <div className="text-[11px] text-gray-500">Min: {p.wholesale_min_qty} {p.wholesale_unit}</div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setQty((q) => Math.max(p.wholesale_min_qty, q - 1))} className="h-8 w-8 rounded-lg border border-gray-300 flex items-center justify-center"><Minus className="h-4 w-4" /></button>
                <input type="number" min={p.wholesale_min_qty} max={maxStock} value={qty} onChange={(e) => { const v = Number(e.target.value) || p.wholesale_min_qty; setQty(Math.min(maxStock, Math.max(p.wholesale_min_qty, v))); }} className="w-16 rounded-lg border border-gray-300 py-1 text-center text-sm font-extrabold" />
                <button type="button" onClick={() => setQty((q) => Math.min(maxStock, q + 1))} className="h-8 w-8 rounded-lg border border-gray-300 flex items-center justify-center"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
          </div>

          <section className="bg-white rounded-2xl border border-emerald-100 p-4 space-y-2">
            <h2 className="text-sm font-extrabold text-gray-900">{pick("Product Details", "পণ্যের বিস্তারিত")}</h2>
            <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
              {p.description || pick("Admin-approved wholesale item.", "অ্যাডমিন অনুমোদিত পাইকারি পণ্য।")}
            </p>
          </section>

          <ProductEngagementWeb productId={p.id} initialReviews={reviews} />
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-emerald-200 px-2.5 py-2 flex items-center gap-2 shadow-lg">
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
          <button type="button" onClick={() => handleAdd(false)} className="flex-1 rounded-xl bg-orange-600 py-3 text-xs font-extrabold text-white">
            {addedToast ? "✓ Added" : pick("Add to Cart", "কার্টে নিন")}
          </button>
          <button type="button" onClick={() => handleAdd(true)} className="flex-1 rounded-xl bg-amber-500 py-3 text-xs font-extrabold text-white">
            {pick("Buy Now", "অর্ডার করুন")}
          </button>
        </div>
      </div>

      {/* Lightbox Modal (Shared PC & Mobile) */}
      {zoomOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4" onClick={() => setZoomOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-3xl rounded-xl bg-white p-4 shadow-2xl">
            <button type="button" onClick={() => setZoomOpen(false)} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-full bg-gray-100 p-2 hover:bg-gray-200">
              <X className="h-5 w-5 text-gray-800" />
            </button>
            <div className="relative aspect-square max-h-[75vh] w-full overflow-hidden rounded-lg bg-white">
              <LazyWebPImage src={activeImgRaw} alt={p.title} fill sizes="800px" className="object-contain" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}