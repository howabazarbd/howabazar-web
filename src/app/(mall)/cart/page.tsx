"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Trash2, Minus, Plus, ShieldCheck, CheckCircle2, Truck } from "lucide-react";
import { useCartStore } from "@/state/useCartStore";
import { formatTaka } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { useTranslation } from "@/core/i18n/useTranslation";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

export default function CartPage() {
  const { pick } = useTranslation();
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const [freeThreshold, setFreeThreshold] = useState(0);
  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    Promise.all([
      sb.from("mall_settings").select("key, value").in("key", ["free_delivery_threshold", "free_delivery_enabled"]),
      sb.from("app_settings").select("key, value").in("key", ["free_delivery_threshold", "free_delivery_enabled"]),
    ]).then(([mRes, aRes]) => {
      const map: Record<string, string> = {};
      for (const r of (aRes.data ?? []) as Array<{ key: string; value: string }>) map[r.key] = r.value;
      for (const r of (mRes.data ?? []) as Array<{ key: string; value: string }>) map[r.key] = r.value;
      const enabled = map.free_delivery_enabled !== "false";
      const val = Math.max(0, Number(map.free_delivery_threshold ?? 0) || 0);
      setFreeThreshold(enabled ? val : 0);
    });
  }, []);

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const allFreeBySeller = items.length > 0 && items.every((i) => Boolean(i.freeDelivery));
  const remainingFree = freeThreshold > 0 ? Math.max(0, freeThreshold - subtotal) : 0;
  const unlockedFree = freeThreshold > 0 && subtotal >= freeThreshold;
  const freePct = freeThreshold > 0 ? Math.min(100, Math.round((subtotal / freeThreshold) * 100)) : 0;

  return (
    <SafeBoundary>
      {/* ───── DESKTOP VIEW (Exact Amazon Shopping Cart) ───── */}
      <div className="hidden lg:block bg-[#EAEDED] min-h-screen w-full px-5 py-5">
        {items.length === 0 ? (
          <div className="bg-white p-10 rounded-sm shadow-sm flex items-center gap-8">
            <div className="text-7xl select-none">🛒</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {pick("Your Ekanno Cart is empty.", "আপনার একান্ন কার্ট খালি।")}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {pick("Explore today's deals, combo packs, and thousands of local products.", "আজকের ডিল ও সেরা কম্বো প্যাক দেখতে শপিং শুরু করুন।")}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <Link
                  href="/deals"
                  className="rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] px-6 py-2 text-sm font-semibold text-gray-900 shadow-sm"
                >
                  {pick("Shop Today's Deals", "আজকের ডিল দেখুন")}
                </Link>
                <Link
                  href="/"
                  className="rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-6 py-2 text-sm font-medium text-gray-800"
                >
                  {pick("Back to Home", "হোম পেজে যান")}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-5 items-start">
            {/* Left Cart Items Container */}
            <div className="col-span-9 bg-white p-6 rounded-sm shadow-sm">
              <div className="flex items-end justify-between border-b border-gray-200 pb-3">
                <h1 className="text-[28px] font-normal text-gray-900 leading-none">
                  {pick("Shopping Cart", "শপিং কার্ট")}
                </h1>
                <span className="text-xs text-gray-600">{pick("Price", "দাম")}</span>
              </div>

              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-5 py-5">
                    <Link
                      href={`/product/${item.productId}`}
                      className="relative h-36 w-36 shrink-0 overflow-hidden rounded bg-[#F7F8F8] border border-gray-100"
                    >
                      <LazyWebPImage
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="150px"
                        className="object-contain p-1.5"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-6">
                        <Link
                          href={`/product/${item.productId}`}
                          className="text-[17px] font-medium text-gray-900 hover:text-[#C7511F] hover:underline leading-snug line-clamp-2"
                        >
                          {item.title}
                        </Link>
                        <span className="text-[19px] font-bold text-gray-900 shrink-0">
                          {formatTaka(item.unitPrice)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#007600]">{item.freeDelivery && <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-700"><Truck className="h-3 w-3" />{pick("Free Delivery", "\u09AB\u09CD\u09B0\u09BF \u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF")}</span>}
                        {pick("In Stock", "স্টকে আছে")}
                      </div>
                      <div className="mt-0.5 text-xs text-gray-600">
                        {pick("Eligible for Kushtia Express & Nationwide Cash on Delivery", "কুষ্টিয়া এক্সপ্রেস ও সারা দেশে ক্যাশ অন ডেলিভারি সুবিধা")}
                      </div>
                      {item.variantLabel && (
                        <div className="mt-1 text-xs text-gray-700">
                          <span className="font-bold">{pick("Option:", "ভ্যারিয়েন্ট:")}</span> {item.variantLabel}
                        </div>
                      )}

                      <div className="mt-auto pt-3 flex items-center gap-4 text-xs">
                        {/* Amazon Yellow-Bordered Pill Quantity Stepper */}
                        <div className="inline-flex items-center rounded-full border-2 border-[#FFD814] bg-white px-1 py-0.5 shadow-sm">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-gray-800 hover:bg-gray-100 rounded-full"
                          >
                            {item.quantity <= 1 ? <Trash2 className="h-3.5 w-3.5 text-[#CC0C39]" /> : <Minus className="h-3.5 w-3.5" />}
                          </button>
                          <span className="w-8 text-center font-bold text-gray-900">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-gray-800 hover:bg-gray-100 rounded-full"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="h-3.5 w-[1px] bg-gray-300" />

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-[#007185] hover:underline font-medium"
                        >
                          {pick("Delete", "মুছে ফেলুন")}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-3 text-right text-lg text-gray-900">
                {pick(`Subtotal (${count} items):`, `মোট (${count}টি পণ্য):`)}{" "}
                <span className="font-bold">{formatTaka(subtotal)}</span>
              </div>
            </div>

            {/* Right Amazon Checkout Box */}
            <div className="col-span-3 sticky top-20 bg-white p-5 rounded-sm shadow-sm space-y-3">
              {allFreeBySeller && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <Truck className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>{pick("FREE Delivery Applied by Seller (\u09F30)!", "\u09B8\u09C7\u09B2\u09BE\u09B0 \u0995\u09B0\u09CD\u09A4\u09C3\u0995 \u09AB\u09CD\u09B0\u09BF \u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF (\u09F3\u09E6)!")}</span>
                </div>
              )}
              {!allFreeBySeller && freeThreshold > 0 && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <Truck className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span>{unlockedFree ? pick("FREE Delivery unlocked!", "ফ্রি ডেলিভারি আনলক হয়েছে!") : pick(`Add ${formatTaka(remainingFree)} more for FREE Delivery`, `ফ্রি ডেলিভারির জন্য আরও ${formatTaka(remainingFree)} যোগ করুন`)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-emerald-200 overflow-hidden"><div className="h-full bg-emerald-600 transition-all" style={{ width: `${freePct}%` }} /></div>
                </div>
              )}
              <div className="flex items-start gap-2 text-xs text-[#067D62]">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {pick(
                    "Your order qualifies for Kushtia Express & Cash on Delivery across Bangladesh.",
                    "আপনার অর্ডারটি কুষ্টিয়া এক্সপ্রেস ও সারা দেশে ক্যাশ অন ডেলিভারির জন্য প্রযোজ্য।"
                  )}
                </span>
              </div>

              <div className="text-[18px] text-gray-900 leading-snug">
                {pick(`Subtotal (${count} items):`, `মোট (${count}টি পণ্য):`)}{" "}
                <span className="font-bold">{formatTaka(subtotal)}</span>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">
                {pick(
                  "Delivery charge is added at checkout by district: Dhaka ৳70–120, outside Dhaka ৳120–150. Grand total = subtotal + delivery charge, shown before you place the order.",
                  "ডেলিভারি চার্জ জেলা অনুযায়ী চেকআউটে যোগ হবে: ঢাকা ৳৭০–১২০, ঢাকার বাইরে ৳১২০–১৫০। সর্বমোট = মোট মূল্য + ডেলিভারি চার্জ — অর্ডারের আগেই দেখানো হবে।"
                )}
              </p>

              <Link
                href="/checkout"
                className="block w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 text-center text-[13px] font-semibold text-gray-900 shadow-sm transition"
              >
                {pick("Proceed to checkout", "চেকআউট করুন")}
              </Link>

              <div className="pt-2 border-t border-gray-200 flex items-center gap-2 text-[11px] text-gray-600">
                <ShieldCheck className="h-4 w-4 text-[#00453E] shrink-0" />
                <span>{pick("100% Authentic & Safe Checkout", "১০০% নিরাপদ ও আসল পণ্য")}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ───── MOBILE VIEW (Exact Unchanged Mobile Cart) ───── */}
      <div className="lg:hidden mx-auto max-w-[1100px] px-3 py-5">
        <div className="flex items-center justify-between rounded-t-xl bg-white px-4 py-3 border-b">
          <h1 className="text-lg font-extrabold text-gray-900">
            {pick(`Shopping Cart (${count})`, `শপিং কার্ট (${count})`)}
          </h1>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
            <ShieldCheck className="h-4 w-4" />
            {pick("100% Authentic", "১০০% আসল পণ্য")}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-b-xl bg-white p-12 text-center shadow-sm">
            <div className="text-5xl mb-3">🛒</div>
            <p className="text-sm text-gray-500">{pick("Your cart is empty", "আপনার কার্ট খালি")}</p>
            <Link href="/" className="mt-4 inline-block rounded-lg bg-brand-red px-6 py-2.5 text-sm font-bold text-white">
              {pick("Start Shopping", "শপিং শুরু করুন")}
            </Link>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3 rounded-xl bg-white p-3 border border-gray-200">
                <Link href={`/product/${item.productId}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  <LazyWebPImage src={item.imageUrl} alt={item.title} fill className="object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/product/${item.productId}`} className="text-sm font-semibold text-gray-900 line-clamp-2">
                      {item.title}
                    </Link>
                    <button type="button" onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-brand-red p-1">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {item.variantLabel && (
                    <span className="mt-1 w-fit rounded bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600">{item.variantLabel}</span>
                  )}
                  <div className="mt-auto pt-2 flex items-center justify-between">
                    <span className="text-base font-extrabold text-brand-red">{formatTaka(item.unitPrice)}</span>
                    <div className="flex items-center rounded border border-gray-200 bg-gray-50">
                      <button type="button" onClick={() => updateQty(item.id, item.quantity - 1)} className="p-1.5"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)} className="p-1.5"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-xl bg-white p-4 border border-gray-200 shadow-sm">
              <div className="flex justify-between text-sm text-gray-600">
                <span>{pick("Subtotal", "মোট মূল্য")}</span>
                <span className="font-bold text-gray-900">{formatTaka(subtotal)}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm text-gray-600">
                <span>{pick("Delivery charge", "ডেলিভারি চার্জ")}</span>
                <span className="text-right text-xs font-semibold text-gray-500">
                  {pick("At checkout: Dhaka ৳70–120, outside Dhaka ৳120–150", "চেকআউটে: ঢাকা ৳৭০–১২০, ঢাকার বাইরে ৳১২০–১৫০")}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-gray-500">
                {pick(
                  "Grand total (subtotal + delivery charge) is shown at checkout before you place the order.",
                  "সর্বমোট (মোট মূল্য + ডেলিভারি চার্জ) অর্ডারের আগে চেকআউটে দেখানো হবে।"
                )}
              </p>
              <Link
                href="/checkout"
                className="mt-4 block w-full rounded-lg bg-brand-red py-3 text-center text-sm font-extrabold text-white"
              >
                {pick(`Check Out (${count})`, `চেকআউট (${count})`)}
              </Link>
            </div>
          </div>
        )}
      </div>
    </SafeBoundary>
  );
}