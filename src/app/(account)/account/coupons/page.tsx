"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

interface CouponRow { code: string; type: string; value: number; min_order: number; expires_at: string | null }

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [tab, setTab] = useState("max");
  const shown = coupons.filter((c) => tab === "shipping" ? c.type === "free_shipping" : tab === "payment" ? c.type !== "free_shipping" : true);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("get_public_coupons").then(({ data }) => {
      if (Array.isArray(data)) setCoupons(data as CouponRow[]);
    });
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-4 space-y-3">
      <div className="ek-tile relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1A237E] via-[#6A1B9A] to-[#E91E63] px-4 py-5 text-white">
        <Link href="/account" aria-label="Back" className="absolute left-3 top-3 rounded-full bg-white/15 p-1"><ArrowLeft className="h-4 w-4" /></Link>
        <div className="flex items-start justify-between gap-3 pl-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><span className="text-xl font-black tracking-tight text-amber-300">EKANNO</span><span className="rounded-md bg-orange-500 px-2 py-1 text-[10px] font-black">GRAND SALE</span></div>
            <h1 className="mt-2 whitespace-nowrap text-[15px] font-black sm:text-lg">UP TO 70% OFF • NATIONWIDE</h1>
            <p className="mt-1 text-[11px] text-white/85">Kushtia to All 64 Districts Express</p>
          </div>
          <div className="shrink-0 rounded-2xl border-2 border-amber-300 bg-pink-500/70 px-3 py-2 text-center"><div className="text-[9px] font-black text-amber-300">MEGA</div><div className="text-2xl font-black leading-none">70%</div><div className="text-[9px] font-bold">OFF</div></div>
        </div>
        <div className="mt-3 flex justify-center gap-1.5"><span className="h-1.5 w-5 rounded-full bg-amber-300" /><span className="h-1.5 w-1.5 rounded-full bg-white/50" /><span className="h-1.5 w-1.5 rounded-full bg-white/50" /></div>
      </div>
      <div className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-center text-[13px] font-extrabold text-white">✦ Collect Vouchers For More Discounts ✦</div>
      <div className="grid grid-cols-4 gap-2">
        {([["max","Voucher Max"],["shipping","Free Shipping"],["payment","Payment Voucher"],["bkash","bKash Vouchers"]] as const).map(([k,label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-xl border bg-white px-1 py-2.5 text-[11px] font-extrabold leading-tight ${tab===k?"border-[#E91E63] text-[#E91E63]":"border-gray-200 text-gray-800"}`}>{label}</button>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500 border">No active coupons right now.</div>
      ) : (
        shown.map((c) => (
          <div key={c.code} className="flex overflow-hidden rounded-2xl bg-white border border-pink-200">
            <div className="flex w-[34%] shrink-0 flex-col items-center justify-center bg-pink-50 px-2 py-4 text-center">
              <div className="text-lg font-black text-[#E91E63]">
                {c.type === "percent" ? `${c.value}% OFF` : c.type === "free_shipping" ? "Free Delivery" : `৳${c.value} OFF`}
              </div>
              <div className="mt-1 text-[10px] text-gray-500">Min. Spend<br />৳{c.min_order}</div>
            </div>
            <div className="flex flex-1 flex-col justify-center px-3 py-3">
              <div className="text-[13px] font-extrabold text-gray-900">{c.type === "free_shipping" ? "Free Delivery" : c.type === "percent" ? `Flat ${c.value}% Off` : `Flat ৳${c.value} Off`}</div>
              <div className="mt-1 text-[11px] text-gray-500">Code: {c.code}</div>
              <div className="text-[10px] text-gray-400">T&C</div>
            <button
              type="button"
              onClick={() => { navigator.clipboard?.writeText(c.code); setCopied(c.code); setTimeout(() => setCopied(null), 1500); }}
              className="mt-2 inline-flex w-fit items-center gap-1 self-end rounded-full bg-[#E91E63] px-4 py-2 text-xs font-extrabold text-white"
            >
              {copied === c.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === c.code ? "Copied" : "Collect"}
            </button>
            </div>
          </div>
        ))
      )}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-orange-600 to-orange-500 p-4 text-white">
        <div className="text-[10px] font-black tracking-wide">ENJOY UP TO</div>
        <div className="mt-1 text-2xl font-black text-amber-300">15% SAVINGS</div>
        <div className="mt-1 text-xs text-white/90">With Ekanno Vouchers + Cash on Delivery</div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Link href="/deals" className="rounded-full bg-white px-4 py-2 text-xs font-extrabold text-orange-600">Learn More</Link>
          <span className="rounded-xl bg-white p-1.5"><span className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-black text-white">COD</span></span>
        </div>
      </section>
      <section className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-500 p-4 text-white">
        <div><h2 className="text-lg font-black text-amber-200">Mega Festival Sale!</h2><p className="text-sm font-extrabold">FLAT 30% OFF</p></div>
        <Link href="/deals" className="shrink-0 rounded-full bg-amber-300 px-4 py-2.5 text-xs font-black text-gray-900">Shop Now</Link>
      </section>
    </div>
  );
}