"use client";
import Link from "next/link";
import type { MallProduct } from "@/core/domain/mall/Product";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { useTranslation } from "@/core/i18n/useTranslation";

export function ProductCardMobile({ product }: { product: MallProduct }) {
  const { pick } = useTranslation();
  const save = product.oldPrice && product.oldPrice > product.price ? product.oldPrice - product.price : null;
  return (
    <Link prefetch href={`/product/${product.id}`} className="flex flex-col overflow-hidden rounded bg-white shadow-sm">
      <div className="relative aspect-[0.84] w-full bg-gray-100">
        <LazyWebPImage src={product.imageUrl} alt={product.title} fill sizes="(max-width: 768px) 50vw, 200px" className="object-cover" />
        {(product.discountPercent || product.isCombo) && (
          <div className={`absolute bottom-0 left-0 right-0 px-1.5 py-0.5 text-[9.5px] font-extrabold text-white ${product.isCombo ? "bg-purple-700/90" : "bg-brand-orange/90"}`}>
            {product.isCombo && product.discountPercent ? `⚡ COMBO -${product.discountPercent}%` : product.isCombo ? "⚡ COMBO" : `-${product.discountPercent}%`}
          </div>
        )}
      </div>
      <div className="p-1.5">
        <div className="mb-1 flex items-center gap-1">
          <span className="rounded bg-purple-100 px-1 py-0.5 text-[9px] font-extrabold italic text-purple-700">{product.isCombo ? pick("Combo", "কম্বো") : pick("Trends", "ট্রেন্ডস")}</span>
          <span className="rounded bg-gray-100 px-1 py-0.5 text-[9px] text-gray-600">{pick("HowaMall ›", "হাওয়ামল ›")}</span>
        </div>
        <h3 className="truncate text-[11.5px] text-gray-900">{product.title}</h3>
        <p className="mt-0.5 truncate text-[10px] font-medium text-amber-700">{save ? pick(`🔥 Save ${formatTaka(save)}`, `🔥 সাশ্রয় ${formatTaka(save)}`) : pick("✨ Trending New Arrival", "✨ নতুন ট্রেন্ডিং কালেকশন")}</p>
        <p className="mt-0.5 text-[10px] text-gray-500">{product.soldCount ? pick(`${formatCompactCount(product.soldCount)}+ sold`, `${formatCompactCount(product.soldCount)}+ বিক্রি`) : pick("New arrival", "নতুন পণ্য")}</p>
        {product.oldPrice && (
          <div className="mt-0.5 flex items-center gap-1">
            <span className="text-[10.5px] text-gray-400 line-through">{formatTaka(product.oldPrice)}</span>
            {product.discountPercent && <span className="text-[10px] font-bold text-brand-orange">-{product.discountPercent}%</span>}
          </div>
        )}
        <div className="mt-1 inline-flex items-baseline gap-1 rounded bg-[#FFF1EC] px-1.5 py-0.5">
          <span className="text-[13.5px] font-extrabold text-brand-orange">{formatTaka(product.price)}</span>
          <span className="text-[9.5px] text-brand-orange">{product.isCombo ? pick("combo deal", "কম্বো ডিল") : pick("best price", "সেরা দাম")}</span>
        </div>
      </div>
    </Link>
  );
}