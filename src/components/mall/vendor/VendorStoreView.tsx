"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  MapPin,
  Phone,
  MessageSquare,
  Plus,
  Check,
  Star,
  Search,
  ShieldCheck,
  Store,
  QrCode,
  Download,
  Copy,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import type { Vendor } from "@/core/domain/mall/Vendor";
import type { MallProduct } from "@/core/domain/mall/Product";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { MegaProductGrid } from "@/components/mall/home/MegaProductGrid";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { useCartStore } from "@/state/useCartStore";
import { useTranslation } from "@/core/i18n/useTranslation";

export function VendorStoreView({ vendor, products }: { vendor: Vendor; products: MallProduct[] }) {
  const { pick, t } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);

  const [tab, setTab] = useState<"products" | "reviews" | "about">("products");
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(vendor.followerCount);
  const [phone, setPhone] = useState<string | null>(null);
  const [reviews, setReviews] = useState<
    { id: string; user_name: string; rating: number; comment: string; product_title: string }[]
  >([]);

  // Desktop Amazon Store Filters & Search
  const [storeQuery, setStoreQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_low" | "price_high" | "discount">("featured");
  const [priceRange, setPriceRange] = useState<"all" | "under_1000" | "1000_2500" | "above_2500">("all");
  const [dealOnly, setDealOnly] = useState<"all" | "combo" | "discount">("all");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedQrLink, setCopiedQrLink] = useState(false);

  useEffect(() => {
    const storeUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/shop/${vendor.id}`
        : `https://howabazar-web.vercel.app/shop/${vendor.id}`;
    QRCode.toDataURL(storeUrl, {
      width: 280,
      margin: 2,
      color: { dark: "#111827", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [vendor.id]);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("vendor_contact_phone", { p_vendor_id: vendor.id }).then(({ data }) => {
      if (typeof data === "string" && data) setPhone(data);
    });
    sb.rpc("vendor_reviews", { p_vendor_id: vendor.id, p_limit: 20, p_offset: 0 }).then(({ data }) => {
      if (Array.isArray(data)) setReviews(data);
    });
    sb.from("mall_vendor_follows").select("vendor_id").eq("vendor_id", vendor.id).limit(1).then(({ data }) => {
      if (Array.isArray(data) && data.length > 0) setFollowing(true);
    });
  }, [vendor.id]);

  const toggleFollow = async () => {
    const next = !following;
    setFollowing(next);
    setFollowers((f) => Math.max(0, f + (next ? 1 : -1)));
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.rpc("set_vendor_following", { p_vendor_id: vendor.id, p_follow: next });
  };

  const filteredProducts = useMemo(() => {
    const q = storeQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q)) return false;
      if (dealOnly === "combo" && !p.isCombo) return false;
      if (dealOnly === "discount" && !(p.discountPercent && p.discountPercent > 0)) return false;
      if (priceRange === "under_1000" && p.price >= 1000) return false;
      if (priceRange === "1000_2500" && (p.price < 1000 || p.price > 2500)) return false;
      if (priceRange === "above_2500" && p.price < 2500) return false;
      return true;
    });
    const sorted = [...list];
    if (sortBy === "price_low") return sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price_high") return sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "discount") return sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    return sorted;
  }, [products, storeQuery, dealOnly, priceRange, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, p: MallProduct) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: p.id,
      variantId: null,
      title: p.title,
      imageUrl: p.imageUrl,
      variantLabel: null,
      unitPrice: p.price,
      quantity: 1,
      maxQuantity: 10,
      vendorId: p.vendorId ?? vendor.id,
    });
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1300);
  };

  const locationText = [vendor.upazila, vendor.district].filter(Boolean).join(", ") || "Bangladesh";
  const sellerCode = `HB-VND-${vendor.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

  return (
    <>
      {/* ───── DESKTOP VIEW: FULL AMAZON BRAND STOREFRONT ───── */}
      <div className="hidden lg:block min-h-screen bg-[#EAEDED] w-full pb-8">
        {/* Top Breadcrumb + Official Store Strip */}
        <div className="border-b border-gray-200 bg-white w-full">
          <div className="flex w-full items-center justify-between px-6 py-2 text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
              <Link href="/" className="text-[#007185] hover:underline">{pick("Home", "হোম")}</Link>
              <span>›</span>
              <Link href="/shop" className="text-[#007185] hover:underline">{pick("Stores", "দোকানসমূহ")}</Link>
              <span>›</span>
              <span className="font-semibold text-gray-900">{vendor.storeName}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" /> {pick("Verified HowaMall Merchant", "ভেরিফাইড হাওয়ামল স্টোর")}
              </span>
              <span className="text-[11px] text-gray-500">ID: {sellerCode}</span>
            </div>
          </div>
        </div>

        {/* Amazon Brand Store Hero Banner + Store Header + Sub-Nav */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="w-full px-6 pt-3">
            {/* Crisp Wide Store Banner */}
            <div className="relative h-[185px] w-full overflow-hidden rounded-t-md bg-[#232F3E]">
              <LazyWebPImage
                src={vendor.bannerUrl}
                alt={vendor.storeName}
                fill
                priority
                sizes="100vw"
                fallbackEmoji="🏪"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-[106px] text-white drop-shadow">
                <div className="inline-flex items-center gap-1.5 rounded bg-[#232F3E]/90 px-2 py-0.5 text-[10.5px] font-bold text-[#FF9900]">
                  OFFICIAL BRAND STORE
                </div>
              </div>
            </div>

            {/* Store Identity Bar + Compact Amazon Action Buttons */}
            <div className="flex items-center justify-between gap-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative -mt-10 h-[84px] w-[84px] shrink-0 overflow-hidden rounded-full border-4 border-white bg-white shadow-md z-10">
                  <LazyWebPImage
                    src={vendor.logoUrl}
                    alt={vendor.storeName}
                    fill
                    sizes="90px"
                    fallbackEmoji={vendor.storeName.slice(0, 1)}
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h1 className="truncate text-[22px] font-extrabold text-gray-900">{vendor.storeName}</h1>
                    <BadgeCheck className="h-5 w-5 shrink-0 text-[#007185]" />
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-gray-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#C45500]" /> {locationText}
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-gray-800">
                      <Star className="h-3.5 w-3.5 fill-[#DE7921] text-[#DE7921]" />
                      {vendor.rating > 0 ? vendor.rating.toFixed(1) : "5.0"}
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="font-semibold text-gray-800">{followers} {pick("Followers", "ফলোয়ার")}</span>
                    <span className="text-gray-300">|</span>
                    <span className="text-[#007185] font-medium">{products.length} {pick("Products", "টি পণ্য")}</span>
                  </div>
                </div>
              </div>

              {/* Compact Right-Aligned Amazon Action Pills */}
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={toggleFollow}
                  className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold shadow-sm transition cursor-pointer ${
                    following
                      ? "border border-gray-300 bg-white text-gray-900 hover:bg-gray-50"
                      : "border border-[#FCD200] bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900"
                  }`}
                >
                  {following ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Plus className="h-3.5 w-3.5" />}
                  {following ? pick("Following", "ফলোয়িং") : pick("Follow Store", "+ ফলো করুন")}
                </button>

                <Link
                  href={`/account/messages?vendor=${vendor.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-800 shadow-sm transition"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#007185]" />
                  {pick("Chat with Seller", "চ্যাট")}
                </Link>

                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-800 shadow-sm transition"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C45500]" />
                    {phone}
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-800 shadow-sm transition cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#007185]" />
                  {pick("Store QR", "স্টোর QR")}
                </button>
              </div>
            </div>

            {/* Amazon Store Navigation Tabs + In-Store Search Bar */}
            <div className="flex items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-6">
                {[
                  { key: "products" as const, label: pick(`All Products (${products.length})`, `সব পণ্য (${products.length})`) },
                  { key: "reviews" as const, label: pick(`Customer Reviews (${reviews.length})`, `রিভিউ (${reviews.length})`) },
                  { key: "about" as const, label: pick("About Store", "দোকান সম্পর্কে") },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`py-2 text-[13px] font-bold border-b-2 transition cursor-pointer ${
                      tab === item.key
                        ? "border-[#C7511F] text-[#C7511F]"
                        : "border-transparent text-gray-700 hover:text-[#007185]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {tab === "products" && (
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                    <input
                      value={storeQuery}
                      onChange={(e) => setStoreQuery(e.target.value)}
                      placeholder={pick(`Search in ${vendor.storeName}...`, `${vendor.storeName}-এ খুঁজুন...`)}
                      className="w-60 rounded-md border border-gray-300 bg-[#F7F8F8] pl-8 pr-3 py-1.5 text-xs text-gray-900 outline-none focus:border-[#007185] focus:bg-white"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="rounded-md border border-gray-300 bg-[#F0F2F2] px-2.5 py-1.5 text-xs font-semibold text-gray-900 outline-none cursor-pointer"
                  >
                    <option value="featured">{pick("Sort: Featured", "সাজান: জনপ্রিয়")}</option>
                    <option value="price_low">{pick("Price: Low to High", "কম দাম থেকে")}</option>
                    <option value="price_high">{pick("Price: High to Low", "বেশি দাম থেকে")}</option>
                    <option value="discount">{pick("Biggest Discount", "সর্বোচ্চ ছাড়")}</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Store Main Body */}
        <div className="w-full px-6 pt-5">
          {tab === "products" && (
            <div className="flex gap-5 items-start">
              {/* Left Amazon Store Sidebar */}
              <aside className="w-[230px] shrink-0 space-y-4 sticky top-20">
                <div className="rounded-md border border-gray-200 bg-white p-4 space-y-3 text-xs">
                  <div className="flex items-center gap-2 font-bold text-gray-900 text-sm border-b pb-2">
                    <Store className="h-4 w-4 text-[#007185]" />
                    <span>{pick("Store Filters", "স্টোর ফিল্টার")}</span>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 mb-1.5">{pick("Deals & Offers", "অফার ও ডিসকাউন্ট")}</h3>
                    <div className="space-y-1">
                      {[
                        { key: "all" as const, label: pick("All Items", "সব পণ্য") },
                        { key: "combo" as const, label: pick("Combo Deals", "কম্বো প্যাকেজ") },
                        { key: "discount" as const, label: pick("On Sale / Discounted", "ডিসকাউন্ট অফার") },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setDealOnly(opt.key)}
                          className={`block w-full text-left py-0.5 hover:text-[#C7511F] cursor-pointer ${
                            dealOnly === opt.key ? "font-bold text-[#C45500]" : "text-gray-700"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-3">
                    <h3 className="font-bold text-gray-900 mb-1.5">{pick("Price", "মূল্য সীমা")}</h3>
                    <div className="space-y-1">
                      {[
                        { key: "all" as const, label: pick("Any Price", "যেকোনো দাম") },
                        { key: "under_1000" as const, label: pick("Under ৳1,000", "৳১,০০০ এর নিচে") },
                        { key: "1000_2500" as const, label: pick("৳1,000 to ৳2,500", "৳১,০০০ – ৳২,৫০০") },
                        { key: "above_2500" as const, label: pick("৳2,500 & Above", "৳২,৫০০ ও বেশি") },
                      ].map((pr) => (
                        <button
                          key={pr.key}
                          type="button"
                          onClick={() => setPriceRange(pr.key)}
                          className={`block w-full text-left py-0.5 hover:text-[#C7511F] cursor-pointer ${
                            priceRange === pr.key ? "font-bold text-[#C45500]" : "text-gray-700"
                          }`}
                        >
                          {pr.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-3 text-[11px] text-gray-600 space-y-1">
                    <div className="font-bold text-gray-800">{pick("Buyer Protection", "ক্রেতা সুরক্ষা")}</div>
                    <div>✓ {pick("Express Delivery in Kushtia", "কুষ্টিয়ায় দ্রুত ডেলিভারি")}</div>
                    <div>✓ {pick("Cash on Delivery Nationwide", "সারা দেশে ক্যাশ অন ডেলিভারি")}</div>
                    <div>✓ {pick("7-Day Easy Return", "৭ দিনের সহজ রিটার্ন")}</div>
                  </div>
                </div>
              </aside>

              {/* Right 4-5 Column Amazon Product Grid */}
              <div className="flex-1 min-w-0">
                <div className="mb-3 flex items-center justify-between rounded-md bg-white border border-gray-200 px-4 py-2.5 text-xs text-gray-700">
                  <span>
                    {pick("Showing", "দেখানো হচ্ছে")} <strong>{filteredProducts.length}</strong>{" "}
                    {pick("results from", "টি পণ্য —")} <strong className="text-[#C45500]">{vendor.storeName}</strong>
                  </span>
                  {(storeQuery || priceRange !== "all" || dealOnly !== "all") && (
                    <button
                      type="button"
                      onClick={() => { setStoreQuery(""); setPriceRange("all"); setDealOnly("all"); }}
                      className="font-semibold text-[#007185] hover:underline cursor-pointer"
                    >
                      {pick("Clear filters", "ফিল্টার মুছুন")}
                    </button>
                  )}
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-md bg-white border border-gray-200 p-12 text-center text-sm text-gray-600">
                    {pick("No products found in this store matching your filter.", "এই দোকানে নির্বাচিত ফিল্টারে কোনো পণ্য পাওয়া যায়নি।")}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5">
                    {filteredProducts.map((p, idx) => {
                      const origPrice =
                        p.oldPrice ??
                        (p.discountPercent && p.discountPercent > 0
                          ? Math.round(p.price / (1 - p.discountPercent / 100))
                          : null);
                      const isAdded = addedId === p.id;

                      return (
                        <Link
                          key={p.id}
                          href={`/product/${p.id}`}
                          className="group flex flex-col rounded-md border border-gray-200 bg-white overflow-hidden hover:shadow-md transition"
                        >
                          <div className="relative aspect-[0.95] w-full bg-[#F7F8F8] overflow-hidden">
                            <LazyWebPImage
                              src={p.imageUrl}
                              alt={p.title}
                              fill
                              sizes="(max-width: 1440px) 22vw, 260px"
                              className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                            />
                            {p.isCombo ? (
                              <span className="absolute left-2 top-2 rounded-sm bg-purple-700 px-2 py-0.5 text-[10px] font-bold text-white">
                                COMBO
                              </span>
                            ) : idx === 0 ? (
                              <span className="absolute left-2 top-2 rounded-sm bg-[#232F3E] px-2 py-0.5 text-[10.5px] font-bold text-white">
                                {pick("Best Seller", "সেরা পণ্য")}
                              </span>
                            ) : null}
                            {p.discountPercent && p.discountPercent > 0 && (
                              <span className="absolute right-2 top-2 rounded bg-[#CC0C39] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                -{p.discountPercent}%
                              </span>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col p-3">
                            <h2 className="line-clamp-2 text-[14px] font-normal leading-snug text-gray-900 group-hover:text-[#C7511F] min-h-[40px]">
                              {p.title}
                            </h2>

                            <div className="mt-1.5 flex items-center gap-1 text-xs">
                              <span className="font-semibold text-gray-900">{(p.rating ?? 4.8).toFixed(1)}</span>
                              <div className="flex text-[#DE7921]">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star key={s} className="h-3.5 w-3.5 fill-[#DE7921]" />
                                ))}
                              </div>
                              <span className="text-[#007185]">({formatCompactCount(p.soldCount ?? 120)})</span>
                            </div>

                            <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                              <span className="text-[20px] font-bold text-gray-900 leading-none">
                                {formatTaka(p.price)}
                              </span>
                              {origPrice && origPrice > p.price && (
                                <span className="text-xs text-gray-500">
                                  List: <span className="line-through">{formatTaka(origPrice)}</span>
                                </span>
                              )}
                            </div>

                            <div className="mt-1.5 text-[11px] text-gray-600">
                              {pick("Express Delivery in Kushtia & COD nationwide", "কুষ্টিয়ায় দ্রুত ডেলিভারি ও সারা দেশে COD")}
                            </div>

                            <div className="mt-auto pt-3">
                              <button
                                type="button"
                                onClick={(e) => handleQuickAdd(e, p)}
                                className={`w-full inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-xs font-semibold transition cursor-pointer ${
                                  isAdded
                                    ? "bg-emerald-600 text-white"
                                    : "bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900 border border-[#FCD200]"
                                }`}
                              >
                                {isAdded ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    <span>{t("added")}</span>
                                  </>
                                ) : (
                                  <span>{t("addToCart")}</span>
                                )}
                              </button>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "reviews" && (
            <div className="rounded-md bg-white border border-gray-200 p-6 grid grid-cols-12 gap-8">
              <div className="col-span-4 space-y-2">
                <h2 className="text-lg font-bold text-gray-900">{pick("Store Customer Reviews", "দোকানের রিভিউ")}</h2>
                <div className="flex items-center gap-2">
                  <div className="flex text-[#DE7921]">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-5 w-5 fill-[#DE7921]" />
                    ))}
                  </div>
                  <span className="text-base font-bold text-gray-900">
                    {(vendor.rating > 0 ? vendor.rating : 5.0).toFixed(1)} out of 5
                  </span>
                </div>
                <p className="text-xs text-gray-600">{reviews.length} {pick("verified reviews", "ভেরিফাইড রিভিউ")}</p>
              </div>
              <div className="col-span-8 space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-sm text-gray-500">{pick("No reviews yet for this store.", "এই দোকানের কোনো রিভিউ এখনো নেই।")}</p>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="border-b border-gray-200 pb-3 last:border-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-gray-900">{r.user_name}</span>
                        <span className="text-[#DE7921]">{"★".repeat(r.rating)}</span>
                        <span className="text-[#C45500] font-semibold">{pick("Verified Purchase", "ভেরিফাইড ক্রেতা")}</span>
                      </div>
                      {r.comment && <p className="mt-1 text-sm text-gray-700">{r.comment}</p>}
                      <p className="mt-1 text-xs text-[#007185]">{r.product_title}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "about" && (
            <div className="rounded-md bg-white border border-gray-200 p-6 max-w-4xl space-y-4 text-sm text-gray-700">
              <h2 className="text-lg font-bold text-gray-900">About {vendor.storeName}</h2>
              <p className="leading-relaxed">{vendor.description || pick("Verified merchant operating on HowaMall & HowaBazar Bangladesh.", "হাওয়ামল ও হাওয়াবাজারের যাচাইকৃত বিক্রেতা।")}</p>
              <div className="grid grid-cols-3 gap-4 pt-2 border-t text-xs">
                <div><span className="text-gray-500 block">Location</span><strong>{locationText}</strong></div>
                <div><span className="text-gray-500 block">Seller ID</span><strong>{sellerCode}</strong></div>
                <div><span className="text-gray-500 block">Contact</span><strong>{phone ?? "Via In-App Chat"}</strong></div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ───── MOBILE VIEW (Unchanged Mobile Store Experience) ───── */}
      <div className="lg:hidden w-full px-2.5 py-3 space-y-3">
        <div className="overflow-hidden rounded-2xl bg-white border border-gray-200">
          <div className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white shadow bg-gray-100">
                <LazyWebPImage src={vendor.logoUrl} alt={vendor.storeName} fill fallbackEmoji={vendor.storeName.slice(0, 1)} className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h1 className="truncate text-lg font-extrabold text-gray-900">{vendor.storeName}</h1>
                    <BadgeCheck className="h-5 w-5 shrink-0 text-blue-500" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-gray-50 px-2.5 py-1 text-[11px] font-bold text-gray-800 shrink-0 cursor-pointer"
                  >
                    <QrCode className="h-3.5 w-3.5 text-brand-red" />
                    QR
                  </button>
                </div>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-brand-red" />
                  {locationText}
                </p>
                <p className="text-xs font-semibold text-gray-700 mt-0.5">{followers} Followers</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={toggleFollow}
                className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold ${
                  following ? "bg-gray-100 text-gray-900" : "bg-brand-red text-white"
                }`}
              >
                {following ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {following ? pick("Following", "ফলোয়িং") : pick("Follow", "ফলো")}
              </button>

              <Link
                href={`/account/messages?vendor=${vendor.id}`}
                className="flex items-center justify-center gap-1 rounded-lg border border-gray-300 py-2 text-xs font-bold text-gray-800"
              >
                <MessageSquare className="h-3.5 w-3.5" /> {pick("Chat", "চ্যাট")}
              </Link>

              {phone ? (
                <a
                  href={`tel:${phone}`}
                  className="flex items-center justify-center gap-1 rounded-lg border border-brand-red/40 py-2 text-xs font-bold text-brand-red"
                >
                  <Phone className="h-3.5 w-3.5" /> {pick("Call", "কল")}
                </a>
              ) : (
                <div className="flex items-center justify-center rounded-lg bg-gray-50 py-2 text-xs font-semibold text-gray-500">
                  ★ {vendor.rating > 0 ? vendor.rating.toFixed(1) : "New"}
                </div>
              )}
            </div>

            <div className="flex border-t pt-2">
              {(["products", "reviews", "about"] as const).map((tKey) => (
                <button
                  key={tKey}
                  type="button"
                  onClick={() => setTab(tKey)}
                  className={`flex-1 py-2 text-xs font-bold capitalize border-b-2 ${
                    tab === tKey ? "border-brand-red text-brand-red" : "border-transparent text-gray-500"
                  }`}
                >
                  {tKey === "reviews" ? `Reviews (${reviews.length})` : tKey}
                </button>
              ))}
            </div>
          </div>
        </div>

        {tab === "products" && <MegaProductGrid products={products} emptyText="No products in this store yet." />}

        {tab === "reviews" && (
          <div className="space-y-2">
            {reviews.length === 0 ? (
              <div className="rounded-xl bg-white p-8 text-center text-xs text-gray-500 border">No reviews yet</div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-white p-3.5 border">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{r.user_name}</span>
                    <span className="text-amber-500">{"★".repeat(r.rating)}</span>
                  </div>
                  {r.comment && <p className="mt-1 text-xs text-gray-700">{r.comment}</p>}
                  <p className="mt-1 text-[11px] text-gray-400">{r.product_title}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "about" && (
          <div className="rounded-xl bg-white p-4 border space-y-2 text-xs text-gray-700">
            <h2 className="text-sm font-extrabold text-gray-900">About {vendor.storeName}</h2>
            <p>{vendor.description || "Verified seller on HowaMall."}</p>
            {phone && <p className="font-semibold text-emerald-700">📞 {phone}</p>}
          </div>
        )}
      </div>

      {/* Real Store QR Code Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-2xl text-center space-y-3 relative"
          >
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute right-3 top-3 rounded-full bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200 cursor-pointer"
              aria-label="Close QR"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-sm font-extrabold text-gray-900 pr-6 truncate">
              {vendor.storeName}
            </div>
            <p className="text-[11px] text-gray-500">
              {pick("Scan to visit this official store", "অফিসিয়াল স্টোর ভিজিট করতে স্ক্যান করুন")} · {sellerCode}
            </p>

            {qrDataUrl ? (
              <div className="flex justify-center py-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt={`${vendor.storeName} QR Code`}
                  className="h-52 w-52 rounded-xl border border-gray-200 p-2 bg-white"
                />
              </div>
            ) : (
              <div className="h-52 flex items-center justify-center text-xs text-gray-400">
                Generating QR...
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const url =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/shop/${vendor.id}`
                      : `https://howabazar-web.vercel.app/shop/${vendor.id}`;
                  navigator.clipboard?.writeText(url).then(() => {
                    setCopiedQrLink(true);
                    setTimeout(() => setCopiedQrLink(false), 1800);
                  });
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 py-2 text-xs font-bold text-gray-800 hover:bg-gray-50 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedQrLink ? pick("Copied!", "কপি হয়েছে!") : pick("Copy Link", "লিংক কপি")}
              </button>

              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`${vendor.storeName.replace(/\s+/g, "_")}_QR.png`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-900 py-2 text-xs font-bold text-white hover:bg-zinc-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  {pick("Save QR", "সেভ QR")}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}