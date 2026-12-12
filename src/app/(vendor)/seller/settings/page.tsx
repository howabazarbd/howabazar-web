"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { BD_DISTRICTS, BD_DIVISIONS, KUSHTIA_UPAZILAS, districtsForDivision, divisionForDistrict } from "@/core/config/regions";

export default function SellerSettingsPage() {
  const [storeName, setStoreName] = useState("");
  const [desc, setDesc] = useState("");
  const [division, setDivision] = useState("Khulna");
  const [district, setDistrict] = useState("Kushtia");
  const [upazila, setUpazila] = useState("Kushtia Sadar");
  const [cat, setCat] = useState("fashion");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("my_vendor").then(({ data }) => {
      const v = Array.isArray(data) ? (data[0] as { store_name?: string; description?: string; upazila?: string; district?: string; primary_category?: string } | undefined) : null;
      if (v) {
        setStoreName(v.store_name ?? "");
        setDesc(v.description ?? "");
        const canonical = (name?: string) =>
          BD_DISTRICTS.find(
            (d) => d.en.toLowerCase() === name?.trim().toLowerCase() || d.bn === name?.trim()
          )?.en;
        const savedDistrict = canonical(v.district) ?? canonical(v.upazila) ?? "Kushtia";
        setDistrict(savedDistrict);
        setDivision(divisionForDistrict(savedDistrict)?.en ?? "Khulna");
        if (
          v.upazila &&
          v.upazila !== "Outside Kushtia" &&
          (savedDistrict !== "Kushtia" || KUSHTIA_UPAZILAS.some((u) => u.nameEn === v.upazila))
        )
          setUpazila(v.upazila);
        else setUpazila(savedDistrict === "Kushtia" ? "Kushtia Sadar" : savedDistrict);
        if (v.primary_category) setCat(v.primary_category);
      }
    });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { error } = await sb.rpc("vendor_update_store_v2", {
      p_store_name: storeName.trim(),
      p_description: desc.trim(),
      p_logo_url: null,
      p_banner_url: null,
      p_upazila: upazila.trim() || district,
      p_union_name: null,
      p_district: district,
      p_primary_category: cat,
    });
    setMsg(error ? error.message : "Store settings saved!");
  };

  return (
    <div className="min-h-screen bg-[#EAEDED] py-6 px-4 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-white p-4 border border-gray-200">
          <Link href="/seller/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-lg font-extrabold text-gray-900">Store Settings</h1>
        </div>

        <form onSubmit={save} className="rounded-xl bg-white p-5 border border-gray-200 space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Store Name</label>
            <input required value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full rounded border px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-xs font-bold text-gray-700 mb-1">Division</label>
              <select value={division} onChange={(e) => { const nextDistrict = districtsForDivision(e.target.value)[0]?.en ?? district; setDivision(e.target.value); setDistrict(nextDistrict); setUpazila(nextDistrict === "Kushtia" ? "Kushtia Sadar" : nextDistrict); }} className="w-full min-w-0 rounded border px-3 py-2 text-sm">
                {BD_DIVISIONS.map((d) => <option key={d.slug} value={d.en}>{d.en} ({d.bn})</option>)}
              </select>
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-bold text-gray-700 mb-1">District</label>
              <select value={district} onChange={(e) => { setDistrict(e.target.value); setUpazila(e.target.value === "Kushtia" ? "Kushtia Sadar" : e.target.value); }} className="w-full min-w-0 rounded border px-3 py-2 text-sm">
                {districtsForDivision(division).map((d) => <option key={d.en} value={d.en}>{d.en} ({d.bn})</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-xs font-bold text-gray-700 mb-1">Upazila</label>
              {district === "Kushtia" ? (
                <select value={upazila} onChange={(e) => setUpazila(e.target.value)} className="w-full min-w-0 rounded border px-3 py-2 text-sm">
                  {KUSHTIA_UPAZILAS.map((u) => <option key={u.id} value={u.nameEn}>{u.nameEn}</option>)}
                </select>
              ) : (
                <input value={upazila} onChange={(e) => setUpazila(e.target.value)} placeholder="Upazila / Area" className="w-full min-w-0 rounded border px-3 py-2 text-sm" />
              )}
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-bold text-gray-700 mb-1">Primary Category</label>
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full min-w-0 rounded border px-3 py-2 text-sm capitalize">
                {["fashion", "electronics", "mobile", "home", "beauty", "jewellery", "bags", "grocery", "kids", "sports", "gifts", "others"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">About Your Store</label>
            <textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded border px-3 py-2 text-sm" />
          </div>
          {msg && <p className="text-xs font-bold text-[#007185]">{msg}</p>}
          <button type="submit" className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] py-2.5 text-sm font-bold text-gray-900">Save Settings</button>
        </form>
      </div>
    </div>
  );
}