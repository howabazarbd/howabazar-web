"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";

interface OrderDetail {
  id: string;
  order_number: string;
  status: string;
  payment_method: string;
  subtotal: number;
  discount: number;
  shipping_fee: number;
  total: number;
  tracking_number: string | null;
  courier_name: string | null;
  created_at: string;
  delivered_at: string | null;
  address_snapshot: { full_name?: string; phone?: string; address_line?: string; area?: string; district?: string } | null;
  mall_order_items: { id: string; title: string; variant_label: string | null; unit_price: number; quantity: number }[];
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb || !id) return;
    const { data } = await sb.from("mall_orders").select("*, mall_order_items(*)").eq("id", id).maybeSingle();
    if (data) setOrder(data as OrderDetail);
  };

  useEffect(() => { load(); }, [id]);

  const handleAction = async (rpcName: "cancel_order" | "request_return") => {
    const sb = getSupabaseBrowserClient();
    if (!sb || !order) return;
    const { error } = await sb.rpc(rpcName, { p_order_id: order.id, p_reason: reason.trim() || "Requested by buyer" });
    setMsg(error ? error.message : "Updated successfully");
    if (!error) load();
  };

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-8 text-center text-sm text-gray-500">
        Loading order details...
      </div>
    );
  }

  const canCancel = order.status === "pending" || order.status === "confirmed";
  const canReturn = order.status === "delivered";

  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-4 space-y-3">
      <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 border">
        <Link href="/account/orders" className="p-1 rounded hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="text-base font-extrabold text-gray-900">Order #{order.order_number}</h1>
        <span className="ml-auto rounded-full bg-gray-100 px-3 py-0.5 text-xs font-bold uppercase">{order.status}</span>
      </div>

      <div className="rounded-xl bg-white p-4 border space-y-3">
        <h2 className="text-sm font-bold text-gray-900">Delivery Tracking</h2>
        {["cancelled", "returned", "return_requested"].includes(order.status) ? (
          <p className="text-xs font-bold uppercase text-red-600">{order.status.replace("_", " ")}</p>
        ) : (
          <ol className="flex items-center gap-1">
            {["pending", "confirmed", "processing", "shipped", "delivered"].map((step, i, arr) => {
              const done = arr.indexOf(order.status) >= i;
              return (
                <li key={step} className="flex-1 text-center">
                  <div className={`mx-auto h-2.5 w-2.5 rounded-full ${done ? "bg-emerald-600" : "bg-gray-300"}`} />
                  <div className={`mt-1 text-[10px] font-bold capitalize ${done ? "text-emerald-700" : "text-gray-400"}`}>{step}</div>
                </li>
              );
            })}
          </ol>
        )}
        {order.tracking_number ? (
          <p className="text-xs text-gray-700">
            Courier: <strong>{order.courier_name || "Courier"}</strong> · Tracking number:{" "}
            <strong className="select-all">{order.tracking_number}</strong>
          </p>
        ) : (
          <p className="text-xs text-gray-500">Tracking number will appear here once your parcel is handed to the courier.</p>
        )}
      </div>

      <div className="rounded-xl bg-white p-4 border space-y-2">
        <h2 className="text-sm font-bold text-gray-900">Items</h2>
        {order.mall_order_items.map((item) => (
          <div key={item.id} className="flex justify-between text-xs border-b pb-2 last:border-0">
            <div>
              <div className="font-semibold text-gray-900">{item.title}</div>
              <div className="text-gray-500">{item.variant_label ? `${item.variant_label} • ` : ""}Qty: {item.quantity}</div>
            </div>
            <span className="font-bold">{formatTaka(item.unit_price * item.quantity)}</span>
          </div>
        ))}
      </div>

      {order.address_snapshot && (
        <div className="rounded-xl bg-white p-4 border text-xs space-y-1">
          <h2 className="text-sm font-bold text-gray-900">Delivery Address</h2>
          <p className="font-semibold">{order.address_snapshot.full_name} • {order.address_snapshot.phone}</p>
          <p className="text-gray-600">{[order.address_snapshot.address_line, order.address_snapshot.area, order.address_snapshot.district].filter(Boolean).join(", ")}</p>
        </div>
      )}

      <div className="rounded-xl bg-white p-4 border text-xs space-y-1.5">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatTaka(order.subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{formatTaka(order.shipping_fee)}</span></div>
        {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>- {formatTaka(order.discount)}</span></div>}
        <div className="flex justify-between border-t pt-2 text-sm font-extrabold"><span>Total ({order.payment_method.toUpperCase()})</span><span className="text-brand-red">{formatTaka(order.total)}</span></div>
      </div>

      {(canCancel || canReturn) && (
        <div className="rounded-xl bg-white p-4 border space-y-2">
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" className="w-full rounded-lg border px-3 py-2 text-xs" />
          <button
            type="button"
            onClick={() => handleAction(canCancel ? "cancel_order" : "request_return")}
            className="w-full rounded-lg border border-brand-red py-2 text-xs font-bold text-brand-red hover:bg-red-50"
          >
            {canCancel ? "Cancel Order" : "Request Return"}
          </button>
          {msg && <p className="text-xs font-semibold text-gray-700">{msg}</p>}
        </div>
      )}
    </div>
  );
}