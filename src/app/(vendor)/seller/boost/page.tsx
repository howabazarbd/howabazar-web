"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Rocket } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";
interface Row { id: string; title: string; price: number; active: boolean }
export default function SellerBoostPage() {
  const [rows,setRows]=useState<Row[]>([]); const [overview,setOverview]=useState<unknown>(null);
  const [msg,setMsg]=useState<string|null>(null); const [days,setDays]=useState("7");
  useEffect(()=>{ const sb=getSupabaseBrowserClient(); if(!sb) return;
    sb.rpc("vendor_product_rows",{p_offset:0,p_limit:50}).then(({data})=>{ if(Array.isArray(data)) setRows(data as Row[]); });
    sb.rpc("get_vendor_boost_overview").then(({data,error})=>{ if(!error) setOverview(data); });
  },[]);
  const boost=async(_id:string)=>{ setMsg("Boost purchase is available in the Ekanno app. Your boost overview above is live from the same backend."); };
  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3 sm:px-4 lg:px-8"><div className="mx-auto max-w-[1280px] space-y-4">
    <div className="flex items-center gap-3 rounded-xl bg-white p-4 border"><Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5"/></Link><Rocket className="h-6 w-6 text-[#F85606]"/><div><h1 className="text-lg font-extrabold">Product Boost</h1><p className="text-xs text-gray-500">Boost your products like the Ekanno app — same backend.</p></div>
    <select value={days} onChange={e=>setDays(e.target.value)} className="ml-auto rounded border px-2 py-2 text-sm"><option value="3">3 days</option><option value="7">7 days</option><option value="15">15 days</option><option value="30">30 days</option></select></div>
    {overview!=null && <div className="rounded-xl bg-white p-4 border text-sm"><b>Boost overview:</b> <span className="text-gray-600">{typeof overview==="object"?JSON.stringify(overview):String(overview)}</span></div>}
    {msg && <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm font-semibold">{msg}</p>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">{rows.map(r=>(<div key={r.id} className="rounded-xl bg-white p-4 border"><div className="font-bold truncate">{r.title}</div><div className="text-sm text-gray-500">{formatTaka(r.price)} • {r.active?"Active":"Hidden"}</div><button onClick={()=>boost(r.id)} className="mt-3 rounded-full bg-[#F85606] text-white px-4 py-2 text-xs font-bold">Request Boost</button></div>))}</div>
    {rows.length===0 && <p className="text-sm text-gray-500">No products yet. Add a product first.</p>}
  </div></div>);
}
