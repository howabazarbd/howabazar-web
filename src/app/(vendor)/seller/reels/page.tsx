"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
interface Prod { id: string; title: string }
export default function SellerReelsPage() {
  const [products, setProducts] = useState<Prod[]>([]); const [productId, setProductId] = useState("");
  const [caption, setCaption] = useState(""); const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { const sb = getSupabaseBrowserClient(); if (!sb) return;
    sb.rpc("vendor_product_rows", { p_offset: 0, p_limit: 100 }).then(({ data }) => {
      if (Array.isArray(data)) { setProducts(data as Prod[]); if (data[0]) setProductId((data[0] as Prod).id); } }); }, []);
  const upload = async (e: React.FormEvent) => { e.preventDefault();
    const sb = getSupabaseBrowserClient(); if (!sb || !file || !productId) return; setBusy(true); setMsg(null);
    const { data: vendorRows } = await sb.rpc("my_vendor");
    const vendor = Array.isArray(vendorRows) ? vendorRows[0] as { id: string } : null;
    if (!vendor) { setBusy(false); setMsg("Vendor shop not found."); return; }
    const ext = file.name.split(".").pop() || "mp4";
    const path = `${vendor.id}/${Date.now()}.${ext}`;
    const { error: upErr } = await sb.storage.from("mall-reels").upload(path, file, { contentType: file.type });
    if (upErr) { setBusy(false); setMsg("Upload failed: " + upErr.message); return; }
    const { data: pub } = sb.storage.from("mall-reels").getPublicUrl(path);
    const { error } = await sb.from("mall_reels").insert({
      vendor_id: vendor.id, product_id: productId, media_type: file.type.startsWith("video") ? "video" : "image",
      media_url: pub.publicUrl, caption: caption.trim(), hashtags: [],
    });
    setBusy(false);
    setMsg(error ? "Video uploaded but reel save failed: " + error.message : "Reel published ✓");
  };
  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3"><div className="mx-auto max-w-2xl rounded-xl bg-white border p-5 space-y-4">
    <Link href="/seller/dashboard" className="inline-flex items-center gap-1 text-sm font-bold"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
    <h1 className="text-lg font-extrabold">Upload Reel</h1>
    <form onSubmit={upload} className="space-y-3">
      <label className="block text-xs font-bold">Product<select value={productId} onChange={e=>setProductId(e.target.value)} className="mt-1 w-full rounded border px-3 py-2 text-sm">
        {products.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
      <label className="block text-xs font-bold">Video / image<input type="file" accept="video/*,image/*" required onChange={e=>setFile(e.target.files?.[0] ?? null)} className="mt-1 w-full text-sm"/></label>
      <label className="block text-xs font-bold">Caption<input value={caption} onChange={e=>setCaption(e.target.value)} className="mt-1 w-full rounded border px-3 py-2 text-sm"/></label>
      {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
      <button disabled={busy} className="rounded-full bg-[#FFD814] border border-[#FCD200] px-5 py-2.5 text-sm font-bold disabled:opacity-60">{busy?"Uploading…":"Publish reel"}</button>
    </form>
  </div></div>);
}
