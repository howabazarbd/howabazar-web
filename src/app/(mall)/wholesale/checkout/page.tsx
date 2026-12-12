"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, MapPin, Truck, Banknote, Plus } from "lucide-react";
import { formatTaka } from "@/core/utils/priceFormatter";
import { useTranslation } from "@/core/i18n/useTranslation";
import { AddressSchema } from "@/core/security/validators";
import { createIdempotencyKey } from "@/core/security/idempotency";
import { BD_DIVISIONS, districtsForDivision, getCourierOptionsForDistrict } from "@/core/config/regions";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { LocationCascadeFields } from "@/components/common/LocationCascadeFields";
import {
  resolveTierUnitPrice,
  useWholesaleCartStore,
} from "@/state/useWholesaleCartStore";

export default function WholesaleCheckoutPage() {
  const { lang, pick } = useTranslation();
  const items = useWholesaleCartStore((s) => s.items);
  const clearCart = useWholesaleCartStore((s) => s.clearCart);

  const [savedAddrId, setSavedAddrId] = useState<string | null>(null);
  const [address, setAddress] = useState<{
    fullName: string; phone: string; division: string; district: string; area: string; addressLine: string;
  } | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formErr, setFormErr] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", phone: "", division: "Khulna", district: "Kushtia", area: "", addressLine: "" });

  const courierOptions = useMemo(() => getCourierOptionsForDistrict(address?.district), [address?.district]);
  const [shippingId, setShippingId] = useState<string>(courierOptions[0]?.id ?? "outside_std");
  useEffect(() => { setShippingId(courierOptions[0]?.id ?? "outside_std"); }, [courierOptions]);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.from("mall_addresses")
      .select("id, full_name, phone, division, district, area, address_line, is_default")
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        const a = Array.isArray(data) ? data[0] : null;
        if (a) {
          setSavedAddrId(String(a.id));
          setAddress({
            fullName: String(a.full_name ?? ""),
            phone: String(a.phone ?? ""),
            division: String(a.division ?? "Khulna"),
            district: String(a.district ?? "Kushtia"),
            area: String(a.area ?? ""),
            addressLine: String(a.address_line ?? ""),
          });
        }
      });
  }, []);

  const [coupon, setCoupon] = useState("");
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const selectedCourier = courierOptions.find((c) => c.id === shippingId) ?? courierOptions[0];
  const subtotal = items.reduce(
    (s, i) => s + resolveTierUnitPrice(i.baseWholesalePrice, i.tiers, i.quantity) * i.quantity,
    0
  );
  const shippingFee = selectedCourier?.fee ?? 120;
  const total = subtotal + shippingFee;

  const saveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const res = AddressSchema.safeParse(form);
    if (!res.success) {
      setFormErr(res.error.issues[0]?.message ?? "Invalid address");
      return;
    }
    setSavedAddrId("new-address");
    setAddress(res.data);
    setFormErr(null);
    setFormOpen(false);
  };

  const placeWholesaleOrder = async () => {
    if (!address) { setFormOpen(true); return; }
    setPlacing(true);
    setErr(null);
    try {
      const res = await fetch("/api/wholesale/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: savedAddrId ?? "new-address",
          address,
          shippingId: selectedCourier?.id ?? "outside_std",
          paymentMethod: "cod",
          couponCode: coupon || null,
          idempotencyKey: createIdempotencyKey(),
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) setErr(json.error ?? "Wholesale order failed");
      else {
        setOrderId(json.orderId);
        clearCart();
      }
    } catch {
      setErr("Network error. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  if (orderId) {
    return (
      <div className="mx-auto max-w-lg my-12 rounded-2xl bg-white p-8 text-center shadow-sm border border-emerald-200">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-extrabold text-gray-900">
          {pick("Wholesale Order Placed!", "পাইকারি অর্ডার সম্পন্ন হয়েছে!")}
        </h1>
        <p className="mt-1 text-sm text-gray-600">Order #{orderId}</p>
        <p className="mt-2 text-sm font-bold text-emerald-700">
          {pick(`Pay ${formatTaka(total)} on Delivery`, `ডেলিভারিতে ${formatTaka(total)} পরিশোধ করুন`)}
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/account/orders" className="flex-1 rounded-full border py-2.5 text-sm font-bold">
            {pick("My Orders", "আমার অর্ডার")}
          </Link>
          <Link href="/wholesale" className="flex-1 rounded-full bg-emerald-600 py-2.5 text-sm font-bold text-white">
            {pick("Back to Wholesale", "পাইকারি বাজারে")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0FDF4]/60 px-3 lg:px-8 py-5">
      <div className="mx-auto max-w-[1040px] space-y-4">
        <div className="flex items-center gap-2 rounded-2xl bg-[#064E3B] text-white px-4 py-3">
          <Link href="/wholesale/cart" className="p-1.5 rounded-lg bg-white/10"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-base lg:text-lg font-extrabold">{pick("Wholesale Checkout", "পাইকারি চেকআউট")}</h1>
        </div>

        <div className="grid lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl bg-white p-4 border border-emerald-100">
              {!address ? (
                <button type="button" onClick={() => setFormOpen(true)} className="flex items-center gap-2 text-sm font-bold text-emerald-700 cursor-pointer">
                  <Plus className="h-4 w-4" /> {pick("Add Delivery Address", "ডেলিভারি ঠিকানা যোগ করুন")}
                </button>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-gray-900">
                      <MapPin className="h-4 w-4 text-emerald-600" /> {address.fullName} · {address.phone}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{address.addressLine}, {address.area}, {address.district}, {address.division}</p>
                  </div>
                  <button type="button" onClick={() => setFormOpen(true)} className="text-xs font-bold text-emerald-700 cursor-pointer">Edit</button>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white p-4 border border-emerald-100 space-y-2.5">
              <div className="text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-emerald-600" /> {pick("Courier Option", "কুরিয়ার অপশন")}
              </div>
              {courierOptions.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setShippingId(c.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-xs cursor-pointer ${
                    selectedCourier?.id === c.id ? "border-emerald-600 bg-emerald-50" : "border-gray-200"
                  }`}
                >
                  <span className="font-bold">{lang === "bn" ? c.nameBn : c.nameEn} ({c.eta})</span>
                  <span className="font-extrabold">{formatTaka(c.fee)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-white p-5 border border-emerald-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
              <Banknote className="h-4 w-4" /> {pick("Cash on Delivery (Wholesale)", "ক্যাশ অন ডেলিভারি (পাইকারি)")}
            </div>
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder={pick("Wholesale Coupon Code", "কুপন কোড")}
              className="w-full rounded-xl border px-3 py-2 text-xs"
            />
            <div className="space-y-1 text-xs border-t pt-2">
              <div className="flex justify-between"><span>Subtotal:</span><strong>{formatTaka(subtotal)}</strong></div>
              <div className="flex justify-between"><span>Shipping:</span><strong>{formatTaka(shippingFee)}</strong></div>
              <div className="flex justify-between text-base font-black text-emerald-700 pt-1 border-t">
                <span>Total:</span><span>{formatTaka(total)}</span>
              </div>
            </div>
            {err && <p className="rounded-lg bg-rose-50 p-2 text-xs font-bold text-rose-700">{err}</p>}
            <button
              type="button"
              disabled={placing || items.length === 0}
              onClick={placeWholesaleOrder}
              className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 py-3 text-xs font-extrabold text-white disabled:opacity-50 cursor-pointer"
            >
              {placing ? pick("Placing Order...", "অর্ডার হচ্ছে...") : pick("Place Wholesale Order", "পাইকারি অর্ডার নিশ্চিত করুন")}
            </button>
          </div>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={saveAddress} className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold">{pick("Add Delivery Address", "ঠিকানা যোগ করুন")}</h3>
              <button type="button" onClick={() => setFormOpen(false)} className="text-xs font-bold text-gray-500">Close</button>
            </div>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Name *" className="w-full rounded border px-3 py-2 text-sm" />
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone (01XXXXXXXXX) *" className="w-full rounded border px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value, district: districtsForDivision(e.target.value)[0]?.en ?? form.district, area: "" })} className="rounded border px-2 py-2 text-sm">
                {BD_DIVISIONS.map((d) => <option key={d.slug} value={d.en}>{d.en}</option>)}
              </select>
              <select required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value, area: "" })} className="rounded border px-2 py-2 text-sm">
                {districtsForDivision(form.division).map((d) => <option key={d.en} value={d.en}>{lang === "bn" ? d.bn : d.en}</option>)}
              </select>
            </div>
            <LocationCascadeFields district={form.district} area={form.area} onAreaChange={(area) => setForm((f) => ({ ...f, area }))} selectClassName="w-full min-w-0 rounded border px-2 py-2 text-sm" inputClassName="w-full rounded border px-3 py-2 text-sm" areaPlaceholder="Area / Thana *" />
            <input required value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} placeholder="Address line *" className="w-full rounded border px-3 py-2 text-sm" />
            {formErr && <p className="text-xs text-rose-600 font-bold">{formErr}</p>}
            <button type="submit" className="w-full rounded-full bg-emerald-600 py-2.5 text-sm font-bold text-white">Save Address</button>
          </form>
        </div>
      )}
    </div>
  );
}