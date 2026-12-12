"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Wallet } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";

export default function SellerEarningsPage() {
  const [balance, setBalance] = useState(0);
  const [payouts, setPayouts] = useState<Array<{ id: string; amount: number; method: string; account: string; status: string; requested_at: string }>>([]);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bkash");
  const [account, setAccount] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("vendor_dashboard").then(({ data }) => {
      if (data && typeof (data as { available_balance?: number }).available_balance === "number") {
        setBalance((data as { available_balance: number }).available_balance);
      }
    });
    sb.from("mall_vendor_payouts").select("*").order("requested_at", { ascending: false }).limit(30).then(({ data }) => {
      if (Array.isArray(data)) setPayouts(data);
    });
  };

  useEffect(() => { load(); }, []);

  const reqPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { error } = await sb.rpc("request_payout", { p_amount: Number(amount), p_method: method, p_account: account.trim() });
    const errText = error?.message.includes("payouts_frozen")
      ? "Vendor payouts are temporarily paused by admin. Please try again later."
      : error?.message;
    setMsg(error ? (errText ?? "Request failed") : "Payout requested!");
    if (!error) { setAmount(""); setAccount(""); load(); }
  };

  return (
    <div className="min-h-screen bg-[#EAEDED] py-6 px-4 lg:px-8">
      <div className="mx-auto max-w-[1100px] space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-white p-4 border border-gray-200">
          <Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-lg font-extrabold text-gray-900">My Income &amp; Withdrawals</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 rounded-xl bg-white p-5 border border-gray-200 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-600"><Wallet className="h-4 w-4 text-[#00453E]" /> Available Balance</div>
            <div className="text-3xl font-black text-gray-900">{formatTaka(balance)}</div>
            <form onSubmit={reqPayout} className="space-y-2.5 pt-2 border-t">
              <input required type="number" min={500} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (min ৳500)" className="w-full rounded border px-3 py-2 text-sm" />
              <select value={method} onChange={(e) => setMethod(e.target.value)} className="w-full rounded border px-3 py-2 text-sm">
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="bank">Bank Transfer</option>
              </select>
              <input required value={account} onChange={(e) => setAccount(e.target.value)} placeholder="Account / Mobile Number *" className="w-full rounded border px-3 py-2 text-sm" />
              {msg && <p className="text-xs font-bold text-[#007185]">{msg}</p>}
              <button type="submit" className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] py-2.5 text-xs font-bold text-gray-900">Request Withdrawal</button>
            </form>
          </div>

          <div className="md:col-span-7 rounded-xl bg-white p-5 border border-gray-200 space-y-2.5">
            <h2 className="text-sm font-bold text-gray-900">Payout History</h2>
            {payouts.length === 0 ? <p className="text-xs text-gray-500">No payouts requested yet.</p> : payouts.map((p) => (
              <div key={p.id} className="flex items-center justify-between border-b pb-2 text-xs">
                <div>
                  <div className="font-bold text-gray-900">{p.method.toUpperCase()} • {p.account}</div>
                  <div className="text-gray-500">{p.requested_at?.slice(0, 10)}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">{formatTaka(p.amount)}</div>
                  <span className="uppercase text-[10px] font-bold text-amber-700">{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}