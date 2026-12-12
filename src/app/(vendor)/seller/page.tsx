"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Store, CheckCircle2, FileText, Upload, ShieldCheck, Wallet, RotateCw, X, LogIn } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { BD_DIVISIONS, KUSHTIA_UPAZILAS, districtsForDivision } from "@/core/config/regions";

const CATS = ["fashion", "electronics", "mobile", "home", "beauty", "jewellery", "bags", "grocery", "kids", "sports", "gifts", "others"];

type DocField = "nid_front" | "nid_back" | "trade";

async function cropRotateAndCompressWebP(
  file: File,
  rotationDeg: number,
  crop: { left: number; top: number; right: number; bottom: number }
): Promise<{ blob: Blob; previewUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const rotCanvas = document.createElement("canvas");
  const swap = rotationDeg % 180 !== 0;
  rotCanvas.width = swap ? bitmap.height : bitmap.width;
  rotCanvas.height = swap ? bitmap.width : bitmap.height;
  const rctx = rotCanvas.getContext("2d");
  if (rctx) {
    rctx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
    rctx.rotate((rotationDeg * Math.PI) / 180);
    rctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  }

  const sx = Math.max(0, Math.round(crop.left * rotCanvas.width));
  const sy = Math.max(0, Math.round(crop.top * rotCanvas.height));
  const sw = Math.max(10, Math.round((crop.right - crop.left) * rotCanvas.width));
  const sh = Math.max(10, Math.round((crop.bottom - crop.top) * rotCanvas.height));

  const scale = Math.min(1, 1280 / Math.max(sw, sh));
  const outCanvas = document.createElement("canvas");
  outCanvas.width = Math.round(sw * scale);
  outCanvas.height = Math.round(sh * scale);
  const octx = outCanvas.getContext("2d");
  octx?.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, outCanvas.width, outCanvas.height);

  const blob: Blob = await new Promise((resolve) => {
    outCanvas.toBlob((b) => resolve(b ?? file), "image/webp", 0.85);
  });
  return { blob, previewUrl: URL.createObjectURL(blob) };
}

export default function SellerOnboardingPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [vendor, setVendor] = useState<{ id: string; store_name: string; status: string } | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [division, setDivision] = useState("Khulna");
  const [district, setDistrict] = useState("Kushtia");
  const [upazila, setUpazila] = useState("Kushtia Sadar");
  const [category, setCategory] = useState("fashion");
  const [nid, setNid] = useState("");
  const [nidFrontPath, setNidFrontPath] = useState<string | null>(null);
  const [nidFrontPreview, setNidFrontPreview] = useState<string | null>(null);
  const [nidBackPath, setNidBackPath] = useState<string | null>(null);
  const [nidBackPreview, setNidBackPreview] = useState<string | null>(null);
  const [tradeLic, setTradeLic] = useState("");
  const [tradeLicPath, setTradeLicPath] = useState<string | null>(null);
  const [tradeLicPreview, setTradeLicPreview] = useState<string | null>(null);
  const [payoutMethod, setPayoutMethod] = useState<"bkash" | "nagad" | "bank">("bkash");
  const [payoutAccount, setPayoutAccount] = useState("");
  const [desc, setDesc] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Crop & Rotate Modal State
  const [cropTask, setCropTask] = useState<{ field: DocField; file: File; url: string } | null>(null);
  const [rotation, setRotation] = useState(0);
  const [cropPreset, setCropPreset] = useState<"full" | "id" | "square">("id");
  const [zoomImg, setZoomImg] = useState<string | null>(null);
  const dragBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setAuthChecked(true);
      return;
    }
    sb.auth.getUser().then(({ data }: { data: { user: { id: string } | null } }) => {
      setUserId(data.user?.id ?? null);
      setAuthChecked(true);
    });
    sb.rpc("my_vendor").then(({ data }: { data: unknown }) => {
      if (Array.isArray(data) && data[0]) setVendor(data[0] as { id: string; store_name: string; status: string });
    });
  }, []);

  const openCropModal = (field: DocField, file: File | null) => {
    if (!file) return;
    if (!userId) {
      setMsg("Please sign in first to upload verification documents.");
      return;
    }
    setRotation(0);
    setCropPreset(field === "trade" ? "full" : "id");
    setCropTask({ field, file, url: URL.createObjectURL(file) });
  };

  const getCropRect = (preset: "full" | "id" | "square") => {
    if (preset === "id") return { left: 0.05, top: 0.18, right: 0.95, bottom: 0.82 };
    if (preset === "square") return { left: 0.12, top: 0.12, right: 0.88, bottom: 0.88 };
    return { left: 0.01, top: 0.01, right: 0.99, bottom: 0.99 };
  };

  const confirmCropAndUpload = async () => {
    if (!cropTask || !userId) return;
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { field, file, url } = cropTask;
    setCropTask(null);
    URL.revokeObjectURL(url);

    setUploadingField(field);
    setMsg(null);
    try {
      const { blob, previewUrl } = await cropRotateAndCompressWebP(file, rotation, getCropRect(cropPreset));
      const path = `${userId}/${field}_${crypto.randomUUID()}.webp`;
      const { error } = await sb.storage.from("mall-vendor-kyc").upload(path, blob, {
        contentType: "image/webp",
        upsert: false,
      });
      if (error) {
        setMsg(error.message);
        setUploadingField(null);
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
        setTradeLicPreview(previewUrl);
      }
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingField(null);
    }
  };

  const clearDoc = (field: DocField) => {
    if (field === "nid_front") { setNidFrontPath(null); setNidFrontPreview(null); }
    else if (field === "nid_back") { setNidBackPath(null); setNidBackPreview(null); }
    else { setTradeLicPath(null); setTradeLicPreview(null); }
  };

  const apply = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb || !userId) {
      setMsg("Please sign in first.");
      return;
    }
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
      p_upazila: upazila.trim() || district,
      p_union_name: null,
      p_district: district,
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

  const activeCrop = getCropRect(cropPreset);

  return (
    <div className="min-h-screen bg-[#F5F6F8] py-8 px-4">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 lg:p-8 border border-gray-200 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#F85606]"><Store className="h-6 w-6" /></div>
          <div>
            <h1 className="text-2xl font-black text-gray-900">HowaMall Seller Center</h1>
            <p className="text-xs text-gray-500">Daraz-Standard Verified Onboarding • Crop &amp; Encrypted KYC</p>
          </div>
        </div>

        {authChecked && !userId ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center space-y-3">
            <p className="text-sm font-bold text-gray-900">Sign in required to open your HowaMall Store</p>
            <p className="text-xs text-gray-600">Please sign in with your Google or email account first to upload NID verification documents.</p>
            <Link
              href="/login?next=/seller"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-zinc-800"
            >
              <LogIn className="h-4 w-4" /> Sign In to Apply
            </Link>
          </div>
        ) : vendor?.status === "approved" ? (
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
            <p className="text-xs text-amber-800">Status: <strong>{vendor.status.toUpperCase()}</strong>. Our Admin team is verifying your NID &amp; store documents.</p>
          </div>
        ) : (
          <form onSubmit={apply} className="space-y-4">
            <div className="space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">1. Store Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Store Name *" className="w-full rounded-lg border px-3 py-2.5 text-sm" />
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Verified Mobile (01XXXXXXXXX) *" className="w-full rounded-lg border px-3 py-2.5 text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={division} onChange={(e) => { const nextDistrict = districtsForDivision(e.target.value)[0]?.en ?? district; setDivision(e.target.value); setDistrict(nextDistrict); setUpazila(nextDistrict === "Kushtia" ? "Kushtia Sadar" : nextDistrict); }} className="w-full rounded-lg border px-3 py-2.5 text-sm">
                  {BD_DIVISIONS.map((d) => <option key={d.slug} value={d.en}>{d.en} ({d.bn})</option>)}
                </select>
                <select value={district} onChange={(e) => { setDistrict(e.target.value); setUpazila(e.target.value === "Kushtia" ? "Kushtia Sadar" : e.target.value); }} className="w-full rounded-lg border px-3 py-2.5 text-sm">
                  {districtsForDivision(division).map((d) => <option key={d.en} value={d.en}>{d.en} ({d.bn})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border px-3 py-2.5 text-sm capitalize">
                  {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {district === "Kushtia" ? (
                  <select value={upazila} onChange={(e) => setUpazila(e.target.value)} className="w-full rounded-lg border px-3 py-2.5 text-sm">
                    {KUSHTIA_UPAZILAS.map((u) => <option key={u.id} value={u.nameEn}>{u.nameEn}</option>)}
                  </select>
                ) : (
                  <input value={upazila} onChange={(e) => setUpazila(e.target.value)} placeholder="Upazila / Area *" className="w-full rounded-lg border px-3 py-2.5 text-sm" />
                )}
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 border space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                  <FileText className="h-4 w-4 text-[#00453E]" /> 2. Identity Verification (Crop &amp; Preview)
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="h-3 w-3" /> Private Encrypted
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input required value={nid} onChange={(e) => setNid(e.target.value)} placeholder="NID Number (10/13/17 digits) *" className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
                <input value={tradeLic} onChange={(e) => setTradeLic(e.target.value)} placeholder="Trade License No. (optional)" className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { field: "nid_front" as const, label: "NID Front Photo *", path: nidFrontPath, preview: nidFrontPreview },
                  { field: "nid_back" as const, label: "NID Back Photo *", path: nidBackPath, preview: nidBackPreview },
                  { field: "trade" as const, label: "Trade License (Opt)", path: tradeLicPath, preview: tradeLicPreview },
                ].map((doc) => (
                  <div key={doc.field} className={`relative rounded-lg border-2 border-dashed p-2.5 text-center transition ${doc.path ? "border-emerald-500 bg-emerald-50/40" : "border-gray-300 bg-white hover:bg-gray-50"}`}>
                    {doc.preview ? (
                      <div className="space-y-1.5">
                        <div className="relative h-20 w-full">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={doc.preview} alt={doc.label} onClick={() => setZoomImg(doc.preview)} className="h-20 w-full object-cover rounded cursor-pointer" />
                          <button type="button" onClick={() => clearDoc(doc.field)} className="absolute -top-1.5 -right-1.5 rounded-full bg-black/80 p-1 text-white">
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="block text-[11px] font-bold text-emerald-700">✓ {doc.label.replace(" *", "")}</span>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center h-24 cursor-pointer">
                        <Upload className="h-5 w-5 text-[#00453E] mb-1" />
                        <span className="text-[11px] font-bold text-gray-800">
                          {uploadingField === doc.field ? "Uploading..." : doc.label}
                        </span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => { openCropModal(doc.field, e.target.files?.[0] ?? null); e.target.value = ""; }} />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 border space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                <Wallet className="h-4 w-4 text-[#F85606]" /> 3. Payout Account (For Earnings Withdrawal)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
            <button type="submit" disabled={busy || uploadingField !== null} className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-3 text-sm font-bold text-gray-900 disabled:opacity-50 cursor-pointer">
              {busy ? "Submitting..." : "Submit Application & KYC for Approval"}
            </button>
          </form>
        )}
      </div>

      {/* Built-in Crop & Rotate Modal */}
      {cropTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-zinc-900 text-white p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Crop &amp; Rotate Document</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold hover:bg-zinc-700 cursor-pointer">
                  <RotateCw className="h-3.5 w-3.5" /> Rotate
                </button>
                <button type="button" onClick={() => { URL.revokeObjectURL(cropTask.url); setCropTask(null); }} className="p-1 text-zinc-400 hover:text-white"><X className="h-4 w-4" /></button>
              </div>
            </div>

            <div ref={dragBoxRef} className="relative h-72 w-full overflow-hidden rounded-xl bg-black flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cropTask.url}
                alt="Crop preview"
                style={{ transform: `rotate(${rotation}deg)` }}
                className="max-h-full max-w-full object-contain transition-transform"
              />
              <div
                className="pointer-events-none absolute border-2 border-emerald-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                style={{
                  left: `${activeCrop.left * 100}%`,
                  top: `${activeCrop.top * 100}%`,
                  width: `${(activeCrop.right - activeCrop.left) * 100}%`,
                  height: `${(activeCrop.bottom - activeCrop.top) * 100}%`,
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {([["id", "ID Card"], ["square", "Square"], ["full", "Full"]] as const).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCropPreset(k)}
                    className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${cropPreset === k ? "bg-emerald-600 text-white" : "bg-zinc-800 text-zinc-300"}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <button type="button" onClick={confirmCropAndUpload} className="rounded-full bg-emerald-500 hover:bg-emerald-600 px-5 py-1.5 text-xs font-extrabold text-white cursor-pointer">
                Crop &amp; Upload ✓
              </button>
            </div>
          </div>
        </div>
      )}

      {zoomImg && (
        <div onClick={() => setZoomImg(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoomImg} alt="Preview" className="max-h-[85vh] max-w-full rounded-xl" />
        </div>
      )}
    </div>
  );
}