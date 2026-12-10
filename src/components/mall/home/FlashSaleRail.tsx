"use client";
import Link from "next/link";
import type { MallProduct } from "@/core/domain/mall/Product";
import { formatTaka } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { CountdownBadge } from "@/components/common/CountdownBadge";
import { useTranslation } from "@/core/i18n/useTranslation";

export function FlashSaleRail({ title, endsAt, products }: { title: string; endsAt: string | null; products: MallProduct[]; }) {
  const { t } = useTranslation();
  if (products.length === 0) return null;
  return (
    <section className="hidden lg:block mx-auto max-w-[1440px] px-4 mt-5">
      <div className="rounded-2xl bg-[#004B3E] p-4 text-white shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3"><h2 className="text-lg font-extrabold">⚡ {title}</h2><CountdownBadge endsAt={endsAt} /></div>
          <Link href="/flash-deals" className="text-xs font-bold text-amber-300 hover:underline">{t("seeAll")} ›</Link>
        </div>
        <div className="grid grid-cols-6 gap-3">
          {products.slice(0, 6).map((p) => (
            <Link key={p.id} href={`/product/${p.id}`} className="rounded-xl bg-white p-2.5 text-gray-900 hover:shadow-lg transition">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-50"><LazyWebPImage src={p.imageUrl} alt={p.title} fill className="object-cover" /></div>
              <div className="mt-2 flex items-center gap-1.5">
                {p.discountPercent && <span className="rounded bg-brand-red px-1.5 py-0.5 text-[10px] font-extrabold text-white">{p.discountPercent}% off</span>}
                <span className="text-[10px] font-bold text-brand-red">Flash Deal</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-sm font-extrabold">{formatTaka(p.price)}</span>
                {p.oldPrice && <span className="text-[11px] text-gray-400 line-through">{formatTaka(p.oldPrice)}</span>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}