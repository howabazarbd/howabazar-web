"use client";

import { useState } from "react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

type TrackResult = {
  order_number: string; status: string;
  tracking_number: string | null; courier_name: string | null;
  created_at: string; delivered_at: string | null;
};

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function track() {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    setBusy(true); setMsg(null); setResult(null);
    const { data, error } = await sb.rpc("track_order", {
      p_order_number: orderNumber.trim(), p_phone: phone.trim(),
    });
    setBusy(false);
    if (error) { setMsg("Tracking is not available right now. Please try again later."); return; }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) { setMsg("No order found. Check the order number and the phone number used for the order."); return; }
    setResult(row as TrackResult);
  }

  return (
    <div className="mx-auto w-full max-w-lg px-3 py-8 space-y-3">
      <div className="rounded-xl bg-white p-5 border space-y-3">
        <h1 className="text-base font-extrabold text-gray-900">Track your order</h1>
        <p className="text-xs text-gray-500">Enter your order number and the phone number used for the order.</p>
        <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order number (e.g. HM261224DA74A7)"
          className="w-full rounded-lg border px-3 py-2 text-sm" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone number (01XXXXXXXXX)" inputMode="tel"
          className="w-full rounded-lg border px-3 py-2 text-sm" />
        <button type="button" disabled={busy || !orderNumber.trim() || !phone.trim()}
          onClick={() => void track()}
          className="w-full rounded-full bg-[#FFD814] py-2.5 text-sm font-bold text-gray-900 disabled:opacity-50">
          {busy ? "Checking..." : "Track Order"}
        </button>
        {msg && <p className="text-xs font-semibold text-red-600">{msg}</p>}
      </div>

      {result && (
        <div className="rounded-xl bg-white p-5 border space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold">Order #{result.order_number}</span>
            <span className="rounded-full bg-gray-100 px-3 py-0.5 text-xs font-bold uppercase">{result.status.replace("_", " ")}</span>
          </div>
          {!["cancelled", "returned", "return_requested"].includes(result.status) && (
            <ol className="flex items-center gap-1">
              {STEPS.map((step, i) => {
                const done = STEPS.indexOf(result.status) >= i;
                return (
                  <li key={step} className="flex-1 text-center">
                    <div className={`mx-auto h-2.5 w-2.5 rounded-full ${done ? "bg-emerald-600" : "bg-gray-300"}`} />
                    <div className={`mt-1 text-[10px] font-bold capitalize ${done ? "text-emerald-700" : "text-gray-400"}`}>{step}</div>
                  </li>
                );
              })}
            </ol>
          )}
          {result.tracking_number ? (
            <p className="text-xs text-gray-700">
              Courier: <strong>{result.courier_name || "Courier"}</strong> · Tracking number:{" "}
              <strong className="select-all">{result.tracking_number}</strong>
            </p>
          ) : (
            <p className="text-xs text-gray-500">Tracking number will appear once your parcel is handed to the courier.</p>
          )}
          <p className="text-xs text-gray-500">Ordered: {String(result.created_at).slice(0, 10)}</p>
        </div>
      )}
    </div>
  );
}
