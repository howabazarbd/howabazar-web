"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Store, CheckCircle2, FileText, Upload, ShieldCheck, Wallet } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { KUSHTIA_UPAZILAS } from "@/core/config/regions";

const CATS = ["fashion", "electronics", "mobile", "home", "beauty", "jewellery", "bags", "grocery", "kids", "sports", "gifts", "others"];

async function compressKycWebP(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b ?? file), "image/webp", 0.85);
  });
}

export default function SellerOnboardingPage() {
  const [vendor, setVendor] = useState<{ id: string; store_name: string; status: string } | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [upazila, setUpazila] = useState("Kushtia Sadar");
  const [category, setCategory] = useState("fashion");
  const [nid, setNid] = useState("");
  const [nidFrontPath, setNidFrontPath] = useState<string | null>(null);
  const [nidFrontPreview, setNidFrontPreview] = useState<string | null>(null);
  const [nidBackPath, setNidBackPath] = useState<string | null>(null);
  const [nidBackPreview, setNidBackPreview] = useState<string | null>(null);
  const [tradeLic, setTradeLic] = useState("");
  const [tradeLicPath, setTradeLicPath] = useState<string | null>(null);
  const [payoutMethod, setPayoutMethod] = useState<"bkash" | "nagad" | "bank">("bkash");
  const [payoutAccount, setPayoutAccount] = useState("");
  const [desc, setDesc] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("my_vendor").then(({ data }) => {
      if (Array.isArray(data) && data[0]) setVendor(data[0] as { id: string; store_name: string; status: string });
    });
  }, []);

  const uploadKycDoc = async (field: "nid_front" | "nid_back" | "trade", file: File | null) => {
    if (!file) return;
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data: auth } = await sb.auth.getUser();
    const uid = auth.user?.id;
    if (!uid) {
      setMsg("Please sign in first to upload verification documents.");
      return;
    }

    setUploadingField(field);
    setMsg(null);
    const previewUrl = URL.createObjectURL(file);
    const webp = await compressKycWebP(file);
    const path = `${uid}/${field}_${Date.now()}.webp`;

    const { error } = await sb.storage.from("mall-vendor-kyc").upload(path, webp, {
      contentType: "image/webp",
      upsert: true,
    });

    setUploadingField(null);
    if (error) {
      setMsg(error.message);
      return;
    }
    if (field === "nid_front") {
      setNidFrontPath(path);
      setNidFrontPreview(previewUrl);
    } else if (field === "nid_back") {
      setNidBackPath(path);
      setNidBackPreview(previewUrl);
    } else {
      setTradeLicPath(path);
    }
  };

  const apply = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    if (nid.trim().length < 10) {
      setMsg("Please enter a valid 10, 13, or 17 digit NID number.");
      return;
    }
    if (!nidFrontPath || !nidBackPath) {
      setMsg("Please upload both NID Front and NID Back photos (Daraz KYC Standard).");
      return;
    }

    setBusy(true);
    setMsg(null);
    const { error } = await sb.rpc("apply_as_vendor", {
      p_store_name: name.trim(),
      p_phone: phone.trim(),
      p_description: desc.trim(),
    });
    if (error) {
      setMsg(error.message);
      setBusy(false);
      return;
    }

    await sb.rpc("vendor_set_location_category", {
      p_upazila: upazila,
      p_union_name: null,
      p_district: upazila === "Outside Kushtia" ? "Dhaka" : "Kushtia",
      p_primary_category: category,
      p_latitude: null,
      p_longitude: null,
    });

    const { error: kycErr } = await sb.rpc("vendor_submit_kyc_v2", {
      p_nid_number: nid.trim(),
      p_nid_front_path: nidFrontPath,
      p_nid_back_path: nidBackPath,
      p_trade_license_no: tradeLic.trim() || null,
      p_trade_license_path: tradeLicPath,
      p_payout_method: payoutMethod,
      p_payout_account: payoutAccount.trim() || phone.trim(),
    });

    setBusy(false);
    if (kycErr) {
      setMsg(kycErr.message);
      return;
    }
    setVendor({ id: "pending", store_name: name.trim(), status: "pending" });
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] py-8 px-4">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 lg:p-8 border border-gray-200 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#F85606]"><Store className="h-6 w-6" /></div>
          <div>
            <h1 className="text-2xl font-black text-gray-900">HowaMall Seller Center</h1>
            <p className="text-xs text-gray-500">Daraz-Standard Verified Onboarding • Kushtia &amp; All 64 Districts</p>
          </div>
        </div>

        {vendor?.status === "approved" ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              <span>Store Approved: {vendor.store_name} (ID: HB-VND-{vendor.id.replace(/-/g, "").slice(0, 6).toUpperCase()})</span>
            </div>
            <Link href="/seller/dashboard" className="block w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-3 text-center text-sm font-bold text-gray-900">
              Open Seller Dashboard
            </Link>
          </div>
        ) : vendor ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 space-y-2">
            <div className="text-sm font-extrabold text-amber-900">⏳ Application Under Review ({vendor.store_name})</div>
            <p className="text-xs text-amber-800">Status: <strong>{vendor.status.toUpperCase()}</strong>. Our Admin team is verifying your NID &amp; store documents. You will get an instant notification once approved!</p>
          </div>
        ) : (
          <form onSubmit={apply} className="space-y-4">
            {/* Step 1: Store Info */}
            <div className="space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">1. Store Details</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Store Name *" className="w-full rounded-lg border px-3 py-2.5 text-sm" />
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Verified Mobile (01XXXXXXXXX) *" className="w-full rounded-lg border px-3 py-2.5 text-sm" />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border px-3 py-2.5 text-sm capitalize">
                  {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={upazila} onChange={(e) => setUpazila(e.target.value)} className="w-full rounded-lg border px-3 py-2.5 text-sm">
                  {KUSHTIA_UPAZILAS.map((u) => <option key={u.id} value={u.nameEn}>{u.nameEn}</option>)}
                  <option value="Outside Kushtia">Outside Kushtia (Other BD)</option>
                </select>
              </div>
            </div>

            {/* Step 2: Daraz KYC NID Front & Back Photos */}
            <div className="rounded-xl bg-gray-50 p-4 border space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                  <FileText className="h-4 w-4 text-[#00453E]" /> 2. Identity Verification (NID Required)
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="h-3 w-3" /> Private Encrypted
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                <input required value={nid} onChange={(e) => setNid(e.target.value)} placeholder="NID Number (10/13/17 digits) *" className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
                <input value={tradeLic} onChange={(e) => setTradeLic(e.target.value)} placeholder="Trade License No. (optional)" className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5">
                <label className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-3 text-center cursor-pointer transition ${nidFrontPath ? "border-emerald-500 bg-emerald-50/40" : "border-gray-300 bg-white hover:bg-gray-50"}`}>
                  {nidFrontPreview ? (
                    <img src={nidFrontPreview} alt="NID Front" className="h-14 w-full object-cover rounded mb-1" />
                  ) : (
                    <Upload className="h-5 w-5 text-[#00453E] mb-1" />
                  )}
                  <span className="text-[11px] font-bold text-gray-800">
                    {uploadingField === "nid_front" ? "Uploading..." : nidFrontPath ? "✓ NID Front" : "NID Front Photo *"}
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadKycDoc("nid_front", e.target.files?.[0] ?? null)} />
                </label>

                <label className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-3 text-center cursor-pointer transition ${nidBackPath ? "border-emerald-500 bg-emerald-50/40" : "border-gray-300 bg-white hover:bg-gray-50"}`}>
                  {nidBackPreview ? (
                    <img src={nidBackPreview} alt="NID Back" className="h-14 w-full object-cover rounded mb-1" />
                  ) : (
                    <Upload className="h-5 w-5 text-[#00453E] mb-1" />
                  )}
                  <span className="text-[11px] font-bold text-gray-800">
                    {uploadingField === "nid_back" ? "Uploading..." : nidBackPath ? "✓ NID Back" : "NID Back Photo *"}
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadKycDoc("nid_back", e.target.files?.[0] ?? null)} />
                </label>

                <label className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-3 text-center cursor-pointer transition ${tradeLicPath ? "border-emerald-500 bg-emerald-50/40" : "border-gray-300 bg-white hover:bg-gray-50"}`}>
                  <Upload className="h-5 w-5 text-gray-500 mb-1" />
                  <span className="text-[11px] font-bold text-gray-700">
                    {uploadingField === "trade" ? "Uploading..." : tradeLicPath ? "✓ Trade License" : "Trade License (Opt)"}
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadKycDoc("trade", e.target.files?.[0] ?? null)} />
                </label>
              </div>
            </div>

            {/* Step 3: Payout Account */}
            <div className="rounded-xl bg-gray-50 p-4 border space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                <Wallet className="h-4 w-4 text-[#F85606]" /> 3. Payout Account (For Earnings Withdrawal)
              </div>
              <div className="grid sm:grid-cols-3 gap-2.5">
                <select value={payoutMethod} onChange={(e) => setPayoutMethod(e.target.value as "bkash" | "nagad" | "bank")} className="rounded-lg border bg-white px-3 py-2 text-xs font-semibold">
                  <option value="bkash">bKash Personal/Merchant</option>
                  <option value="nagad">Nagad Account</option>
                  <option value="bank">Bank Account</option>
                </select>
                <input required value={payoutAccount} onChange={(e) => setPayoutAccount(e.target.value)} placeholder="Account / Wallet Number *" className="sm:col-span-2 rounded-lg border bg-white px-3 py-2 text-xs" />
              </div>
            </div>

            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Describe what you sell (optional)" rows={2} className="w-full rounded-lg border px-3 py-2 text-sm" />
            {msg && <p className="text-xs font-bold text-brand-red">{msg}</p>}
            <button type="submit" disabled={busy || uploadingField !== null} className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-3 text-sm font-bold text-gray-900 disabled:opacity-50">
              {busy ? "Submitting..." : "Submit Application & KYC for Approval"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}