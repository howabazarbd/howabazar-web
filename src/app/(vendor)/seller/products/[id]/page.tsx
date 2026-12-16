"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
interface Row { id: string; title: string; price: number; stock: number; active: boolean; image_url: string | null }
export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [row, setRow] = useState<Row | null>(null);
  const [title, setTitle] = useState(""); const [price, setPrice] = useState(""); const [stock, setStock] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { const sb = getSupabaseBrowserClient(); if (!sb) return;
    sb.rpc("vendor_product_rows", { p_offset: 0, p_limit: 100 }).then(({ data }) => {
      if (Array.isArray(data)) { const r = (data as Row[]).find((x) => x.id === id); if (r) { setRow(r); setTitle(r.title); setPrice(String(r.price)); setStock(String(r.stock)); } }
    }); }, [id]);
  const save = async (e: React.FormEvent) => { e.preventDefault(); const sb = getSupabaseBrowserClient(); if (!sb || !row) return;
    const { error: e1 } = await sb.rpc("vendor_set_product_stock", { p_id: id, p_stock: Number(stock) });
    if (e1) { setMsg(e1.message); return; }
    setMsg("Stock saved.");
  };
  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3"><div className="mx-auto max-w-2xl rounded-xl bg-white p-5 border space-y-3">
    <Link href="/seller/products" className="inline-flex items-center gap-1 text-sm font-bold"><ArrowLeft className="h-4 w-4" /> Products</Link>
    <h1 className="text-lg font-extrabold">Edit Product</h1>
    {!row ? <p className="text-sm text-gray-500">Loading…</p> : (
    <form onSubmit={save} className="space-y-3">
      <label className="block text-xs font-bold">Title<input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded border px-3 py-2 text-sm" /></label>
      <label className="block text-xs font-bold">Price (৳)<input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full rounded border px-3 py-2 text-sm" /></label>
      <label className="block text-xs font-bold">Stock<input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} className="mt-1 w-full rounded border px-3 py-2 text-sm" /></label>
      {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
      <button className="rounded-full bg-[#FFD814] border border-[#FCD200] px-5 py-2.5 text-sm font-bold">Save</button>
    </form>)}
  </div></div>);
}
