"use client";

import Link from "next/link";
import { memo } from "react";
import { LayoutGrid } from "lucide-react";
import type { MallCategoryNode } from "@/core/domain/mall/Category";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { MobileMallHeader } from "@/components/layout/MobileMallHeader";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { useTranslation } from "@/core/i18n/useTranslation";

interface CategoryTheme {
  accent: string;
  darkTile: string;
}

const PALETTES: CategoryTheme[] = [
  { accent: "#D63E83", darkTile: "#2B081B" },
  { accent: "#0096A6", darkTile: "#002124" },
  { accent: "#3E5F5C", darkTile: "#101918" },
  { accent: "#204C8E", darkTile: "#071326" },
  { accent: "#D48800", darkTile: "#261800" },
  { accent: "#009963", darkTile: "#032619" },
  { accent: "#949818", darkTile: "#1F2004" },
  { accent: "#916152", darkTile: "#261814" },
];

function paletteAt(i: number): CategoryTheme {
  return PALETTES[i % PALETTES.length] ?? { accent: "#D63E83", darkTile: "#2B081B" };
}

export const ShajgojCategoryView = memo(function ShajgojCategoryView({
  sections,
}: {
  sections: Array<{ root: MallCategoryNode; children: MallCategoryNode[] }>;
}) {
  const { lang, pick } = useTranslation();

  return (
    <SafeBoundary>
      <div className="min-h-screen bg-[#F5F6F6]">
        <MobileMallHeader overlay={false} />

        {/* Quick Department Jump Bar (Prevents Header Clipping & Boosts Navigation) */}
        <div className="sticky top-0 lg:top-[60px] z-30 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex w-full items-center gap-2 overflow-x-auto no-scrollbar px-3.5 py-2.5">
            {sections.map(({ root }, idx) => {
              const title = lang === "bn" && root.nameBn ? root.nameBn : root.nameEn;
              const theme = paletteAt(idx);
              return (
                <a
                  key={root.slug}
                  href={`#cat-${root.slug}`}
                  className="shrink-0 rounded-full border px-3.5 py-1 text-xs font-bold transition hover:text-white"
                  style={{
                    borderColor: theme.accent,
                    color: theme.accent,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.accent;
                    e.currentTarget.style.color = "#FFFFFF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = theme.accent;
                  }}
                >
                  {title}
                </a>
              );
            })}
          </div>
        </div>

        <div className="mx-auto w-full px-3.5 lg:px-5 pt-6 pb-12 space-y-8">
          {sections.map(({ root, children }, idx) => {
            const theme = paletteAt(idx);
            const rootTitle = lang === "bn" && root.nameBn ? root.nameBn : root.nameEn;

            return (
              <section
                key={root.slug}
                id={`cat-${root.slug}`}
                className="scroll-mt-28 rounded-2xl bg-white p-4 lg:p-5 shadow-sm border border-gray-100"
              >
                {/* Header Row: Title + Subtitle (left), Hero Image (right) */}
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-gray-100 mb-4">
                  <div>
                    <h2
                      className="text-[22px] lg:text-2xl font-black leading-tight"
                      style={{ color: theme.accent }}
                    >
                      {rootTitle}
                    </h2>
                    <p className="mt-1 text-xs lg:text-sm text-gray-600 leading-snug">
                      {pick(
                        `Wide Range of ${rootTitle} Collection for Every Need`,
                        `${rootTitle}-এর বিশাল কালেকশন আপনার প্রতিটি প্রয়োজনে`
                      )}
                    </p>
                  </div>

                  <Link
                    href={`/category/${root.slug}`}
                    className="relative h-20 w-24 lg:h-24 lg:w-28 shrink-0 overflow-hidden rounded-xl bg-gray-50 border border-gray-100"
                  >
                    <LazyWebPImage
                      src={root.imageUrl}
                      fallbackKey={`cat_${root.slug}`}
                      alt={rootTitle}
                      fill
                      sizes="120px"
                      fallbackEmoji={root.emoji ?? "🛍️"}
                      className="object-cover"
                    />
                  </Link>
                </div>

                {/* 4-Column Mobile / 8-Column Desktop FULL-IMAGE Cards */}
                <div className="grid grid-cols-4 lg:grid-cols-8 gap-2.5">
                  {/* 1st Tile: View All */}
                  <Link
                    href={`/category/${root.slug}`}
                    className="group relative flex aspect-[0.82] flex-col items-center justify-center overflow-hidden rounded-xl text-white shadow-sm hover:shadow-md transition"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <LayoutGrid className="h-8 w-8 text-white/95 transition-transform duration-300 group-hover:scale-110" />
                    <span className="mt-2 px-2 text-center text-[11px] lg:text-xs font-extrabold tracking-wide">
                      {pick("View All", "সব দেখুন")}
                    </span>
                  </Link>

                  {/* Subcategory Full-Image Tiles */}
                  {children.map((sub) => {
                    const subTitle =
                      lang === "bn" && sub.nameBn ? sub.nameBn : sub.nameEn;
                    return (
                      <Link
                        key={sub.slug}
                        href={`/category/${sub.slug}`}
                        className="group relative aspect-[0.82] overflow-hidden rounded-xl shadow-sm hover:shadow-md transition"
                        style={{ backgroundColor: theme.darkTile }}
                      >
                        <LazyWebPImage
                          src={sub.imageUrl}
                          fallbackKey={`cat_${sub.slug}`}
                          alt={subTitle}
                          fill
                          sizes="(max-width: 768px) 25vw, 13vw"
                          fallbackEmoji={sub.emoji ?? "✨"}
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                        <span className="absolute bottom-2 left-1.5 right-1.5 text-center text-[10.5px] lg:text-xs font-bold text-white leading-tight line-clamp-2 drop-shadow">
                          {subTitle}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </SafeBoundary>
  );
});