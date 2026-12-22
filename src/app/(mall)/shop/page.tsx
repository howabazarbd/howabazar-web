import Link from "next/link";
import { MapPin, BadgeCheck, Store } from "lucide-react";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { MobileMallHeader } from "@/components/layout/MobileMallHeader";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { BiText } from "@/components/common/BiText";
import { AppMallSections } from "@/components/mall/home/AppMallSections";

export const revalidate = 60;

const SHOP_FILTERS = [
  { key: "popular", label: "Popular", bn: "জনপ্রিয়" },
  { key: "top_rated", label: "Top Rated", bn: "সেরা রেটিং" },
  { key: "featured", label: "Verified", bn: "ভেরিফাইড" },
  { key: "nearby", label: "Nearby", bn: "কাছাকাছি" },
  { key: "all", label: "All Shops", bn: "সব দোকান" },
];

const SHOP_CATS = ["all", "woman", "man", "electronics", "mobile", "beauty", "jewellery", "bags", "home", "kids"];

export default async function ShopsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; cat?: string }>;
}) {
  const sp = await searchParams;
  const filter = sp.filter ?? "popular";
  const cat = sp.cat ?? "all";

  const shops = await repositories.vendor
    .getShops({ filter, category: cat === "all" ? undefined : cat, limit: 40 })
    .catch(() => []);

  return (
    <SafeBoundary>
      <div className="min-h-screen bg-[#EAEDED] w-full">
        <MobileMallHeader overlay={false} />

        <div className="lg:hidden"><AppMallSections only="shops" shops={shops} /></div>
        <div className="w-full px-3 lg:px-6 py-4 space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar rounded-md bg-white px-3 py-2.5 border border-gray-200">
            {SHOP_CATS.map((c) => (
              <Link
                key={c}
                href={`/shop?filter=${filter}&cat=${c}`}
                className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-bold capitalize transition ${
                  cat === c ? "bg-[#00453E] text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {c}
              </Link>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {SHOP_FILTERS.map((f) => (
              <Link
                key={f.key}
                href={`/shop?filter=${f.key}&cat=${cat}`}
                className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-semibold ${
                  filter === f.key
                    ? "border-[#007185] bg-sky-50 text-[#007185]"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <BiText en={f.label} bn={f.bn} />
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-md bg-white p-4 border border-gray-200">
            <div>
              <h1 className="text-lg lg:text-2xl font-bold text-gray-900"><BiText en="Official Ekanno Stores" bn="অফিসিয়াল একান্ন স্টোর" /></h1>
              <p className="text-xs text-gray-600"><BiText en="Verified local & nationwide merchants across Bangladesh" bn="সারা বাংলাদেশের যাচাইকৃত বিক্রেতা ও দোকানসমূহ" /></p>
            </div>
            <Link href="/seller" className="rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] px-5 py-2 text-xs font-bold text-gray-900 shadow-sm">
              <BiText en="Sell on Ekanno" bn="একান্নতে বিক্রি করুন" />
            </Link>
          </div>

          {shops.length === 0 ? (
            <div className="rounded-md bg-white p-12 text-center border border-gray-200">
              <Store className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-2 text-sm text-gray-500"><BiText en="No stores found in this filter." bn="এই ফিল্টারে কোনো দোকান পাওয়া যায়নি।" /></p>
            </div>
          ) : (
            <>
              <div className="lg:hidden rounded-xl bg-white p-3 grid grid-cols-5 gap-2">
                {shops.map((v) => (
                  <Link key={v.id} href={`/shop/${v.id}`} className="flex flex-col items-center text-center">
                    <div className="relative h-14 w-14 overflow-hidden rounded-full border border-gray-200 bg-gray-50">
                      <LazyWebPImage src={v.logoUrl} alt={v.storeName} fill fallbackEmoji={v.storeName.slice(0, 1)} className="object-cover" />
                    </div>
                    <span className="mt-1 line-clamp-2 text-[10px] font-semibold text-gray-800 leading-tight">{v.storeName}</span>
                  </Link>
                ))}
              </div>

              <div className="hidden lg:grid grid-cols-4 xl:grid-cols-5 gap-3.5">
                {shops.map((v) => (
                  <Link key={v.id} href={`/shop/${v.id}`} className="flex items-center gap-3 rounded-md bg-white p-4 border border-gray-200 hover:shadow-md hover:border-[#007185] transition">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-gray-100 border">
                      <LazyWebPImage src={v.logoUrl} alt={v.storeName} fill fallbackEmoji={v.storeName.slice(0, 1)} className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <h2 className="truncate text-sm font-bold text-gray-900">{v.storeName}</h2>
                        <BadgeCheck className="h-4 w-4 shrink-0 text-[#007185]" />
                      </div>
                      {(v.upazila || v.district) && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500 truncate">
                          <MapPin className="h-3 w-3 text-[#C45500]" /> {[v.upazila, v.district].filter(Boolean).join(", ")}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-semibold text-[#DE7921]">{v.reviewCount > 0 && v.rating > 0 ? `★ ${v.rating.toFixed(1)}` : <span className="text-gray-400 font-normal">No reviews yet</span>} <span className="text-gray-600 font-normal">• {v.productCount} Products</span></p>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </SafeBoundary>
  );
}