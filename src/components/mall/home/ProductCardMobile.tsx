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

export function ProductCardMobile({ product }: { product: MallProduct }) {
  const { pick } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.items.some((p) => p.id === product.id));
  const [added, setAdded] = useState(false);
  const save = product.oldPrice && product.oldPrice > product.price ? product.oldPrice - product.price : null;
  return (
    <Link prefetch href={`/product/${product.id}`} className="ek-card flex flex-col overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="relative aspect-[0.84] w-full bg-gray-100">
        <LazyWebPImage src={product.imageUrl} alt={product.title} fill sizes="(max-width: 768px) 50vw, 200px" className="object-cover" />
        {(product.discountPercent || product.isCombo) && (
          <span className="absolute left-0 top-0 rounded-br-lg bg-gradient-to-r from-violet-600 to-[#E91E63] px-1.5 py-0.5 text-[9px] font-black text-white">
            {product.isCombo ? "COMBO DEAL" : "HOT DEAL"}
          </span>
        )}
        <button type="button" aria-label="Wishlist" onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(product); }} className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow">
          <Heart className={`h-4 w-4 ${wished ? "fill-brand-red text-brand-red" : "text-gray-500"}`} />
        </button>
        <button type="button" aria-label="Add to cart" onClick={(e) => { e.preventDefault(); e.stopPropagation(); addItem({ productId: product.id, variantId: null, title: product.title, imageUrl: product.imageUrl, variantLabel: null, unitPrice: product.price, quantity: 1, maxQuantity: 10, vendorId: product.vendorId ?? null, freeDelivery: Boolean(product.freeDelivery) }); setAdded(true); setTimeout(() => setAdded(false), 1200); }} className={`absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-lg shadow ${added ? "ek-pop bg-emerald-600 text-white" : "bg-white text-gray-800"}`}>
          {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
      <div className="p-2">
        <div className="mb-1 flex items-center gap-1">
          <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1 py-0.5 text-[8.5px] font-extrabold text-emerald-700"><Truck className="h-2.5 w-2.5" /> FAST COD</span>
          {product.discountPercent ? <span className="rounded bg-pink-50 px-1 py-0.5 text-[8.5px] font-extrabold text-[#E91E63]">Hot</span> : null}
        </div>
        <h3 className="line-clamp-2 min-h-[30px] text-[12px] font-medium leading-snug text-gray-900">{product.title}</h3>
        {save ? <p className="mt-0.5 truncate text-[10px] font-medium text-amber-700">{pick(`Save ${formatTaka(save)}`, `সাশ্রয় ${formatTaka(save)}`)}</p> : null}
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="text-[15px] font-extrabold text-orange-600">{formatTaka(product.price)}</span>
          {product.discountPercent ? <span className="rounded bg-[#E91E63] px-1.5 py-0.5 text-[9px] font-black text-white">{product.discountPercent}% OFF</span> : null}
        </div>
                <div className="mt-0.5 flex items-center justify-between">
          {product.oldPrice ? <span className="text-[10.5px] text-gray-400 line-through">{formatTaka(product.oldPrice)}</span> : <span />}
          {(product.reviewCount ?? 0) > 0 && product.rating != null && product.rating > 0 ? (
            <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-gray-700"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{product.rating.toFixed(1)}</span>
          ) : product.soldCount ? (
            <span className="text-[10px] text-gray-500">{formatCompactCount(product.soldCount)}+ {pick("sold", "\u09AC\u09BF\u0995\u09CD\u09B0\u09BF")}</span>
          ) : (
            <span className="text-[10px] text-gray-400">{pick("New arrival", "\u09A8\u09A4\u09C1\u09A8 \u09AA\u09A3\u09CD\u09AF")}</span>
          )}
        </div>
        {product.freeDelivery && (
          <div className="mt-1 inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9.5px] font-extrabold text-emerald-700">
            <Truck className="h-2.5 w-2.5" />
            <span>{pick("Free Delivery", "\u09AB\u09CD\u09B0\u09BF \u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF")}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
