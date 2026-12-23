"use client";
import Link from "next/link";
import { Heart, Plus, Check, Star, Truck } from "lucide-react";
import { useState } from "react";
import type { MallProduct } from "@/core/domain/mall/Product";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { useCartStore } from "@/state/useCartStore";
import { useWishlistStore } from "@/state/useWishlistStore";
import { useTranslation } from "@/core/i18n/useTranslation";

export function ProductCardDesktop({ product }: { product: MallProduct }) {
  const { t, pick } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.items.some((p) => p.id === product.id));
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ productId: product.id, variantId: null, title: product.title, imageUrl: product.imageUrl, variantLabel: null, unitPrice: product.price, quantity: 1, maxQuantity: 10, vendorId: product.vendorId ?? null, freeDelivery: Boolean(product.freeDelivery) });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <Link prefetch href={`/product/${product.id}`} className="group relative flex flex-col rounded-xl bg-white border border-gray-200/80 p-2.5 transition hover:shadow-lg hover:border-gray-300">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-50">
        <LazyWebPImage src={product.imageUrl} alt={product.title} fill sizes="(max-width: 768px) 50vw, 260px" className="object-cover transition duration-300 group-hover:scale-105" />
        {(product.isCombo || (product.soldCount ?? 0) >= 500) && (
          <span className={`absolute left-2 top-2 rounded px-2 py-0.5 text-[10px] font-extrabold text-white ${product.isCombo ? "bg-purple-700" : "bg-emerald-800"}`}>
            {product.isCombo ? "COMBO" : t("bestSeller")}
          </span>
        )}
        <button type="button" aria-label="Toggle wishlist" onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(product); }} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm hover:scale-110 transition">
          <Heart className={`h-4 w-4 ${wished ? "fill-brand-red text-brand-red" : "text-gray-500"}`} />
        </button>
        <button type="button" aria-label="Add to cart" onClick={handleQuickAdd} className={`absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg border shadow-md transition ${justAdded ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-white text-gray-800 hover:bg-brand-red hover:text-white hover:border-brand-red"}`}>
          {justAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
      <div className="mt-2.5 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-[13px] font-medium leading-snug text-gray-900 min-h-[36px]">{product.title}</h3>
        {(product.reviewCount ?? 0) > 0 && product.rating != null && product.rating > 0 && (
          <div className="mt-1.5 flex items-center gap-1 text-[11px]">
            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700"><Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />{product.rating.toFixed(1)}</span>
            <span className="text-gray-400">({formatCompactCount(product.reviewCount ?? 0)})</span>
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
          <span className="text-base font-extrabold text-gray-900">{formatTaka(product.price)}</span>
          {product.oldPrice && <span className="text-xs text-gray-400 line-through">{formatTaka(product.oldPrice)}</span>}
          {product.discountPercent && <span className="text-xs font-extrabold text-emerald-600">{product.discountPercent}% {pick("off", "ছাড়")}</span>}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5"><span className="inline-block rounded bg-brand-gold px-2 py-0.5 text-[10px] font-black italic text-gray-900">{t("express")}</span>{product.freeDelivery && (<span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700"><Truck className="h-3 w-3" />{pick("Free Delivery", "\u09AB\u09CD\u09B0\u09BF \u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF")}</span>)}</div>
          <span className="text-[10px] font-semibold text-gray-400">COD</span>
        </div>
      </div>
    </Link>
  );
}