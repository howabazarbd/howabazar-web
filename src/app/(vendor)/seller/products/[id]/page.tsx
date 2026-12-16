"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

interface Variant { id?: string; size: string; color: string; sku: string; price: string; stock: string }
interface Tier { min_qty: string; price: string }
const inp = "mt-1 w-full rounded border px-3 py-2 text-sm";
const lbl = "block text-xs font-bold";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState(""); const [desc, setDesc] = useState("");
  const [price, setPrice] = useState(""); const [oldPrice, setOldPrice] = useState("");
  const [stock, setStock] = useState(""); const [active, setActive] = useState(true);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isCombo, setIsCombo] = useState(false); const [comboTarget, setComboTarget] = useState("");
  const [comboItems, setComboItems] = useState("");
  const [wholesaleOnly, setWholesaleOnly] = useState(false);
  const [wsPrice, setWsPrice] = useState(""); const [wsMinQty, setWsMinQty] = useState("10");
  const [wsUnit, setWsUnit] = useState("pcs"); const [tiers, setTiers] = useState<Tier[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null); const [saving, setSaving] = useState(false);

  useEffect(() => { const sb = getSupabaseBrowserClient(); if (!sb) return;
    (async () => {
      const { data } = await sb.from("mall_products").select("*").eq("id", id).maybeSingle();
      if (data) { const r = data as Record<string, unknown>;
        setTitle(String(r.title ?? "")); setDesc(String(r.description ?? ""));
        setPrice(String(r.price ?? "")); setOldPrice(r.old_price ? String(r.old_price) : "");
        setStock(String(r.stock ?? 0)); setActive(Boolean(r.active));
        setCategoryId((r.category_id as string) ?? null);
        setImageUrls(Array.isArray(r.image_urls) ? (r.image_urls as string[]) : r.image_url ? [String(r.image_url)] : []);
        setIsCombo(Boolean(r.is_combo)); setComboTarget(String(r.combo_target ?? ""));
        setComboItems(Array.isArray(r.combo_items) ? (r.combo_items as string[]).join("\n") : "");
        setWholesaleOnly(Boolean(r.wholesale_only));
        setWsPrice(r.wholesale_price ? String(r.wholesale_price) : "");
        setWsMinQty(String(r.wholesale_min_qty ?? 10)); setWsUnit(String(r.wholesale_unit ?? "pcs"));
        setTiers(Array.isArray(r.wholesale_tiers) ? (r.wholesale_tiers as {min_qty:number;price:number}[]).map(t=>({min_qty:String(t.min_qty),price:String(t.price)})) : []);
      }
      const { data: vs } = await sb.from("mall_product_variants").select("id,size,color,sku,price,stock").eq("product_id", id);
      if (Array.isArray(vs)) setVariants(vs.map(v => ({ id: v.id, size: v.size ?? "", color: v.color ?? "", sku: v.sku ?? "", price: String(v.price ?? ""), stock: String(v.stock ?? 0) })));
      setLoaded(true);
    })();
  }, [id]);

  const save = async (e: React.FormEvent) => { e.preventDefault();
    const sb = getSupabaseBrowserClient(); if (!sb) return; setSaving(true); setMsg(null);
    const { error } = await sb.rpc("save_vendor_product", {
      p_id: id, p_title: title.trim(), p_description: desc.trim(), p_category_id: categoryId,
      p_price: Number(price), p_old_price: oldPrice ? Number(oldPrice) : null,
      p_stock: Number(stock), p_image_urls: imageUrls, p_active: active,
    });
    if (error) { setSaving(false); setMsg(error.message); return; }
    const { error: e2 } = await sb.from("mall_products").update({
      is_combo: isCombo, combo_target: isCombo ? (comboTarget.trim() || null) : null,
      combo_items: isCombo ? comboItems.split("\n").map(s=>s.trim()).filter(Boolean) : [],
      wholesale_only: wholesaleOnly,
      wholesale_price: wholesaleOnly && wsPrice ? Number(wsPrice) : null,
      wholesale_min_qty: wholesaleOnly ? Number(wsMinQty) || 1 : null,
      wholesale_unit: wholesaleOnly ? wsUnit.trim() || "pcs" : null,
      wholesale_tiers: wholesaleOnly ? tiers.filter(t=>t.min_qty&&t.price).map(t=>({min_qty:Number(t.min_qty),price:Number(t.price)})) : [],
    }).eq("id", id);
    if (e2) { setSaving(false); setMsg("Basic info saved, but combo/wholesale failed: " + e2.message); return; }
    for (const vid of removedVariantIds) await sb.from("mall_product_variants").delete().eq("id", vid);
    for (const v of variants) {
      const row = { product_id: id, size: v.size.trim() || null, color: v.color.trim() || null, sku: v.sku.trim() || null, price: Number(v.price) || Number(price), stock: Number(v.stock) || 0 };
      const res = v.id ? await sb.from("mall_product_variants").update(row).eq("id", v.id) : await sb.from("mall_product_variants").insert(row);
      if (res.error) { setSaving(false); setMsg("Product saved, variant failed: " + res.error.message); return; }
    }
    setSaving(false); setMsg("Saved ✓ Product, variants, combo & wholesale updated.");
  };

  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3"><div className="mx-auto max-w-2xl rounded-xl bg-white p-5 border space-y-4">
    <Link href="/seller/products" className="inline-flex items-center gap-1 text-sm font-bold"><ArrowLeft className="h-4 w-4" /> Products</Link>
    <h1 className="text-lg font-extrabold">Edit Product</h1>
    {!loaded ? <p className="text-sm text-gray-500">Loading…</p> : (
    <form onSubmit={save} className="space-y-4">
      <label className={lbl}>Title<input required value={title} onChange={e=>setTitle(e.target.value)} className={inp} /></label>
      <label className={lbl}>Description<textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={4} className={inp} /></label>
      <div className="grid grid-cols-3 gap-3">
        <label className={lbl}>Price (৳)<input type="number" required value={price} onChange={e=>setPrice(e.target.value)} className={inp} /></label>
        <label className={lbl}>Old price<input type="number" value={oldPrice} onChange={e=>setOldPrice(e.target.value)} className={inp} /></label>
        <label className={lbl}>Stock<input type="number" min={0} value={stock} onChange={e=>setStock(e.target.value)} className={inp} /></label>
      </div>
      <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)} /> Active (visible in shop)</label>

      <div className="rounded-lg border p-3 space-y-2">
        <div className="flex items-center justify-between"><h2 className="text-sm font-extrabold">Variants (size / color)</h2>
        <button type="button" onClick={()=>setVariants([...variants,{size:"",color:"",sku:"",price,stock:"0"}])} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><Plus className="h-4 w-4"/>Add variant</button></div>
        {variants.length===0 && <p className="text-xs text-gray-500">No variants — single product.</p>}
        {variants.map((v,i)=>(<div key={i} className="grid grid-cols-6 gap-2 items-end">
          <label className={lbl}>Size<input value={v.size} onChange={e=>setVariants(variants.map((x,j)=>j===i?{...x,size:e.target.value}:x))} className={inp}/></label>
          <label className={lbl}>Color<input value={v.color} onChange={e=>setVariants(variants.map((x,j)=>j===i?{...x,color:e.target.value}:x))} className={inp}/></label>
          <label className={lbl}>SKU<input value={v.sku} onChange={e=>setVariants(variants.map((x,j)=>j===i?{...x,sku:e.target.value}:x))} className={inp}/></label>
          <label className={lbl}>Price<input type="number" value={v.price} onChange={e=>setVariants(variants.map((x,j)=>j===i?{...x,price:e.target.value}:x))} className={inp}/></label>
          <label className={lbl}>Stock<input type="number" min={0} value={v.stock} onChange={e=>setVariants(variants.map((x,j)=>j===i?{...x,stock:e.target.value}:x))} className={inp}/></label>
          <button type="button" aria-label="Remove variant" onClick={()=>{ if(v.id) setRemovedVariantIds([...removedVariantIds,v.id]); setVariants(variants.filter((_,j)=>j!==i)); }} className="pb-2 text-red-600"><Trash2 className="h-5 w-5"/></button>
        </div>))}
      </div>

      <div className="rounded-lg border p-3 space-y-2">
        <label className="flex items-center gap-2 text-sm font-extrabold"><input type="checkbox" checked={isCombo} onChange={e=>setIsCombo(e.target.checked)} /> Combo package</label>
        {isCombo && (<>
          <label className={lbl}>Combo target (man / woman / kids / beauty / electronics / gifts / couple)<input value={comboTarget} onChange={e=>setComboTarget(e.target.value)} className={inp}/></label>
          <label className={lbl}>Combo items (one per line)<textarea value={comboItems} onChange={e=>setComboItems(e.target.value)} rows={3} className={inp}/></label>
        </>)}
      </div>

      <div className="rounded-lg border p-3 space-y-2">
        <label className="flex items-center gap-2 text-sm font-extrabold"><input type="checkbox" checked={wholesaleOnly} onChange={e=>setWholesaleOnly(e.target.checked)} /> Wholesale only (Factory)</label>
        {wholesaleOnly && (<>
          <div className="grid grid-cols-3 gap-3">
            <label className={lbl}>Wholesale price /unit<input type="number" value={wsPrice} onChange={e=>setWsPrice(e.target.value)} className={inp}/></label>
            <label className={lbl}>MOQ (min qty)<input type="number" min={1} value={wsMinQty} onChange={e=>setWsMinQty(e.target.value)} className={inp}/></label>
            <label className={lbl}>Unit<input value={wsUnit} onChange={e=>setWsUnit(e.target.value)} className={inp}/></label>
          </div>
          <div className="flex items-center justify-between"><span className="text-xs font-bold">Bulk tier pricing</span>
          <button type="button" onClick={()=>setTiers([...tiers,{min_qty:"",price:""}])} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><Plus className="h-4 w-4"/>Add tier</button></div>
          {tiers.map((t,i)=>(<div key={i} className="grid grid-cols-3 gap-2 items-end">
            <label className={lbl}>Min qty<input type="number" value={t.min_qty} onChange={e=>setTiers(tiers.map((x,j)=>j===i?{...x,min_qty:e.target.value}:x))} className={inp}/></label>
            <label className={lbl}>Price /unit<input type="number" value={t.price} onChange={e=>setTiers(tiers.map((x,j)=>j===i?{...x,price:e.target.value}:x))} className={inp}/></label>
            <button type="button" aria-label="Remove tier" onClick={()=>setTiers(tiers.filter((_,j)=>j!==i))} className="pb-2 text-red-600"><Trash2 className="h-5 w-5"/></button>
          </div>))}
        </>)}
      </div>

      {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
      <button disabled={saving} className="rounded-full bg-[#FFD814] border border-[#FCD200] px-5 py-2.5 text-sm font-bold disabled:opacity-60">{saving?"Saving…":"Save all"}</button>
    </form>)}
  </div></div>);
}
