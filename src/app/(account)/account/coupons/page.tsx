"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Copy, Check, TicketPercent } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";

interface CouponRow {
  code: string;
  type: string;
  value: number;
  min_order: number;
  expires_at: string | null;
}

export default function CouponsPage() {
  const { pick } = useTranslation();
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [tab, setTab] = useState<"max" | "shipping" | "discount">("max");

  const shown = coupons.filter((c) =>
    tab === "shipping"
      ? c.type === "free_shipping"
      : tab === "discount"
        ? c.type !== "free_shipping"
        : true
  );

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("get_public_coupons").then(({ data }) => {
      if (Array.isArray(data)) setCoupons(data as CouponRow[]);
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#EAEDED] py-5 px-3 lg:px-8">
      <div className="mx-auto w-full max-w-[1360px] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-[#00453E] via-[#195851] to-[#0F766E] px-5 py-5 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <Link href="/account" aria-label="Back" className="lg:hidden rounded-full bg-white/15 p-1.5">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="hidden lg:flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
              <TicketPercent className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg lg:text-2xl font-black tracking-tight">
                {pick("Ekanno Vouchers & Coupons", "একান্ন ভাউচার ও কুপন")}
              </h1>
              <p className="text-xs lg:text-sm text-emerald-100">
                {pick("Collect verified vouchers and apply at checkout", "যাচাইকৃত কুপন সংগ্রহ করে চেকআউটে ব্যবহার করুন")}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {([
              ["max", pick("All Vouchers", "সব ভাউচার")],
              ["discount", pick("Discount Coupons", "ডিসকাউন্ট কুপন")],
              ["shipping", pick("Free Shipping", "ফ্রি ডেলিভারি")],
            ] as const).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  tab === k
                    ? "bg-amber-400 text-slate-950"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center border border-gray-200 space-y-3">
            <TicketPercent className="mx-auto h-10 w-10 text-gray-300" />
            <p className="text-sm font-semibold text-gray-600">
              {pick("No active coupons right now.", "এই মুহূর্তে কোনো সক্রিয় কুপন নেই।")}
            </p>
            <Link
              href="/deals"
              className="inline-block rounded-full bg-[#00453E] px-6 py-2 text-xs font-bold text-white hover:bg-[#065F54]"
            >
              {pick("Browse Today's Deals", "আজকের ডিলস দেখুন")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map((c) => (
              <div
                key={c.code}
                className="flex overflow-hidden rounded-xl bg-white border border-gray-200 shadow-sm hover:border-[#007185] transition"
              >
                <div className="flex w-[36%] shrink-0 flex-col items-center justify-center bg-rose-50 px-3 py-5 text-center border-r border-dashed border-rose-200">
                  <div className="text-lg font-black text-[#CC0C39]">
                    {c.type === "percent"
                      ? `${c.value}% OFF`
                      : c.type === "free_shipping"
                        ? pick("Free Delivery", "ফ্রি ডেলিভারি")
                        : `৳${c.value} OFF`}
                  </div>
                  <div className="mt-1 text-[11px] text-gray-500">
                    {pick("Min. Spend", "ন্যূনতম")}<br />৳{c.min_order}
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="text-sm font-extrabold text-gray-900">
                      {c.type === "free_shipping"
                        ? pick("Free Delivery Voucher", "ফ্রি ডেলিভারি ভাউচার")
                        : c.type === "percent"
                          ? `Flat ${c.value}% Off`
                          : `Flat ৳${c.value} Off`}
                    </div>
                    <div className="mt-1 text-xs font-mono font-bold text-gray-600">
                      {pick("Code:", "কোড:")} {c.code}
                    </div>
                    {c.expires_at && (
                      <div className="mt-0.5 text-[10.5px] text-gray-400">
                        {pick("Valid till", "মেয়াদ")} {new Date(c.expires_at).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(c.code);
                      setCopied(c.code);
                      setTimeout(() => setCopied(null), 1500);
                    }}
                    className="mt-3 inline-flex w-fit items-center gap-1.5 self-end rounded-full bg-[#CC0C39] hover:bg-[#A5092E] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer transition"
                  >
                    {copied === c.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === c.code ? pick("Copied", "কপি হয়েছে") : pick("Collect", "সংগ্রহ করুন")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}