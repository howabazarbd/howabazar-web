"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Plus, Truck, Ticket, Banknote, CheckCircle2, ArrowLeft, Lock } from "lucide-react";
import { useCartStore } from "@/state/useCartStore";
import { formatTaka } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { useTranslation } from "@/core/i18n/useTranslation";
import { AddressSchema } from "@/core/security/validators";
import { createIdempotencyKey } from "@/core/security/idempotency";
import { BD_DIVISIONS, districtsForDivision, getCourierOptionsForDistrict, isInsideDhaka } from "@/core/config/regions";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { LocationCascadeFields } from "@/components/common/LocationCascadeFields";

export default function CheckoutPage() {
  const { lang, pick } = useTranslation();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [savedAddrId, setSavedAddrId] = useState<string | null>(null);
  const [address, setAddress] = useState<{
    fullName: string; phone: string; division: string; district: string; area: string; addressLine: string;
  } | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formErr, setFormErr] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", phone: "", division: "Khulna", district: "Kushtia", area: "", addressLine: "" });
  const [freeThreshold, setFreeThreshold] = useState(0);
  const [coupons, setCoupons] = useState<Array<{ code: string; type: string; value: number; min_order: number | null }>>([]);

  const courierOptions = useMemo(() => getCourierOptionsForDistrict(address?.district), [address?.district]);
  const [shippingId, setShippingId] = useState<string>(courierOptions[0]?.id ?? "outside_std");

  useEffect(() => {
    setShippingId(courierOptions[0]?.id ?? "outside_std");
  }, [courierOptions]);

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
    Promise.all([
      sb.from("mall_settings").select("key, value").in("key", ["free_delivery_threshold", "free_delivery_enabled"]),
      sb.from("app_settings").select("key, value").in("key", ["free_delivery_threshold", "free_delivery_enabled"]),
      sb.from("mall_coupons").select("code, type, value, min_order").eq("active", true).order("value", { ascending: false }).limit(8),
    ]).then(([mRes, aRes, cRes]) => {
      const map: Record<string, string> = {};
      for (const r of (aRes.data ?? []) as Array<{ key: string; value: string }>) map[r.key] = r.value;
      for (const r of (mRes.data ?? []) as Array<{ key: string; value: string }>) map[r.key] = r.value;
      const enabled = map.free_delivery_enabled !== "false";
      const val = Math.max(0, Number(map.free_delivery_threshold ?? 0) || 0);
      setFreeThreshold(enabled ? val : 0);
      if (Array.isArray(cRes.data)) setCoupons(cRes.data as Array<{ code: string; type: string; value: number; min_order: number | null }>);
    });
  }, []);

  const [coupon, setCoupon] = useState("");
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const fallbackCourier = { id: "outside_std", nameEn: "Outside Dhaka Standard Delivery", nameBn: "ঢাকার বাইরে স্ট্যান্ডার্ড ডেলিভারি", eta: "2-4 Days", fee: 120 };
  const selectedCourier = courierOptions.find((c) => c.id === shippingId) ?? courierOptions[0] ?? fallbackCourier;
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const allFreeBySeller = items.length > 0 && items.every((i) => Boolean(i.freeDelivery));
  const isFreeDelivery = allFreeBySeller || (freeThreshold > 0 && subtotal >= freeThreshold);
  const shippingFee = isFreeDelivery ? 0 : selectedCourier.fee;
  const matchedCoupon = coupons.find((c) => c.code.toLowerCase() === coupon.trim().toLowerCase());
  const couponDiscount =
    matchedCoupon && (!matchedCoupon.min_order || subtotal >= matchedCoupon.min_order)
      ? matchedCoupon.type === "percent"
        ? Math.round((subtotal * matchedCoupon.value) / 100)
        : Math.min(subtotal, matchedCoupon.value)
      : 0;
  const total = Math.max(0, subtotal - couponDiscount + shippingFee);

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

  const placeOrder = async () => {
    if (!address) {
      setFormOpen(true);
      return;
    }
    setPlacing(true);
    setErr(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: savedAddrId ?? "new-address",
          address,
          shippingId: selectedCourier.id,
          paymentMethod: "cod",
          couponCode: coupon || null,
          idempotencyKey: createIdempotencyKey(),
          items,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErr(json.error ?? "Order failed");
      } else {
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
      <div className="mx-auto max-w-lg my-12 rounded-xl bg-white p-8 text-center shadow-sm border border-gray-200">
        <CheckCircle2 className="mx-auto h-16 w-16 text-[#067D62]" />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          {pick("Order placed, thank you!", "অর্ডার সম্পন্ন হয়েছে, ধন্যবাদ!")}
        </h1>
        <p className="mt-1 text-sm text-gray-600">Order #{orderId}</p>
        <p className="mt-2 text-sm font-bold text-[#B12704]">
          {pick(`Pay ${formatTaka(total)} in Cash on Delivery`, `ডেলিভারির সময় ${formatTaka(total)} পরিশোধ করুন`)}
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/account/orders" className="flex-1 rounded-full border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-50">
            {pick("View Orders", "অর্ডার দেখুন")}
          </Link>
          <Link href="/" className="flex-1 rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 text-sm font-bold text-gray-900">
            {pick("Continue Shopping", "শপিং চালিয়ে যান")}
          </Link>
        </div>
      </div>
    );
  }

  const inDhaka = isInsideDhaka(address?.district);

  return (
    <SafeBoundary>
      <div className="hidden lg:block bg-[#EAEDED] min-h-screen w-full pb-12">
        <div className="border-b border-gray-300 bg-white px-8 py-3 flex items-center justify-between">
          <h1 className="text-[24px] font-medium text-gray-900">
            {pick(`Checkout (${items.reduce((s, i) => s + i.quantity, 0)} items)`, "নিরাপদ চেকআউট")}
          </h1>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600">
            <Lock className="h-4 w-4 text-[#00453E]" />
            {pick("Secure Encrypted Checkout", "এনক্রিপ্টেড নিরাপদ চেকআউট")}
          </span>
        </div>

        <div className="mx-auto max-w-[1280px] px-6 pt-5 grid grid-cols-12 gap-6 items-start">
          <div className="col-span-8 space-y-4">
            <div className="rounded-md border border-gray-300 bg-white p-5">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <span className="text-lg font-bold text-gray-900">1</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-gray-900">{pick("Shipping address", "ডেলিভারি ঠিকানা")}</h2>
                      {address && (
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${inDhaka ? "bg-emerald-50 text-emerald-700" : "bg-sky-50 text-[#007185]"}`}>
                          {inDhaka ? pick("Inside Dhaka Zone", "ঢাকার ভেতরে") : pick("Outside Dhaka (All BD)", "ঢাকার বাইরে (সারা বাংলাদেশ)")}
                        </span>
                      )}
                    </div>
                    {!address ? (
                      <p className="mt-1 text-xs text-gray-600">{pick("Please add a delivery address.", "আপনার ডেলিভারি ঠিকানা যুক্ত করুন।")}</p>
                    ) : (
                      <div className="mt-1.5 text-sm text-gray-800 space-y-0.5">
                        <div className="font-bold">{address.fullName} • {address.phone}</div>
                        <div className="text-xs text-gray-600">{address.addressLine}, {address.area}, {address.district}, {address.division}</div>
                      </div>
                    )}
                  </div>
                </div>
                <button type="button" onClick={() => setFormOpen(true)} className="text-xs font-semibold text-[#007185] hover:underline">
                  {address ? pick("Change", "পরিবর্তন") : pick("+ Add address", "+ ঠিকানা যোগ করুন")}
                </button>
              </div>
            </div>

            <div className="rounded-md border border-gray-300 bg-white p-5">
              <div className="flex gap-4">
                <span className="text-lg font-bold text-gray-900">2</span>
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-gray-900">{pick("Payment method", "পেমেন্ট পদ্ধতি")}</h2>
                  <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <Banknote className="h-4 w-4 text-[#007600]" />
                    <span>{pick("Cash on Delivery (COD)", "ক্যাশ অন ডেলিভারি (COD)")}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 max-w-sm">
                    <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder={pick("Enter promo or coupon code", "কুপন কোড লিখুন")} maxLength={32} className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-[#007185]" />
                  </div>
                  {coupons.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {coupons.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => setCoupon(c.code)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                            coupon.toUpperCase() === c.code.toUpperCase()
                              ? "border-brand-red bg-rose-50 text-brand-red"
                              : "border-dashed border-gray-300 bg-gray-50 text-gray-700"
                          }`}
                        >
                          🎟️ {c.code} ({c.type === "percent" ? `${c.value}%` : formatTaka(c.value)} {pick("OFF", "ছাড়")})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-md border border-gray-300 bg-white p-5">
              <div className="flex gap-4">
                <span className="text-lg font-bold text-gray-900">3</span>
                <div className="flex-1 space-y-4">
                  <h2 className="text-lg font-bold text-gray-900">{pick("Courier & delivery option", "কুরিয়ার ও ডেলিভারি অপশন")}</h2>

                  <div className="grid grid-cols-2 gap-3">
                    {courierOptions.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setShippingId(c.id)}
                        className={`flex items-center justify-between rounded-md border p-3 text-left text-xs transition ${
                          selectedCourier.id === c.id ? "border-[#007185] bg-sky-50/60 ring-1 ring-[#007185]" : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Truck className="h-4 w-4 text-[#00453E]" />
                          <div>
                            <div className="font-bold text-gray-900">{lang === "bn" ? c.nameBn : c.nameEn}</div>
                            <div className="text-gray-600">{c.eta}</div>
                          </div>
                        </div>
                        <span className="font-bold text-gray-900">{isFreeDelivery ? <span className="text-emerald-700">{pick("FREE", "ফ্রি")}</span> : formatTaka(c.fee)}</span>
                      </button>
                    ))}
                  </div>

                  <div className="divide-y divide-gray-200 border-t pt-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 py-3">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded border border-gray-200 bg-gray-50">
                          <LazyWebPImage src={item.imageUrl} alt={item.title} fill sizes="70px" className="object-contain p-1" />
                        </div>
                        <div className="flex-1 text-xs">
                          <div className="font-bold text-gray-900 text-sm line-clamp-1">{item.title}</div>
                          <div className="text-gray-600 mt-0.5">Qty: {item.quantity}</div>
                        </div>
                        <div className="text-sm font-bold text-[#B12704]">{formatTaka(item.unitPrice * item.quantity)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-4 sticky top-20 rounded-md border border-gray-300 bg-white p-5 space-y-3 shadow-sm">
            <button
              type="button"
              disabled={placing || items.length === 0}
              onClick={placeOrder}
              className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 text-[13px] font-bold text-gray-900 shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {placing ? pick("Placing Order...", "অর্ডার হচ্ছে...") : pick("Place your order", "অর্ডার নিশ্চিত করুন")}
            </button>
            <h3 className="text-base font-bold text-gray-900 pt-2 border-t border-gray-200">{pick("Order Summary", "অর্ডার সামারি")}</h3>
            <div className="space-y-1.5 text-xs text-gray-700">
              <div className="flex justify-between"><span>{pick("Items:", "পণ্যসমূহ:")}</span><span>{formatTaka(subtotal)}</span></div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>{pick("Coupon Discount:", "কুপন ছাড়:")}</span>
                  <span>-{formatTaka(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{pick("Courier Fee:", "কুরিয়ার চার্জ:")}</span>
                <span>{isFreeDelivery ? <strong className="text-emerald-700">{pick("FREE (৳0)", "ফ্রি (৳০)")}</strong> : formatTaka(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2.5 text-lg font-bold text-[#B12704]">
                <span>{pick("Order total:", "সর্বমোট:")}</span>
                <span>{formatTaka(total)}</span>
              </div>
            </div>
            {err && <p className="rounded bg-red-50 p-2 text-xs font-semibold text-[#CC0C39]">{err}</p>}
          </div>
        </div>
      </div>

      <div className="lg:hidden mx-auto max-w-[1100px] px-3 py-4">
        <div className="flex items-center gap-2 bg-white px-4 py-3 rounded-t-xl border-b">
          <Link href="/cart" className="p-1 hover:bg-gray-100 rounded"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-lg font-bold text-gray-900">{pick("Checkout", "চেকআউট")}</h1>
        </div>

        <div className="mt-2 rounded-xl bg-white p-4 border border-gray-200">
          {!address ? (
            <button type="button" onClick={() => setFormOpen(true)} className="flex w-full items-center justify-center gap-2 py-2 text-sm font-bold text-blue-600">
              <Plus className="h-4 w-4" /> {pick("Add Shipping Address", "ডেলিভারি ঠিকানা যোগ করুন")}
            </button>
          ) : (
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 font-bold text-sm text-gray-900">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <span>{address.fullName}, {address.phone}</span>
                </div>
                <div className="mt-1 pl-6 text-xs text-gray-600">
                  {address.addressLine}, {address.area}, {address.district}, {address.division}
                </div>
              </div>
              <button type="button" onClick={() => setFormOpen(true)} className="text-xs font-bold text-blue-600">{pick("EDIT", "পরিবর্তন")}</button>
            </div>
          )}
        </div>

        <div className="mt-3 space-y-3">
          <div className="rounded-xl bg-white p-4 border border-gray-200 space-y-3">
            {courierOptions.map((c) => (
              <button key={c.id} type="button" onClick={() => setShippingId(c.id)} className={`flex w-full items-center justify-between rounded-lg border p-3 text-left text-xs ${selectedCourier.id === c.id ? "border-brand-red bg-brand-redSoft/40" : "border-gray-200"}`}>
                <div><div className="font-bold">{lang === "bn" ? c.nameBn : c.nameEn}</div><div className="text-gray-500">{c.eta}</div></div>
                <span className="font-extrabold">{isFreeDelivery ? <span className="text-emerald-700">{pick("FREE", "ফ্রি")}</span> : formatTaka(c.fee)}</span>
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-white p-4 border border-gray-200 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900"><Ticket className="h-4 w-4 text-brand-red" /> {pick("Voucher & Code", "কুপন কোড")}</div>
            <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder={pick("Enter voucher code", "কুপন কোড লিখুন")} maxLength={32} className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs outline-none focus:border-brand-red" />
            <div className="border-t pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600"><span>{pick("Subtotal", "মোট মূল্য")}</span><span>{formatTaka(subtotal)}</span></div>
              <div className="flex justify-between text-gray-600"><span>{pick("Shipping Fee", "\u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF \u099A\u09BE\u09B0\u09CD\u099C")}</span><span>{isFreeDelivery ? <strong className="text-emerald-700">{pick("FREE (\u09F30)", "\u09AB\u09CD\u09B0\u09BF (\u09F3\u09E6)")}</strong> : formatTaka(shippingFee)}</span></div>
              <div className="flex justify-between font-extrabold text-base border-t pt-2"><span>{pick("Total", "সর্বমোট")}</span><span className="text-brand-red">{formatTaka(total)}</span></div>
            </div>
            {err && <p className="rounded bg-red-50 p-2 text-xs text-brand-red">{err}</p>}
            <button type="button" disabled={placing || items.length === 0} onClick={placeOrder} className="w-full rounded-lg bg-brand-red py-3 text-sm font-extrabold text-white disabled:opacity-50">
              {placing ? pick("Placing Order...", "অর্ডার হচ্ছে...") : pick("Place Order", "অর্ডার করুন")}
            </button>
          </div>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={saveAddress} className="w-full max-w-md rounded-xl bg-white p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-gray-900">{pick("Add Shipping Address", "নতুন ঠিকানা যোগ করুন")}</h3>
              <button type="button" onClick={() => setFormOpen(false)} className="text-xs font-bold text-gray-500">{pick("Close", "বন্ধ করুন")}</button>
            </div>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Recipient's Name *" className="w-full rounded border px-3 py-2 text-sm" />
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone Number (01XXXXXXXXX) *" className="w-full rounded border px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value, district: districtsForDivision(e.target.value)[0]?.en ?? form.district, area: "" })} className="rounded border px-2 py-2 text-sm">
                {BD_DIVISIONS.map((d) => <option key={d.slug} value={d.en}>{d.en}</option>)}
              </select>
              <select required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value, area: "" })} className="rounded border px-2 py-2 text-sm">
                {districtsForDivision(form.division).map((d) => <option key={d.en} value={d.en}>{lang === "bn" ? d.bn : d.en}</option>)}
              </select>
            </div>
            <LocationCascadeFields district={form.district} area={form.area} onAreaChange={(area) => setForm((f) => ({ ...f, area }))} selectClassName="w-full min-w-0 rounded border px-2 py-2 text-sm" inputClassName="w-full rounded border px-3 py-2 text-sm" areaPlaceholder="Area / Thana (e.g. Mirpur) *" />
            <input required value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} placeholder="House no. / road / village *" className="w-full rounded border px-3 py-2 text-sm" />
            {formErr && <p className="text-xs text-brand-red font-semibold">{formErr}</p>}
            <button type="submit" className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 text-sm font-bold text-gray-900">{pick("Save address", "ঠিকানা সেভ করুন")}</button>
          </form>
        </div>
      )}
    </SafeBoundary>
  );
}