"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";

interface ReturnOrderRow {
  id: string;
  order_number: string;
  status: string;
  total: number;
  created_at: string;
  mall_order_items: { id: string; title: string; quantity: number }[];
}

export default function ReturnsPage() {
  const { pick } = useTranslation();
  const [orders, setOrders] = useState<ReturnOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(true);
  const [requestOrderId, setRequestOrderId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) { setLoading(false); return; }
    const { data } = await sb.auth.getUser();
    if (!data.user) { setLoggedIn(false); setLoading(false); return; }
    const { data: rows } = await sb
      .from("mall_orders")
      .select("id, order_number, status, total, created_at, mall_order_items(id, title, quantity)")
      .in("status", ["delivered", "return_requested", "returned"])
      .order("created_at", { ascending: false })
      .limit(30);
    if (Array.isArray(rows)) setOrders(rows as ReturnOrderRow[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const submitReturn = async () => {
    if (!requestOrderId || !reason.trim() || submitting) return;
    setSubmitting(true);
    const sb = getSupabaseBrowserClient();
    if (sb) {
      await sb.rpc("request_return", {
        p_order_id: requestOrderId,
        p_reason: reason.trim(),
      });
      await load();
    }
    setSubmitting(false);
    setRequestOrderId(null);
    setReason("");
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] lg:px-6 px-3 py-5 space-y-4">
      <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border">
        <div className="flex items-center gap-2">
          <Link href="/account" className="p-1 rounded hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
          <div>
            <h1 className="text-lg font-extrabold text-gray-900">{pick("Returns & Refunds", "রিটার্ন ও রিফান্ড")}</h1>
            <p className="text-xs text-gray-500">{pick("7-day easy return on delivered orders", "ডেলিভারি পাওয়া অর্ডারে ৭ দিনের সহজ রিটার্ন")}</p>
          </div>
        </div>
        <Link href="/account/orders" className="text-xs font-bold text-[#007185] hover:underline">
          {pick("All Orders ›", "সব অর্ডার ›")}
        </Link>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 border">Loading...</div>
      ) : !loggedIn ? (
        <div className="rounded-xl bg-white p-8 text-center border">
          <p className="text-sm text-gray-600">{pick("Please sign in to manage returns.", "রিটার্ন দেখতে লগইন করুন।")}</p>
          <Link href="/login" className="mt-3 inline-block rounded-lg bg-brand-red px-5 py-2 text-xs font-bold text-white">{pick("Sign In", "লগইন")}</Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center border">
          <RotateCcw className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-2 text-sm text-gray-500">{pick("No delivered or returned orders yet.", "এখনো কোনো ডেলিভারড বা রিটার্ন অর্ডার নেই।")}</p>
        </div>
      ) : (
        orders.map((o) => (
          <div key={o.id} className="rounded-xl bg-white p-4 border space-y-2">
            <div className="flex items-center justify-between">
              <Link href={`/account/orders/${o.id}`} className="text-sm font-extrabold text-gray-900 hover:underline">
                Order #{o.order_number}
              </Link>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                o.status === "returned"
                  ? "bg-emerald-50 text-emerald-700"
                  : o.status === "return_requested"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-gray-100 text-gray-700"
              }`}>
                {o.status.replace("_", " ")}
              </span>
            </div>
            <p className="text-xs text-gray-500 line-clamp-1">
              {o.mall_order_items?.map((i) => `${i.title} × ${i.quantity}`).join(", ")}
            </p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-black text-brand-red">{formatTaka(o.total)}</span>
              {o.status === "delivered" && (
                <button
                  type="button"
                  onClick={() => { setRequestOrderId(o.id); setReason(""); }}
                  className="rounded-full border border-orange-300 bg-orange-50 px-3.5 py-1 text-xs font-bold text-orange-700 hover:bg-orange-100"
                >
                  {pick("Request Return", "রিটার্ন অনুরোধ করুন")}
                </button>
              )}
            </div>
          </div>
        ))
      )}

      {requestOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3 shadow-xl">
            <h2 className="text-base font-extrabold text-gray-900">{pick("Request 7-Day Return", "৭ দিনের রিটার্ন অনুরোধ")}</h2>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={pick("Write reason (e.g. wrong size, damaged item)...", "কারণ লিখুন (যেমন: সাইজ মিলেনি, ত্রুটিপূর্ণ পণ্য)...")}
              className="w-full rounded-xl border border-gray-300 p-3 text-xs outline-none focus:border-brand-red"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRequestOrderId(null)} className="rounded-lg border px-4 py-2 text-xs font-bold text-gray-700">
                {pick("Cancel", "বাতিল")}
              </button>
              <button type="button" onClick={submitReturn} disabled={!reason.trim() || submitting} className="rounded-lg bg-brand-red px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                {submitting ? "Sending..." : pick("Submit Return", "সাবমিট করুন")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}