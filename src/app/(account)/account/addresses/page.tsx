"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, Plus, Trash2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { AddressSchema } from "@/core/security/validators";
import { BD_DIVISIONS, districtsForDivision } from "@/core/config/regions";
import { useTranslation } from "@/core/i18n/useTranslation";
import { LocationCascadeFields } from "@/components/common/LocationCascadeFields";

interface AddrRow {
  id: string;
  full_name: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  address_line: string;
  is_default: boolean;
}

export default function AddressesPage() {
  const { lang, pick } = useTranslation();
  const [list, setList] = useState<AddrRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", phone: "", division: "Khulna", district: "Kushtia", area: "", addressLine: "" });

  const load = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) { setLoading(false); return; }
    const { data } = await sb.from("mall_addresses").select("*").order("is_default", { ascending: false }).order("created_at", { ascending: false });
    if (Array.isArray(data)) setList(data as AddrRow[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = AddressSchema.safeParse(form);
    if (!parsed.success) { setErr(parsed.error.issues[0]?.message ?? "Invalid address"); return; }
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { error } = await sb.from("mall_addresses").insert({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      division: parsed.data.division,
      district: parsed.data.district,
      area: parsed.data.area,
      address_line: parsed.data.addressLine,
      postal_code: null,
    });
    if (error) { setErr(error.message); return; }
    setOpen(false);
    setErr(null);
    setForm({ fullName: "", phone: "", division: "Khulna", district: "Kushtia", area: "", addressLine: "" });
    load();
  };

  const setDefault = async (id: string) => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.rpc("set_default_address", { p_id: id });
    load();
  };

  const del = async (id: string) => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.from("mall_addresses").delete().eq("id", id);
    load();
  };

  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-4 space-y-3">
      <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border">
        <div className="flex items-center gap-2">
          <Link href="/account" className="p-1 rounded hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-lg font-extrabold text-gray-900">{pick("Address Book", "আমার ঠিকানা")}</h1>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 rounded-lg bg-brand-red px-3 py-1.5 text-xs font-bold text-white">
          <Plus className="h-4 w-4" /> {pick("Add", "যোগ করুন")}
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 border">Loading...</div>
      ) : list.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500 border">
          {pick("No saved addresses yet.", "এখনো কোনো ঠিকানা যোগ করা হয়নি।")}
        </div>
      ) : (
        list.map((a) => (
          <div key={a.id} className={`rounded-xl bg-white p-4 border ${a.is_default ? "border-brand-red/50" : "border-gray-200"}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-sm text-gray-900">
                <MapPin className="h-4 w-4 text-brand-red" />
                <span>{a.full_name} • {a.phone}</span>
              </div>
              {a.is_default && <span className="rounded bg-brand-redSoft px-2 py-0.5 text-[10px] font-extrabold text-brand-red">DEFAULT</span>}
            </div>
            <p className="mt-1 pl-5 text-xs text-gray-600">{a.address_line}, {a.area}, {a.district}, {a.division}</p>
            <div className="mt-3 flex items-center justify-between border-t pt-2 text-xs">
              {!a.is_default ? (
                <button type="button" onClick={() => setDefault(a.id)} className="font-bold text-blue-600">Set as Default</button>
              ) : (
                <span className="text-emerald-600 font-semibold">Default shipping address</span>
              )}
              <button type="button" onClick={() => del(a.id)} className="inline-flex items-center gap-1 text-gray-500 hover:text-brand-red"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
            </div>
          </div>
        ))
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 overflow-y-auto">
          <form onSubmit={save} className="w-full min-w-0 max-w-md max-h-full overflow-y-auto rounded-xl bg-white p-4 sm:p-5 space-y-3">
            <div className="flex justify-between border-b pb-2"><h3 className="font-bold">Add Shipping Address</h3><button type="button" onClick={() => setOpen(false)} className="text-xs font-bold text-gray-500">Close</button></div>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Recipient's Name *" className="w-full rounded border px-3 py-2 text-sm" />
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone (01XXXXXXXXX) *" className="w-full rounded border px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value, district: districtsForDivision(e.target.value)[0]?.en ?? form.district, area: "" })} className="w-full min-w-0 rounded border px-2 py-2 text-sm">
                {BD_DIVISIONS.map((d) => <option key={d.slug} value={d.en}>{d.en}</option>)}
              </select>
              <select required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value, area: "" })} className="w-full min-w-0 rounded border px-2 py-2 text-sm">
                {districtsForDivision(form.division).map((d) => <option key={d.en} value={d.en}>{lang === "bn" ? d.bn : d.en}</option>)}
              </select>
            </div>
            <LocationCascadeFields district={form.district} area={form.area} onAreaChange={(area) => setForm((f) => ({ ...f, area }))} selectClassName="w-full min-w-0 rounded border px-2 py-2 text-sm" inputClassName="w-full rounded border px-3 py-2 text-sm" areaPlaceholder="Area / Thana *" />
            <input required value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} placeholder="House / road / village *" className="w-full rounded border px-3 py-2 text-sm" />
            {err && <p className="text-xs text-brand-red font-semibold">{err}</p>}
            <button type="submit" className="w-full rounded-lg bg-brand-red py-2.5 text-sm font-bold text-white">Save</button>
          </form>
        </div>
      )}
    </div>
  );
}