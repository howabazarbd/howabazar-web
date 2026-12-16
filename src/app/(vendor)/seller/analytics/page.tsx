"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";
export default function SellerAnalyticsPage(){
  const [days,setDays]=useState(30); const [a,setA]=useState<Record<string,number>|null>(null); const [s,setS]=useState<Record<string,number>|null>(null);
  useEffect(()=>{ const sb=getSupabaseBrowserClient(); if(!sb) return;
    sb.rpc("vendor_analytics",{p_days:days}).then(({data})=>{ if(data) setA(data as Record<string,number>); });
    sb.rpc("vendor_dashboard").then(({data})=>{ if(data) setS(data as Record<string,number>); });
  },[days]);
  const cards:[string,string][]=[["Product views",String(a?.total_views??0)],["Orders",String(a?.total_orders??0)],["Today sales",formatTaka(s?.today_sales??0)],["Month sales",formatTaka(s?.month_sales??0)],["Pending orders",String(s?.pending_orders??0)],["Low stock",String(s?.low_stock_count??0)],["Products",String(s?.total_products??0)],["Available balance",formatTaka(s?.available_balance??0)]];
  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3 sm:px-4 lg:px-8"><div className="mx-auto max-w-[1280px] space-y-4">
    <div className="flex items-center gap-3 rounded-xl bg-white p-4 border"><Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5"/></Link><BarChart3 className="h-6 w-6 text-[#007185]"/><h1 className="text-lg font-extrabold">Shop Analytics</h1>
    <select value={days} onChange={e=>setDays(Number(e.target.value))} className="ml-auto rounded border px-2 py-2 text-sm"><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">{cards.map(([k,v])=>(<div key={k} className="rounded-xl bg-white p-4 border"><div className="text-xs text-gray-500">{k}</div><div className="mt-1 text-2xl font-black">{v}</div></div>))}</div>
  </div></div>);
}
