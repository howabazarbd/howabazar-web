"use client";

import Link from "next/link";
import { Trash2, Minus, Plus, Package, ArrowLeft, ShieldCheck } from "lucide-react";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";
import {
  resolveTierUnitPrice,
  useWholesaleCartStore,
} from "@/state/useWholesaleCartStore";

export default function WholesaleCartPage() {
  const { pick } = useTranslation();
  const items = useWholesaleCartStore((s) => s.items);
  const updateQty = useWholesaleCartStore((s) => s.updateQty);
  const removeItem = useWholesaleCartStore((s) => s.removeItem);

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce(
    (s, i) => s + resolveTierUnitPrice(i.baseWholesalePrice, i.tiers, i.quantity) * i.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-[#F0FDF4]/60 px-3 lg:px-8 py-5">
      <div className="mx-auto max-w-[1160px] space-y-4">
        <div className="flex items-center justify-between rounded-2xl bg-[#064E3B] text-white px-4 py-3.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <Link href="/wholesale" className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-base lg:text-lg font-extrabold flex items-center gap-1.5">
                <Package className="h-5 w-5 text-amber-300" />
                {pick(`Wholesale Bulk Cart (${totalUnits} units)`, `পাইকারি কার্ট (${totalUnits}টি)`)}
              </h1>
              <p className="text-[11px] text-emerald-200">
                {pick("Separate from retail HowaMall cart", "রিটেইল হাওয়ামল কার্ট থেকে সম্পূর্ণ আলাদা")}
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-emerald-200">
            <ShieldCheck className="h-4 w-4" /> {pick("Verified Wholesale", "ভেরিফাইড পাইকারি")}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center border border-emerald-100 shadow-sm space-y-3">
            <div className="text-5xl">🏭</div>
            <h2 className="text-lg font-extrabold text-gray-900">
              {pick("Your Wholesale Cart is empty", "আপনার পাইকারি কার্ট খালি")}
            </h2>
            <p className="text-xs text-gray-500">
              {pick("Browse admin-approved bulk deals to order wholesale.", "পাইকারি অর্ডার করতে অনুমোদিত পাইকারি পণ্য দেখুন।")}
            </p>
            <Link
              href="/wholesale"
              className="inline-block rounded-full bg-emerald-600 hover:bg-emerald-700 px-6 py-2.5 text-xs font-extrabold text-white"
            >
              {pick("Explore HowaWholesale", "পাইকারি বাজারে যান")}
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-8 space-y-3">
              {items.map((item) => {
                const unitPrice = resolveTierUnitPrice(
                  item.baseWholesalePrice,
                  item.tiers,
                  item.quantity
                );
                return (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-2xl bg-white p-4 border border-emerald-100 shadow-sm"
                  >
                    <div className="relative h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-gray-50 border">
                      <LazyWebPImage src={item.imageUrl} alt={item.title} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold text-emerald-700">{item.storeName}</div>
                          <h3 className="text-sm font-extrabold text-gray-900 line-clamp-2">{item.title}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-gray-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        MOQ: <strong>{item.minQty} {item.unitLabel}</strong> · Rate:{" "}
                        <strong className="text-emerald-700">{formatTaka(unitPrice)}/{item.unitLabel}</strong>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50/40">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity - 1)}
                            disabled={item.quantity <= item.minQty}
                            className="p-1.5 disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <input
                            type="number"
                            min={item.minQty}
                            max={item.maxQty}
                            value={item.quantity}
                            onChange={(e) => updateQty(item.id, Number(e.target.value) || item.minQty)}
                            className="w-14 bg-transparent text-center text-xs font-extrabold outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity + 1)}
                            className="p-1.5 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="text-base font-black text-emerald-800">
                          {formatTaka(unitPrice * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-white p-5 border border-emerald-200 shadow-sm space-y-3 sticky top-20">
              <h2 className="text-base font-extrabold text-gray-900">
                {pick("Wholesale Summary", "পাইকারি অর্ডার সামারি")}
              </h2>
              <div className="flex justify-between text-xs text-gray-600">
                <span>{pick("Total Units:", "মোট সংখ্যা:")}</span>
                <strong>{totalUnits}</strong>
              </div>
              <div className="flex justify-between text-base font-black text-emerald-800 border-t pt-2.5">
                <span>{pick("Subtotal:", "মোট:")}</span>
                <span>{formatTaka(subtotal)}</span>
              </div>
              <Link
                href="/wholesale/checkout"
                className="block w-full rounded-full bg-emerald-600 hover:bg-emerald-700 py-3 text-center text-xs font-extrabold text-white shadow"
              >
                {pick("Proceed to Wholesale Checkout", "পাইকারি চেকআউট করুন")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}