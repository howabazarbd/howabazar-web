"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, Eye, EyeOff, Upload, Pencil, X } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import type { MallCategoryNode } from "@/core/domain/mall/Category";

interface ProductRow {
  id: string;
  title: string;
  image_url: string | null;
  price: number;
  stock: number;
  active: boolean;
}

const FALLBACK_CATS = ["woman", "man", "kids", "shoes", "bags", "jewellery", "beauty", "mobile", "electronics", "home", "sports", "gifts", "underwear", "combo", "others"];

async function compressToWebP(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1080 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b ?? file), "image/webp", 0.82);
  });
}

export default function SellerProductsPage() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [cats, setCats] = useState<MallCategoryNode[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [mainCat, setMainCat] = useState("woman");
  const [subCat, setSubCat] = useState("woman");
  const [price, setPrice] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [freeDelivery, setFreeDelivery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data } = await sb.rpc("vendor_product_rows", { p_offset: 0, p_limit: 100 });
    if (Array.isArray(data)) setRows(data as ProductRow[]);
  };

  useEffect(() => {
    load();
    if (typeof window !== "undefined" && window.location.search.includes("add=1")) {
      setOpen(true);
    }
    fetch("/api/mall/categories")
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((j: { categories?: MallCategoryNode[] }) => {
        if (Array.isArray(j.categories)) setCats(j.categories);
      })
      .catch(() => {});
  }, []);

  const mainCategories = useMemo(() => {
    const roots = cats.filter((c) => !c.parentSlug);
    if (roots.length > 0) return roots;
    return FALLBACK_CATS.map((s, idx) => ({
      slug: s,
      parentSlug: null,
      nameEn: s.charAt(0).toUpperCase() + s.slice(1),
      nameBn: null,
      imageUrl: null,
      emoji: null,
      sortOrder: idx,
    }));
  }, [cats]);

  const subCategories = useMemo(
    () => cats.filter((c) => c.parentSlug === mainCat),
    [cats, mainCat]
  );

  const handleMainCatChange = (slug: string) => {
    setMainCat(slug);
    const children = cats.filter((c) => c.parentSlug === slug);
    setSubCat(children[0]?.slug ?? slug);
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data: auth } = await sb.auth.getUser();
    const uid = auth.user?.id;
    if (!uid) return;
    setUploading(true);
    const uploaded: string[] = [];
    for (const f of Array.from(files).slice(0, Math.max(0, 8 - imageUrls.length))) {
      const webp = await compressToWebP(f);
      const path = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
      const { error } = await sb.storage.from("mall-vendor").upload(path, webp, { contentType: "image/webp" });
      if (!error) {
        const { data } = sb.storage.from("mall-vendor").getPublicUrl(path);
        if (data?.publicUrl) uploaded.push(data.publicUrl);
      }
    }
    setImageUrls((prev) => [...prev, ...uploaded].slice(0, 8));
    setUploading(false);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    if (imageUrls.length === 0) { setMsg("Upload at least 1 product image."); return; }
    setSaving(true);
    setMsg(null);
    const chosenCat = subCategories.length > 0 ? subCat : mainCat;
    const { error } = await sb.rpc("save_vendor_product", {
      p_id: null,
      p_title: title.trim(),
      p_description: desc.trim(),
      p_category_id: chosenCat,
      p_price: Number(price),
      p_old_price: oldPrice ? Number(oldPrice) : null,
      p_stock: Number(stock),
      p_image_urls: imageUrls,
      p_active: true,
      p_free_delivery: freeDelivery,
    });
    setSaving(false);
    if (error) { setMsg(error.message); return; }
    setOpen(false);
    setTitle(""); setDesc(""); setPrice(""); setOldPrice(""); setStock("10"); setImageUrls([]); setFreeDelivery(false);
    load();
  };

  const toggleActive = async (r: ProductRow) => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.rpc("vendor_set_product_active", { p_id: r.id, p_active: !r.active });
    load();
  };

  const deleteProd = async (id: string) => {
    if (!window.confirm("Delete this product permanently?")) return;
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.rpc("vendor_delete_product", { p_id: id });
    load();
  };

  return (
    <div className="min-h-screen bg-[#EAEDED] py-6 px-3 sm:px-4 lg:px-8">
      <div className="mx-auto max-w-[1280px] space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 sm:p-4 border border-gray-200">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
            <h1 className="min-w-0 text-base sm:text-lg font-extrabold text-gray-900">Manage Products ({rows.length})</h1>
          </div>
          <button type="button" onClick={() => setOpen(true)} className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] px-3 sm:px-4 py-2 text-xs font-bold text-gray-900 cursor-pointer">
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {rows.map((r) => (
            <div key={r.id} className="flex min-w-0 gap-3 rounded-xl bg-white p-3.5 border border-gray-200">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                <LazyWebPImage src={r.image_url} alt={r.title} fill sizes="90px" className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="truncate text-sm font-bold text-gray-900">{r.title}</div>
                <div className="text-sm font-black text-[#B12704] mt-0.5">{formatTaka(r.price)}</div>
                <div className="text-xs text-gray-500 mt-0.5">Stock: {r.stock} • {r.active ? "Active" : "Hidden"}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Link href={`/seller/products/${r.id}`} className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100">
                    <Pencil className="h-3 w-3" /> Edit
                  </Link>
                  <button type="button" onClick={() => toggleActive(r)} className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-semibold hover:bg-gray-50 cursor-pointer">
                    {r.active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {r.active ? "Hide" : "Show"}
                  </button>
                  <button type="button" onClick={() => deleteProd(r.id)} className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 cursor-pointer">
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 overflow-y-auto">
          <form onSubmit={saveProduct} className="w-full min-w-0 max-w-lg max-h-full overflow-y-auto rounded-xl bg-white p-4 sm:p-5 space-y-3 shadow-2xl">
            <div className="flex justify-between border-b pb-2">
              <h2 className="font-bold text-gray-900">Add New Product (Auto WebP)</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-xs font-bold text-gray-500 cursor-pointer">Close</button>
            </div>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product Title *" className="w-full min-w-0 rounded border px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={mainCat} onChange={(e) => handleMainCatChange(e.target.value)} className="w-full min-w-0 rounded border px-2 py-2 text-sm">
                {mainCategories.map((c) => <option key={c.slug} value={c.slug}>{c.nameEn}</option>)}
              </select>
              {subCategories.length > 0 ? (
                <select value={subCat} onChange={(e) => setSubCat(e.target.value)} className="w-full min-w-0 rounded border px-2 py-2 text-sm">
                  {subCategories.map((c) => <option key={c.slug} value={c.slug}>{c.nameEn}</option>)}
                </select>
              ) : (
                <input required type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock *" className="w-full min-w-0 rounded border px-3 py-2 text-sm" />
              )}
            </div>
            {subCategories.length > 0 && (
              <input required type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock *" className="w-full min-w-0 rounded border px-3 py-2 text-sm" />
            )}
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Selling Price (৳) *" className="w-full min-w-0 rounded border px-3 py-2 text-sm" />
              <input type="number" min={1} value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} placeholder="Old Price (optional)" className="w-full min-w-0 rounded border px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 cursor-pointer">
              <div>
                <div className="text-xs font-extrabold text-emerald-950">Offer Free Delivery</div>
                <div className="text-[11px] text-emerald-800">Buyer pays \u09F30 shipping \u2022 Courier charge adjusted from your payout</div>
              </div>
              <input type="checkbox" checked={freeDelivery} onChange={(e) => setFreeDelivery(e.target.checked)} className="h-4 w-4 accent-emerald-700" />
            </label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description" rows={3} className="w-full min-w-0 rounded border px-3 py-2 text-sm" />
            <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-4 text-center text-xs font-bold text-gray-700 cursor-pointer hover:bg-gray-50">
              <Upload className="h-4 w-4 text-[#00453E]" />
              <span>{uploading ? "Compressing & Uploading WebP..." : `Upload Photos (${imageUrls.length}/8)`}</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
            </label>
            {imageUrls.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {imageUrls.map((url) => (
                  <div key={url} className="relative aspect-square rounded-lg overflow-hidden border bg-gray-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => setImageUrls((prev) => prev.filter((u) => u !== url))} className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white"><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] text-gray-500">After publishing, click <strong>Edit</strong> on the product card to add Variants (Size/Color), Combo Pack, or Wholesale MOQ tiers.</p>
            {msg && <p className="text-xs font-bold text-red-600">{msg}</p>}
            <button type="submit" disabled={saving || uploading} className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 text-sm font-bold text-gray-900 cursor-pointer">
              {saving ? "Saving..." : "Publish Product"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}