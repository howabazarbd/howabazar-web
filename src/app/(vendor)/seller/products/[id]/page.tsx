"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, Upload, X, Check } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import type { MallCategoryNode } from "@/core/domain/mall/Category";

interface Variant { id?: string; size: string; color: string; sku: string; price: string; stock: string }
interface Tier { min_qty: string; price: string }

const inp = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#007185]";
const lbl = "block text-xs font-bold text-gray-700";

const COLOR_PRESETS = ["Black", "White", "Red", "Pink", "Blue", "Navy", "Green", "Yellow", "Gold", "Silver"];

const COMBO_TARGETS = [
  { key: "woman", label: "👩 Woman" },
  { key: "man", label: "👨 Man" },
  { key: "kids", label: "🧒 Kids" },
  { key: "couple", label: "💑 Couple" },
  { key: "beauty", label: "💄 Beauty" },
  { key: "electronics", label: "📱 Electronics" },
  { key: "all", label: "🎁 General / Gift" },
];

function sizePresetsFor(categorySlug: string, mainSlug = ""): { label: string; sizes: string[] } {
  const c = categorySlug.toLowerCase();
  const k = `${mainSlug.toLowerCase()} ${c}`;
  if (c.includes("abaya") || c.includes("borka")) return { label: "Abaya / Borka Size", sizes: ["50", "52", "54", "56", "Free Size"] };
  if (c.includes("shoe") || c.includes("sandal") || c.includes("boot") || c.includes("sneaker") || c.includes("slipper") || c.includes("pump") || c.includes("flat") || c.includes("clog") || c.includes("nagra") || c.includes("wedge") || mainSlug === "shoes") {
    return { label: "Shoe Size", sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44"] };
  }
  if (c.includes("bag") || c.includes("wallet") || c.includes("clutch") || c.includes("tote") || mainSlug === "bags") return { label: "Bag Size", sizes: ["Mini", "Medium", "Large", "Travel"] };
  if (c.includes("jewel") || c.includes("ring") || c.includes("bangle") || c.includes("necklace") || c.includes("choker") || c.includes("watch") || mainSlug === "jewellery") {
    return { label: "Size / Length", sizes: ["Free Size", "16 inch", "18 inch", "2.4", "2.6", "2.8"] };
  }
  if (c.includes("beauty") || c.includes("serum") || c.includes("makeup") || c.includes("perfume") || c.includes("skincare") || c.includes("lips") || mainSlug === "beauty") {
    return { label: "Volume / Pack", sizes: ["30ml", "50ml", "100ml", "200ml", "Standard", "Combo"] };
  }
  if (k.includes("mobile") || k.includes("phone") || k.includes("laptop") || k.includes("electronic") || c.includes("e_") || c.includes("m_")) {
    return { label: "Variant / Storage", sizes: ["64GB", "128GB", "256GB", "Standard", "Pro"] };
  }
  if (k.includes("kid") || k.includes("baby") || c.includes("k_")) return { label: "Kids Size", sizes: ["0-2Y", "2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"] };
  if (c.includes("saree")) return { label: "Saree Length", sizes: ["12 Haat", "12 Haat + Blouse", "Standard"] };
  if (k.includes("man") || k.includes("woman") || k.includes("fashion") || c.includes("shirt") || c.includes("dress") || c.includes("kurti") || c.includes("threepiece") || c.includes("panjabi") || k.includes("underwear") || c.includes("u_") || c.includes("f_") || k.includes("sport") || c.includes("sp_")) {
    return { label: "Clothing Size", sizes: ["S", "M", "L", "XL", "XXL", "Free Size"] };
  }
  return { label: "Size / Option", sizes: ["Small", "Medium", "Large", "Standard"] };
}

function comboItemPresetsFor(target: string): string[] {
  switch (target) {
    case "man": return ["Shirt", "T-Shirt", "Pant", "Panjabi", "Watch", "Belt", "Wallet", "Shoes", "Sunglass", "Perfume"];
    case "woman": return ["Three-Piece", "Saree", "Kurti", "Orna", "Hijab", "Bra", "Panty", "Sandal", "Handbag", "Jewellery", "Makeup"];
    case "kids": return ["Shirt/Top", "Pant", "Frock", "Shoes", "Cap", "Toy", "School Bag"];
    case "beauty": return ["Face Wash", "Serum", "Cream", "Lipstick", "Lotion", "Perfume"];
    case "couple": return ["Panjabi", "Saree", "Couple Watch", "Couple T-Shirt", "Perfume", "Gift Box"];
    case "electronics": return ["Smart Watch", "Earbuds", "Power Bank", "Charger", "Cable", "Phone Cover"];
    default: return ["Gift Box", "Watch", "Perfume", "Bag", "Shoes", "Chocolate"];
  }
}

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

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loaded, setLoaded] = useState(false);
  const [cats, setCats] = useState<MallCategoryNode[]>([]);
  const [mainCategoryId, setMainCategoryId] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [stock, setStock] = useState("");
  const [active, setActive] = useState(true);
  const [freeDelivery, setFreeDelivery] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const [isCombo, setIsCombo] = useState(false);
  const [comboTarget, setComboTarget] = useState("woman");
  const [comboItems, setComboItems] = useState<string[]>([]);
  const [customComboItem, setCustomComboItem] = useState("");

  const [wsEnabled, setWsEnabled] = useState(false);
  const [wholesaleOnly, setWholesaleOnly] = useState(false);
  const [wsPrice, setWsPrice] = useState("");
  const [wsMinQty, setWsMinQty] = useState("10");
  const [wsUnit, setWsUnit] = useState("pcs");
  const [tiers, setTiers] = useState<Tier[]>([]);

  const [variants, setVariants] = useState<Variant[]>([]);
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    (async () => {
      const [catRes, prodRes, varRes] = await Promise.all([
        fetch("/api/mall/categories").then((r) => (r.ok ? r.json() : { categories: [] })).catch(() => ({ categories: [] })),
        sb.from("mall_products").select("*").eq("id", id).maybeSingle(),
        sb.from("mall_product_variants").select("id,size,color,sku,price,stock").eq("product_id", id),
      ]);

      const catList: MallCategoryNode[] = Array.isArray(catRes.categories) ? catRes.categories : [];
      setCats(catList);

      if (prodRes.data) {
        const r = prodRes.data as Record<string, unknown>;
        setTitle(String(r.title ?? ""));
        setDesc(String(r.description ?? ""));
        setPrice(String(r.price ?? ""));
        setOldPrice(r.old_price ? String(r.old_price) : "");
        setStock(String(r.stock ?? 0));
        setActive(Boolean(r.active));
        setFreeDelivery(Boolean(r.free_delivery));

        const cid = String(r.category_id ?? "");
        setCategoryId(cid);
        const matched = catList.find((c) => c.slug === cid);
        setMainCategoryId(matched?.parentSlug ?? matched?.slug ?? cid);

        setImageUrls(Array.isArray(r.image_urls) ? (r.image_urls as string[]) : r.image_url ? [String(r.image_url)] : []);
        setIsCombo(Boolean(r.is_combo));
        setComboTarget(String(r.combo_target ?? "woman") || "woman");
        setComboItems(Array.isArray(r.combo_items) ? (r.combo_items as string[]) : []);

        const hasWs = Boolean(r.wholesale_only) || Number(r.wholesale_price ?? 0) > 0;
        setWsEnabled(hasWs);
        setWholesaleOnly(Boolean(r.wholesale_only));
        setWsPrice(r.wholesale_price ? String(r.wholesale_price) : "");
        setWsMinQty(String(r.wholesale_min_qty ?? 10));
        setWsUnit(String(r.wholesale_unit ?? "pcs"));
        setTiers(
          Array.isArray(r.wholesale_tiers)
            ? (r.wholesale_tiers as { min_qty: number; price: number }[]).map((t) => ({
                min_qty: String(t.min_qty),
                price: String(t.price),
              }))
            : []
        );
      }
      if (Array.isArray(varRes.data)) {
        setVariants(
          varRes.data.map((v) => ({
            id: v.id,
            size: v.size ?? "",
            color: v.color ?? "",
            sku: v.sku ?? "",
            price: String(v.price ?? ""),
            stock: String(v.stock ?? 0),
          }))
        );
      }
      setLoaded(true);
    })();
  }, [id]);

  const mainCategories = useMemo(() => cats.filter((c) => !c.parentSlug), [cats]);
  const subCategories = useMemo(() => cats.filter((c) => c.parentSlug === mainCategoryId), [cats, mainCategoryId]);
  const sizePreset = useMemo(() => sizePresetsFor(categoryId || mainCategoryId, mainCategoryId), [categoryId, mainCategoryId]);

  const selectedColors = useMemo(
    () => Array.from(new Set(variants.map((v) => v.color.trim()).filter(Boolean))),
    [variants]
  );
  const selectedSizes = useMemo(
    () => Array.from(new Set(variants.map((v) => v.size.trim()).filter(Boolean))),
    [variants]
  );

  const handleMainCatChange = (slug: string) => {
    setMainCategoryId(slug);
    const children = cats.filter((c) => c.parentSlug === slug);
    setCategoryId(children[0]?.slug ?? slug);
  };

  const handleUploadImages = async (files: FileList | null) => {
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

  const setImageColorTag = (url: string, color: string) => {
    const base = url.split("#c=")[0];
    const nextUrl = color ? `${base}#c=${color}` : base;
    if (typeof nextUrl === "string") { const safeUrl = nextUrl; setImageUrls((prev) => prev.map((u) => (u === url ? safeUrl : u))); }
    if (color && !selectedColors.includes(color)) {
      setVariants((prev) => [...prev, { size: "", color, sku: "", price: price || "0", stock: stock || "10" }]);
    }
  };

  const toggleQuickColor = (color: string) => {
    if (selectedColors.includes(color)) {
      const toRemove = variants.filter((v) => v.color.trim() === color && v.id).map((v) => v.id!);
      if (toRemove.length > 0) setRemovedVariantIds((prev) => [...prev, ...toRemove]);
      setVariants((prev) => prev.filter((v) => v.color.trim() !== color));
    } else {
      setVariants((prev) => [...prev, { size: selectedSizes[0] ?? "", color, sku: "", price: price || "0", stock: stock || "10" }]);
    }
  };

  const toggleQuickSize = (sz: string) => {
    if (selectedSizes.includes(sz)) {
      const toRemove = variants.filter((v) => v.size.trim() === sz && v.id).map((v) => v.id!);
      if (toRemove.length > 0) setRemovedVariantIds((prev) => [...prev, ...toRemove]);
      setVariants((prev) => prev.filter((v) => v.size.trim() !== sz));
    } else {
      setVariants((prev) => [...prev, { size: sz, color: selectedColors[0] ?? "", sku: "", price: price || "0", stock: stock || "10" }]);
    }
  };

  const toggleComboItem = (item: string) => {
    const clean = item.trim();
    if (!clean) return;
    setComboItems((prev) => (prev.includes(clean) ? prev.filter((x) => x !== clean) : [...prev, clean].slice(0, 12)));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    if (imageUrls.length === 0) { setMsg("Add at least 1 product image."); return; }
    setSaving(true);
    setMsg(null);

    const finalCatId = categoryId || mainCategoryId || null;
    const { error } = await sb.rpc("save_vendor_product", {
      p_id: id,
      p_title: title.trim(),
      p_description: desc.trim(),
      p_category_id: finalCatId,
      p_price: Number(price),
      p_old_price: oldPrice ? Number(oldPrice) : null,
      p_stock: Number(stock),
      p_image_urls: imageUrls,
      p_active: active,
      p_free_delivery: freeDelivery,
    });
    if (error) { setSaving(false); setMsg(error.message); return; }

    const { error: e2 } = await sb.from("mall_products").update({
      free_delivery: freeDelivery,
      is_combo: isCombo,
      combo_target: isCombo ? (comboTarget.trim() || null) : null,
      combo_items: isCombo ? comboItems : [],
      wholesale_only: wsEnabled && wholesaleOnly,
      wholesale_price: wsEnabled && wsPrice ? Number(wsPrice) : null,
      wholesale_min_qty: wsEnabled ? Number(wsMinQty) || 10 : null,
      wholesale_unit: wsEnabled ? wsUnit.trim() || "pcs" : null,
      wholesale_tiers: wsEnabled
        ? tiers.filter((t) => t.min_qty && t.price).map((t) => ({ min_qty: Number(t.min_qty), price: Number(t.price) }))
        : [],
    }).eq("id", id);

    if (e2) { setSaving(false); setMsg("Basic info saved, but combo/wholesale failed: " + e2.message); return; }

    for (const vid of removedVariantIds) await sb.from("mall_product_variants").delete().eq("id", vid);
    setRemovedVariantIds([]);

    for (const v of variants) {
      const row = {
        product_id: id,
        size: v.size.trim() || null,
        color: v.color.trim() || null,
        sku: v.sku.trim() || null,
        price: Number(v.price) || Number(price),
        stock: Number(v.stock) || 0,
      };
      const res = v.id
        ? await sb.from("mall_product_variants").update(row).eq("id", v.id)
        : await sb.from("mall_product_variants").insert(row);
      if (res.error) { setSaving(false); setMsg("Product saved, variant failed: " + res.error.message); return; }
    }

    setSaving(false);
    setMsg("Saved ✓ Product, images, categories, variants, combo & wholesale updated.");
  };

  return (
    <div className="min-h-screen bg-[#EAEDED] py-6 px-3 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-5 lg:p-6 border border-gray-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b pb-3">
          <Link href="/seller/products" className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-800 hover:text-[#007185]">
            <ArrowLeft className="h-4 w-4" /> Back to Products
          </Link>
          <h1 className="text-lg font-extrabold text-gray-900">Edit Product (Full Mall Panel)</h1>
        </div>

        {!loaded ? (
          <p className="text-sm text-gray-500 py-8 text-center">Loading product details…</p>
        ) : (
          <form onSubmit={save} className="space-y-5">
            <div className="rounded-xl border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-gray-900">Product Photos ({imageUrls.length}/8)</h2>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800 cursor-pointer hover:bg-emerald-100">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "Uploading…" : "Add Photos"}</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUploadImages(e.target.files)} />
                </label>
              </div>
              {imageUrls.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {imageUrls.map((url) => {
                    const currentTag = url.includes("#c=") ? url.split("#c=")[1] : "";
                    return (
                      <div key={url} className="rounded-lg border border-gray-200 bg-gray-50 overflow-hidden">
                        <div className="relative aspect-square">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt="" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setImageUrls((prev) => prev.filter((u) => u !== url))}
                            className="absolute right-1.5 top-1.5 rounded-full bg-black/75 p-1 text-white hover:bg-red-600 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <select
                          value={currentTag}
                          onChange={(e) => setImageColorTag(url, e.target.value)}
                          className="w-full border-t bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 outline-none"
                        >
                          <option value="">No color tag</option>
                          {COLOR_PRESETS.map((c) => <option key={c} value={c}>Tag: {c}</option>)}
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className={lbl}>Title *<input required value={title} onChange={(e) => setTitle(e.target.value)} className={inp} /></label>

              {mainCategories.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={lbl}>
                    Main Category *
                    <select value={mainCategoryId} onChange={(e) => handleMainCatChange(e.target.value)} className={inp}>
                      {mainCategories.map((c) => <option key={c.slug} value={c.slug}>{c.nameEn}</option>)}
                    </select>
                  </label>
                  <label className={lbl}>
                    Subcategory
                    <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inp}>
                      {subCategories.length === 0 ? (
                        <option value={mainCategoryId}>Same as Main Category</option>
                      ) : (
                        subCategories.map((c) => <option key={c.slug} value={c.slug}>{c.nameEn}</option>)
                      )}
                    </select>
                  </label>
                </div>
              )}

              <label className={lbl}>Description<textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} className={inp} /></label>

              <div className="grid grid-cols-3 gap-3">
                <label className={lbl}>Price (৳) *<input type="number" required value={price} onChange={(e) => setPrice(e.target.value)} className={inp} /></label>
                <label className={lbl}>Old price<input type="number" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} className={inp} /></label>
                <label className={lbl}>Stock *<input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} className={inp} /></label>
              </div>
              <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
                <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active (visible in shop)
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 cursor-pointer">
                <div>
                  <div className="text-sm font-extrabold text-emerald-950">Offer Free Delivery</div>
                  <div className="text-xs text-emerald-800">Customer pays \u09F30 delivery fee \u2022 Courier charge is deducted from your order payout (vendor_net_total)</div>
                </div>
                <input type="checkbox" checked={freeDelivery} onChange={(e) => setFreeDelivery(e.target.checked)} className="h-4 w-4 accent-emerald-700" />
              </label>
            </div>

            <div className="rounded-xl border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-gray-900">Colors, Sizes &amp; Variants</h2>
                <button
                  type="button"
                  onClick={() => setVariants([...variants, { size: "", color: "", sku: "", price: price || "0", stock: stock || "0" }])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Custom Row
                </button>
              </div>

              <div>
                <p className="text-[11px] font-bold text-gray-500 mb-1.5">Quick Colors</p>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_PRESETS.map((c) => {
                    const sel = selectedColors.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleQuickColor(c)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border cursor-pointer transition ${
                          sel ? "bg-[#00453E] text-white border-[#00453E]" : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        {sel && <Check className="h-3 w-3" />} {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-gray-500 mb-1.5">{sizePreset.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {sizePreset.sizes.map((sz) => {
                    const sel = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleQuickSize(sz)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border cursor-pointer transition ${
                          sel ? "bg-amber-400 text-gray-950 border-amber-500" : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        {sel && <Check className="h-3 w-3" />} {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {variants.length === 0 ? (
                <p className="text-xs text-gray-500">No variants — single product. Tap quick chips above or Add Custom Row.</p>
              ) : (
                <div className="space-y-2 pt-2 border-t">
                  {variants.map((v, i) => (
                    <div key={i} className="grid grid-cols-6 gap-2 items-end">
                      <label className={lbl}>Size<input value={v.size} onChange={(e) => setVariants(variants.map((x, j) => j === i ? { ...x, size: e.target.value } : x))} className={inp} /></label>
                      <label className={lbl}>Color<input value={v.color} onChange={(e) => setVariants(variants.map((x, j) => j === i ? { ...x, color: e.target.value } : x))} className={inp} /></label>
                      <label className={lbl}>SKU<input value={v.sku} onChange={(e) => setVariants(variants.map((x, j) => j === i ? { ...x, sku: e.target.value } : x))} className={inp} /></label>
                      <label className={lbl}>Price<input type="number" value={v.price} onChange={(e) => setVariants(variants.map((x, j) => j === i ? { ...x, price: e.target.value } : x))} className={inp} /></label>
                      <label className={lbl}>Stock<input type="number" min={0} value={v.stock} onChange={(e) => setVariants(variants.map((x, j) => j === i ? { ...x, stock: e.target.value } : x))} className={inp} /></label>
                      <button
                        type="button"
                        aria-label="Remove variant"
                        onClick={() => {
                          if (v.id) setRemovedVariantIds([...removedVariantIds, v.id]);
                          setVariants(variants.filter((_, j) => j !== i));
                        }}
                        className="pb-2 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 p-4 space-y-3">
              <label className="flex items-center gap-2 text-sm font-extrabold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCombo}
                  onChange={(e) => {
                    setIsCombo(e.target.checked);
                    if (e.target.checked && cats.some((c) => c.slug === "combo")) {
                      setMainCategoryId("combo");
                      setCategoryId("combo");
                    }
                  }}
                />
                Combo Package (Bundle Deal)
              </label>

              {isCombo && (
                <div className="space-y-3 pt-1">
                  <div>
                    <p className="text-[11px] font-bold text-gray-500 mb-1.5">Combo Target</p>
                    <div className="flex flex-wrap gap-1.5">
                      {COMBO_TARGETS.map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => setComboTarget(t.key)}
                          className={`rounded-full px-3 py-1 text-xs font-bold border cursor-pointer ${
                            comboTarget === t.key ? "bg-purple-700 text-white border-purple-700" : "bg-gray-50 text-gray-700 border-gray-200"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-gray-500 mb-1.5">Included Combo Items ({comboItems.length}/12)</p>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {comboItemPresetsFor(comboTarget).map((item) => {
                        const sel = comboItems.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleComboItem(item)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                              sel ? "bg-emerald-700 text-white border-emerald-700" : "bg-gray-50 text-gray-700 border-gray-200"
                            }`}
                          >
                            {sel ? "✓ " : "+ "}{item}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={customComboItem}
                        onChange={(e) => setCustomComboItem(e.target.value)}
                        placeholder="Add custom combo item…"
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => { toggleComboItem(customComboItem); setCustomComboItem(""); }}
                        className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 space-y-3">
              <label className="flex items-center gap-2 text-sm font-extrabold text-emerald-950 cursor-pointer">
                <input type="checkbox" checked={wsEnabled} onChange={(e) => setWsEnabled(e.target.checked)} />
                Enable Wholesale (Factory Bulk Orders)
              </label>

              {wsEnabled && (
                <>
                  <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                    <input type="checkbox" checked={wholesaleOnly} onChange={(e) => setWholesaleOnly(e.target.checked)} />
                    Wholesale Only (Hide from retail Mall)
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className={lbl}>Wholesale price /unit<input type="number" value={wsPrice} onChange={(e) => setWsPrice(e.target.value)} className={inp} /></label>
                    <label className={lbl}>MOQ (min qty)<input type="number" min={2} value={wsMinQty} onChange={(e) => setWsMinQty(e.target.value)} className={inp} /></label>
                    <label className={lbl}>Unit<input value={wsUnit} onChange={(e) => setWsUnit(e.target.value)} className={inp} /></label>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-gray-700">Bulk tier pricing</span>
                    <button type="button" onClick={() => setTiers([...tiers, { min_qty: "", price: "" }])} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 cursor-pointer">
                      <Plus className="h-4 w-4" /> Add tier
                    </button>
                  </div>
                  {tiers.map((t, i) => (
                    <div key={i} className="grid grid-cols-3 gap-2 items-end">
                      <label className={lbl}>Min qty<input type="number" value={t.min_qty} onChange={(e) => setTiers(tiers.map((x, j) => j === i ? { ...x, min_qty: e.target.value } : x))} className={inp} /></label>
                      <label className={lbl}>Price /unit<input type="number" value={t.price} onChange={(e) => setTiers(tiers.map((x, j) => j === i ? { ...x, price: e.target.value } : x))} className={inp} /></label>
                      <button type="button" aria-label="Remove tier" onClick={() => setTiers(tiers.filter((_, j) => j !== i))} className="pb-2 text-red-600 cursor-pointer"><Trash2 className="h-5 w-5" /></button>
                    </div>
                  ))}
                </>
              )}
            </div>

            {msg && <p className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm font-semibold text-emerald-800">{msg}</p>}
            <button disabled={saving || uploading} className="rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] px-6 py-2.5 text-sm font-bold text-gray-900 disabled:opacity-60 cursor-pointer">
              {saving ? "Saving…" : "Save All Changes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}