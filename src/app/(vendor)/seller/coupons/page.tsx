"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, TicketPercent } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
interface C { code?: string; title?: string; discount_type?: string; discount_value?: number; min_spend?: number; expires_at?: string }
export default function SellerCouponsPage(){
  const [rows,setRows]=useState<C[]>([]);
  useEffect(()=>{ const sb=getSupabaseBrowserClient(); if(!sb) return;
    sb.rpc("get_public_coupons").then(({data})=>{ if(Array.isArray(data)) setRows(data as C[]); }); },[]);
  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3 sm:px-4 lg:px-8"><div className="mx-auto max-w-[1280px] space-y-4">
    <div className="flex items-center gap-3 rounded-xl bg-white p-4 border"><Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5"/></Link><TicketPercent className="h-6 w-6 text-[#CC0C39]"/><div><h1 className="text-lg font-extrabold">Coupons & Vouchers</h1><p className="text-xs text-gray-500">Public Ekanno vouchers your customers can collect. Secret coupons are never shown here.</p></div></div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">{rows.map((c,i)=>(<div key={i} className="rounded-xl bg-white p-4 border"><div className="font-black text-[#CC0C39]">{c.title||c.code||"Voucher"}</div><div className="text-sm text-gray-600">{c.discount_value?`${c.discount_value}${c.discount_type==="percent"?"%":" Tk"} off`:""}{c.min_spend?` • Min. spend ৳${c.min_spend}`:""}</div>{c.expires_at && <div className="text-xs text-gray-400">Expires {new Date(c.expires_at).toLocaleDateString()}</div>}</div>))}</div>
    {rows.length===0 && <p className="rounded-xl bg-white p-4 border text-sm text-gray-500">No public vouchers running right now.</p>}
  </div></div>);
}
