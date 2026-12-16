"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
export default function SellerReturnsPage(){
  const [rows,setRows]=useState<Array<Record<string,unknown>>>([]);
  useEffect(()=>{ const sb=getSupabaseBrowserClient(); if(!sb) return;
    sb.rpc("vendor_orders",{p_status:"returned",p_offset:0,p_limit:40}).then(({data})=>{ if(Array.isArray(data)) setRows(data as Array<Record<string,unknown>>); }); },[]);
  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3 sm:px-4 lg:px-8"><div className="mx-auto max-w-[1280px] space-y-4">
    <div className="flex items-center gap-3 rounded-xl bg-white p-4 border"><Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5"/></Link><RotateCcw className="h-6 w-6 text-[#067D62]"/><h1 className="text-lg font-extrabold">Returns</h1></div>
    {rows.length===0 ? <p className="rounded-xl bg-white p-4 border text-sm text-gray-500">No returned orders.</p> :
    <div className="space-y-2">{rows.map((r,i)=>(<div key={i} className="rounded-xl bg-white p-4 border text-sm"><b>{String(r.order_number||r.id||"Order")}</b> <span className="text-gray-500">{String(r.status||"returned")}</span></div>))}</div>}
  </div></div>);
}
