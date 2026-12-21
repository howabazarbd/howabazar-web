import Link from "next/link";
import { Star, Trophy } from "lucide-react";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { BiText } from "@/components/common/BiText";

export const revalidate = 60;

export default async function TopRankingsPage() {
  const live = await repositories.product
    .listProducts({ sort: "popular", limit: 60 })
    .catch(() => []);
  const items = [...live].sort(
    (a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0)
  );

  return (
    <SafeBoundary>
      <div className="min-h-screen bg-[#EAEDED] lg:bg-white pb-12">
        <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#881337] text-white px-4 lg:px-8 py-6">
          <div className="mx-auto max-w-[1360px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-gray-900">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-black"><BiText en="Top Rankings & Best Sellers" bn="টপ র‍্যাংকিং ও সেরা বিক্রি" /></h1>
                <p className="text-xs text-white/80"><BiText en="Products ranked by sales across Ekanno" bn="বিক্রির ভিত্তিতে একান্নর সেরা পণ্যসমূহ" /></p>
              </div>
            </div>
            <Link href="/deals" className="rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-gray-900">
              <BiText en="All Deals ›" bn="সব ডিল ›" />
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-[1360px] px-3 lg:px-8 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {items.map((p, idx) => {
              const rank = idx + 1;
              const badgeColor =
                rank === 1
                  ? "bg-amber-400 text-gray-950"
                  : rank === 2
                  ? "bg-gray-200 text-gray-900"
                  : rank === 3
                  ? "bg-amber-700 text-white"
                  : "bg-zinc-900/85 text-white";

              return (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="group flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition"
                >
                  <div className="relative aspect-square w-full bg-gray-50">
                    <LazyWebPImage
                      src={p.imageUrl}
                      alt={p.title}
                      fill
                      sizes="240px"
                      className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-black shadow ${badgeColor}`}>
                      #{rank}
                    </span>
                    {p.discountPercent && p.discountPercent > 0 && (
                      <span className="absolute right-2 top-2 rounded bg-[#CC0C39] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        -{p.discountPercent}%
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 flex-1 flex flex-col justify-between">
                    <h2 className="line-clamp-2 text-xs lg:text-[13px] font-semibold text-gray-900 group-hover:text-[#007185]">
                      {p.title}
                    </h2>
                    <div className="mt-2">
                      <div className="flex items-center gap-1 text-[11px] text-gray-600">
                        {(p.reviewCount ?? 0) > 0 && p.rating != null && p.rating > 0 ? (
                          <>
                            <Star className="h-3.5 w-3.5 fill-[#DE7921] text-[#DE7921]" />
                            <span className="font-bold text-gray-900">{p.rating.toFixed(1)}</span>
                            <span>({formatCompactCount(p.reviewCount ?? 0)})</span>
                          </>
                        ) : (
                          <span className="text-gray-400"><BiText en="No reviews yet" bn="এখনো রিভিউ নেই" /></span>
                        )}
                        {(p.soldCount ?? 0) > 0 && (
                          <span>• {formatCompactCount(p.soldCount ?? 0)} <BiText en="sold" bn="বিক্রি" /></span>
                        )}
                      </div>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="text-sm lg:text-base font-extrabold text-brand-red">
                          {formatTaka(p.price)}
                        </span>
                        {p.oldPrice && (
                          <span className="text-[11px] text-gray-400 line-through">
                            {formatTaka(p.oldPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </SafeBoundary>
  );
}