"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Package } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  total: number;
  created_at: string;
  mall_order_items: { id: string; title: string; quantity: number }[];
}

export default function OrdersPage() {
  const { pick } = useTranslation();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(true);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) { setLoading(false); return; }
    sb.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setLoggedIn(false); setLoading(false); return; }
      const { data: rows } = await sb
        .from("mall_orders")
        .select("id, order_number, status, total, created_at, mall_order_items(id, title, quantity)")
        .order("created_at", { ascending: false })
        .limit(40);
      if (Array.isArray(rows)) setOrders(rows as OrderRow[]);
      setLoading(false);
    });
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-4 space-y-3">
      <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 border">
        <Link href="/account" className="p-1 rounded hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="text-lg font-extrabold text-gray-900">{pick("My Orders", "আমার অর্ডারসমূহ")}</h1>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 border">Loading...</div>
      ) : !loggedIn ? (
        <div className="rounded-xl bg-white p-8 text-center border">
          <p className="text-sm text-gray-600">{pick("Please sign in to view your orders.", "অর্ডার দেখতে লগইন করুন।")}</p>
          <Link href="/login" className="mt-3 inline-block rounded-lg bg-brand-red px-5 py-2 text-xs font-bold text-white">{pick("Sign In", "লগইন")}</Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center border">
          <Package className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-2 text-sm text-gray-500">{pick("You have no orders yet.", "আপনার এখনো কোনো অর্ডার নেই।")}</p>
        </div>
      ) : (
        orders.map((o) => (
          <Link key={o.id} href={`/account/orders/${o.id}`} className="block rounded-xl bg-white p-4 border hover:shadow-sm transition">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-gray-900">Order #{o.order_number}</span>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-700">{o.status}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500 line-clamp-1">
              {o.mall_order_items?.map((i) => `${i.title} × ${i.quantity}`).join(", ")}
            </p>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-gray-400">{o.created_at?.slice(0, 10)}</span>
              <span className="text-sm font-black text-brand-red">{formatTaka(o.total)}</span>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}