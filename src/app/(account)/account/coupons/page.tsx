"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

interface CouponRow { code: string; type: string; value: number; min_order: number; expires_at: string | null }

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("get_public_coupons").then(({ data }) => {
      if (Array.isArray(data)) setCoupons(data as CouponRow[]);
    });
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-4 space-y-3">
      <div className="ek-tile flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-50 to-orange-50 px-4 py-3 border border-pink-200">
        <Link href="/account" className="p-1 rounded hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
        <div><h1 className="text-lg font-extrabold text-gray-900">Welcome: Special Vouchers + Deals</h1><p className="text-xs text-gray-500">Collect vouchers for more discounts on Ekanno</p></div>
      </div>
      {coupons.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500 border">No active coupons right now.</div>
      ) : (
        coupons.map((c) => (
          <div key={c.code} className="flex items-center justify-between rounded-xl bg-white p-4 border border-dashed border-brand-red/50">
            <div>
              <div className="text-base font-black text-brand-red">
                {c.type === "percent" ? `${c.value}% OFF` : c.type === "free_shipping" ? "Free Delivery" : `৳${c.value} OFF`}
              </div>
              <div className="text-xs font-bold text-gray-800 mt-0.5">Code: {c.code}</div>
              <div className="text-[11px] text-gray-500">Min order ৳{c.min_order}</div>
            </div>
            <button
              type="button"
              onClick={() => { navigator.clipboard?.writeText(c.code); setCopied(c.code); setTimeout(() => setCopied(null), 1500); }}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-redSoft px-3 py-2 text-xs font-bold text-brand-red"
            >
              {copied === c.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === c.code ? "Copied" : "Copy"}
            </button>
          </div>
        ))
      )}
    </div>
  );
}