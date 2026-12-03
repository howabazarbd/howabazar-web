"use client";
import Link from "next/link";
import { useTranslation } from "@/core/i18n/useTranslation";
import type { MallProduct } from "@/core/domain/mall/Product";
import { ProductCardDesktop } from "./ProductCardDesktop";

export function DealOfTheDaySection({ products }: { products: MallProduct[] }) {
  const { t } = useTranslation();
  if (products.length === 0) return null;
  return (
    <section className="hidden lg:block mx-auto max-w-[1440px] px-4 mt-5">
      <div className="overflow-hidden rounded-2xl bg-brand-red shadow-sm">
        <div className="flex items-center justify-between px-5 py-3 text-white">
          <h2 className="text-xl font-black tracking-wide">{t("dealOfTheDay")}</h2>
          <Link href="/deals" className="rounded-full bg-white px-4 py-1 text-xs font-extrabold text-brand-red hover:bg-amber-300 hover:text-gray-900 transition">{t("seeAll")} ›</Link>
        </div>
        <div className="bg-brand-gold px-5 py-1 text-xs font-extrabold text-gray-900 overflow-hidden whitespace-nowrap">⚡ {t("dontMissOut")} &nbsp;&nbsp;•&nbsp;&nbsp; ⚡ {t("dontMissOut")}</div>
        <div className="grid grid-cols-5 gap-3 p-4">
          {products.slice(0, 5).map((p) => <ProductCardDesktop key={p.id} product={p} />)}
        </div>
      </div>
    </section>
  );
}