"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Truck, Printer } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  total: number;
  payment_method: string;
  tracking_number: string | null;
  created_at: string;
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [filter, setFilter] = useState<string | null>(null);
  const [shipOrder, setShipOrder] = useState<OrderRow | null>(null);
  const [courier, setCourier] = useState("Steadfast");
  const [tracking, setTracking] = useState("");

  const load = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data } = await sb.rpc("vendor_orders", { p_status: filter, p_offset: 0, p_limit: 40 });
    if (Array.isArray(data)) setOrders(data as OrderRow[]);
  };

  useEffect(() => { load(); }, [filter]);

  const advanceStatus = async (orderId: string, nextStatus: string, trk: string | null) => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.rpc("update_vendor_order_status", { p_order_id: orderId, p_status: nextStatus, p_tracking: trk });
    load();
  };

  const printLabel = (o: OrderRow) => {
    const win = window.open("", "_blank", "width=420,height=600");
    if (!win) return;
    win.document.write(`
      <html><head><title>Shipping Label #${o.order_number}</title>
      <style>body{font-family:sans-serif;padding:18px;border:2px solid #000;margin:12px}h2{margin:0 0 6px;background:#000;color:#fff;padding:8px 10px;font-size:15px}hr{border:none;border-top:1px dashed #999;margin:10px 0}.cod{font-size:16px;font-weight:900;margin-top:8px}</style>
      </head><body>
      <h2>HOWAMALL EXPRESS • ${o.payment_method.toUpperCase()}</h2>
      <div><strong>Order #:</strong> ${o.order_number}</div>
      <div><strong>Date:</strong> ${o.created_at?.slice(0, 10)}</div>
      <div><strong>Status:</strong> ${o.status.toUpperCase()}</div>
      ${o.tracking_number ? `<div><strong>Tracking:</strong> ${o.tracking_number}</div>` : ""}
      <hr/>
      <div class="cod">${o.payment_method.toLowerCase() === "cod" ? "COLLECT COD:" : "PAID:"} ৳ ${Number(o.total).toLocaleString()}</div>
      <p style="font-size:11px;color:#555;margin-top:14px">Thank you for selling on HowaMall Bangladesh!</p>
      <script>window.print();</script></body></html>
    `);
    win.document.close();
  };

  return (
    <div className="min-h-screen bg-[#EAEDED] py-6 px-4 lg:px-8">
      <div className="mx-auto max-w-[1280px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 border border-gray-200">
          <div className="flex items-center gap-3">
            <Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
            <h1 className="text-lg font-extrabold text-gray-900">Store Orders ({orders.length})</h1>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {[null, "pending", "confirmed", "processing", "shipped"].map((st) => (
              <button
                key={st ?? "all"}
                type="button"
                onClick={() => setFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${filter === st ? "bg-[#00453E] text-white" : "bg-gray-100 text-gray-700"}`}
              >
                {st ?? "All"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl bg-white p-4 border border-gray-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-extrabold text-sm text-gray-900">Order #{o.order_number}</div>
                <div className="text-xs text-gray-500">{o.created_at?.slice(0, 10)} • {o.payment_method.toUpperCase()}</div>
                {o.tracking_number && <div className="text-xs font-semibold text-[#007185] mt-1">Tracking: {o.tracking_number}</div>}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-base font-black text-[#B12704]">{formatTaka(o.total)}</span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold uppercase">{o.status}</span>
                <button
                  type="button"
                  onClick={() => printLabel(o)}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-900 px-3.5 py-1.5 text-xs font-bold text-zinc-900 hover:bg-gray-100 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" /> Label
                </button>
                {o.status === "pending" && (
                  <button type="button" onClick={() => advanceStatus(o.id, "confirmed", null)} className="rounded-full bg-[#FFD814] hover:bg-[#F7CA00] px-4 py-1.5 text-xs font-bold text-gray-900">Confirm</button>
                )}
                {o.status === "confirmed" && (
                  <button type="button" onClick={() => advanceStatus(o.id, "processing", null)} className="rounded-full bg-[#00453E] px-4 py-1.5 text-xs font-bold text-white">Process</button>
                )}
                {o.status === "processing" && (
                  <button type="button" onClick={() => { setShipOrder(o); setTracking(""); }} className="inline-flex items-center gap-1 rounded-full bg-[#F85606] px-4 py-1.5 text-xs font-bold text-white"><Truck className="h-3.5 w-3.5" /> Ship</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {shipOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 space-y-3 shadow-2xl">
            <h3 className="font-bold text-gray-900">Dispatch Order #{shipOrder.order_number}</h3>
            <select value={courier} onChange={(e) => setCourier(e.target.value)} className="w-full rounded border px-3 py-2 text-sm">
              <option value="Steadfast">Steadfast Courier</option>
              <option value="Pathao">Pathao Parcel</option>
              <option value="RedX">RedX Delivery</option>
              <option value="HowaExpress">HowaBazar Kushtia Express</option>
            </select>
            <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Consignment / Tracking ID *" className="w-full rounded border px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShipOrder(null)} className="flex-1 rounded-full border py-2 text-xs font-bold">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  if (tracking.trim().length >= 3) {
                    advanceStatus(shipOrder.id, "shipped", `${courier}: ${tracking.trim()}`);
                    setShipOrder(null);
                  }
                }}
                className="flex-1 rounded-full bg-[#FFD814] py-2 text-xs font-bold text-gray-900"
              >
                Mark Shipped
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}