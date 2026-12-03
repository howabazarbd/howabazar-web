"use client";
import Link from "next/link";
import type { MallCategoryTile } from "@/core/domain/mall/Category";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { useTranslation } from "@/core/i18n/useTranslation";

export function CategoryCircleStrip({ categories }: { categories: MallCategoryTile[] }) {
  const { label, pick } = useTranslation();
  if (categories.length === 0) return null;

  return (
    <section className="lg:hidden bg-white px-2 py-3">
      <div className="grid grid-cols-5 gap-x-1.5 gap-y-3">
        {categories.slice(0, 15).map((cat) => {
          const slug = cat.categoryKey || cat.id;
          const isCombo = slug === "combo";
          const href = isCombo ? "/combos" : `/category/${slug}`;
          return (
            <Link key={cat.id} href={href} className="flex flex-col items-center text-center">
              <div
                className={`relative aspect-square w-full max-w-[58px] rounded-full overflow-hidden ${
                  isCombo
                    ? "p-[2.5px] bg-gradient-to-tr from-pink-500 via-amber-400 to-purple-600"
                    : "border border-gray-200 bg-gray-50"
                }`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-full bg-white">
                  <LazyWebPImage
                    src={cat.imageUrl}
                    fallbackKey={`cat_${slug}`}
                    alt={cat.name}
                    fill
                    fallbackEmoji={cat.emoji ?? "🛍️"}
                    className="object-cover"
                  />
                </div>
                {isCombo && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full bg-brand-red px-1.5 text-[7px] font-black text-white">
                    {pick("COMBO", "কম্বো")}
                  </span>
                )}
              </div>
              <span
                className={`mt-1 line-clamp-2 text-[10.5px] leading-tight ${
                  isCombo ? "font-extrabold text-brand-red" : "font-medium text-gray-800"
                }`}
              >
                {label(cat.name, slug)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}