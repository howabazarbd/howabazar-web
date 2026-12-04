"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  ShoppingBag,
  MessageSquare,
  Tag,
  Store,
  Wallet,
  CheckCheck,
  SlidersHorizontal,
  ChevronLeft,
  Loader2,
  BellRing,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";
import { enableWebPush, isWebPushConfigured } from "@/infrastructure/firebase/webPush";

interface WebNotification {
  id: string;
  title: string;
  body: string;
  type: string;
  ref_id: string | null;
  image_url: string | null;
  deep_link: string | null;
  is_read: boolean;
  created_at: string;
}

interface NotifSettings {
  push_enabled: boolean;
  mall_order_enabled: boolean;
  mall_chat_enabled: boolean;
  mall_promo_enabled: boolean;
  vendor_alert_enabled: boolean;
}

function targetHrefFor(n: WebNotification): string {
  if (n.deep_link && n.deep_link.startsWith("/")) return n.deep_link;
  const ref = n.ref_id?.trim() || "";
  switch (n.type) {
    case "mall_order":
    case "order_update":
      return ref ? `/account/orders/${ref}` : "/account/orders";
    case "vendor_order":
      return "/seller/orders";
    case "vendor_approved":
    case "vendor_rejected":
      return "/seller/dashboard";
    case "vendor_payout":
      return "/seller/earnings";
    case "mall_chat":
      return "/account/messages";
    case "price_drop":
    case "mall_product":
    case "back_in_stock":
    case "flash_deal":
    case "mall_promo":
      return ref ? `/product/${ref}` : "/deals";
    case "mall_vendor":
      return ref ? `/shop/${ref}` : "/shop";
    default:
      return "/account/orders";
  }
}

function IconFor({ type }: { type: string }) {
  switch (type) {
    case "mall_order":
    case "order_update":
    case "vendor_order":
      return <ShoppingBag className="h-5 w-5 text-[#C8102E]" />;
    case "mall_chat":
      return <MessageSquare className="h-5 w-5 text-purple-600" />;
    case "vendor_approved":
    case "vendor_rejected":
      return <Store className="h-5 w-5 text-emerald-600" />;
    case "vendor_payout":
      return <Wallet className="h-5 w-5 text-blue-600" />;
    case "price_drop":
    case "flash_deal":
    case "mall_promo":
      return <Tag className="h-5 w-5 text-amber-600" />;
    default:
      return <Bell className="h-5 w-5 text-gray-700" />;
  }
}

export default function WebNotificationsPage() {
  const router = useRouter();
  const { pick } = useTranslation();

  const [items, setItems] = useState<WebNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const [showPrefs, setShowPrefs] = useState(false);
  const [settings, setSettings] = useState<NotifSettings | null>(null);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [pushBannerMsg, setPushBannerMsg] = useState<string | null>(null);
  const [canPromptPush, setCanPromptPush] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && isWebPushConfigured()) {
      setCanPromptPush(Notification.permission !== "granted");
    }
  }, []);

  async function activateBrowserPush() {
    const res = await enableWebPush();
    if (res.ok) {
      setCanPromptPush(false);
      setPushBannerMsg(pick("Browser push notifications enabled!", "ব্রাউজার পুশ নোটিফিকেশন চালু হয়েছে!"));
    } else if (res.reason === "denied") {
      setPushBannerMsg(pick("Browser blocked notifications. Enable from site settings.", "ব্রাউজার থেকে পারমিশন বন্ধ আছে।"));
    }
  }

  const PAGE_SIZE = 25;

  const loadInitial = useCallback(async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    setLoading(true);
    const { data } = await sb.rpc("get_my_notifications", {
      p_limit: PAGE_SIZE,
      p_before: null,
    });
    if (Array.isArray(data)) {
      setItems(data as WebNotification[]);
      setHasMore(data.length >= PAGE_SIZE);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  async function loadMore() {
    if (loadingMore || !hasMore || items.length === 0) return;
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const lastItem = items[items.length - 1];
    if (!lastItem) return;
    setLoadingMore(true);
    const cursor = lastItem.created_at;
    const { data } = await sb.rpc("get_my_notifications", {
      p_limit: PAGE_SIZE,
      p_before: cursor,
    });
    if (Array.isArray(data)) {
      const seen = new Set(items.map((x) => x.id));
      const fresh = (data as WebNotification[]).filter((x) => !seen.has(x.id));
      setItems((prev) => [...prev, ...fresh]);
      setHasMore(data.length >= PAGE_SIZE);
    }
    setLoadingMore(false);
  }

  async function markAllRead() {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return;
    setItems((prev) => prev.map((x) => ({ ...x, is_read: true })));
    await sb
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", u.user.id)
      .eq("is_read", false);
  }

  async function openNotification(n: WebNotification) {
    const sb = getSupabaseBrowserClient();
    if (sb && !n.is_read) {
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
      await sb.rpc("mark_notification_read", { p_id: n.id });
    }
    router.push(targetHrefFor(n));
  }

  async function togglePrefsPanel() {
    const nextOpen = !showPrefs;
    setShowPrefs(nextOpen);
    if (nextOpen && !settings) {
      const sb = getSupabaseBrowserClient();
      if (!sb) return;
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return;
      const { data } = await sb
        .from("notification_settings")
        .select("push_enabled, mall_order_enabled, mall_chat_enabled, mall_promo_enabled, vendor_alert_enabled")
        .eq("user_id", u.user.id)
        .maybeSingle();
      setSettings(
        (data as NotifSettings) ?? {
          push_enabled: true,
          mall_order_enabled: true,
          mall_chat_enabled: true,
          mall_promo_enabled: true,
          vendor_alert_enabled: true,
        }
      );
    }
  }

  async function updatePref(key: keyof NotifSettings, val: boolean) {
    if (!settings) return;
    const next = { ...settings, [key]: val };
    setSettings(next);
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return;
    setSavingPrefs(true);
    await sb.from("notification_settings").upsert(
      { user_id: u.user.id, ...next },
      { onConflict: "user_id" }
    );
    setSavingPrefs(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2">
            <Link href="/account" className="rounded-lg p-1.5 hover:bg-gray-100">
              <ChevronLeft className="h-5 w-5 text-gray-700" />
            </Link>
            <div>
              <h1 className="text-lg font-extrabold text-gray-900">
                {pick("Notifications", "নোটিফিকেশন")}
              </h1>
              <p className="text-xs text-gray-500">
                {pick("Orders, seller messages & price drops", "অর্ডার, সেলার মেসেজ ও অফার আপডেট")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
            >
              <CheckCheck className="h-4 w-4 text-emerald-600" />
              <span>{pick("Mark all read", "সব পঠিত করুন")}</span>
            </button>
            <button
              type="button"
              onClick={togglePrefsPanel}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-black"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{pick("Preferences", "সেটিংস")}</span>
            </button>
          </div>
        </div>

        {canPromptPush && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#00453E] to-[#0B665B] p-4 text-white shadow-sm">
            <div className="flex items-center gap-3">
              <BellRing className="h-5 w-5 text-amber-300 shrink-0" />
              <div className="text-xs">
                <p className="font-extrabold">{pick("Get instant order & flash deal alerts", "অর্ডার ও ডিলের তাৎক্ষণিক অ্যালার্ট পান")}</p>
                <p className="text-white/80">{pick("Works even when this browser tab is closed", "ব্রাউজার বন্ধ থাকলেও নোটিফিকেশন পাবেন")}</p>
              </div>
            </div>
            <button type="button" onClick={activateBrowserPush} className="rounded-xl bg-[#FFD814] px-3.5 py-2 text-xs font-extrabold text-gray-900 hover:bg-[#F7CA00] shrink-0">
              {pick("Enable", "চালু করুন")}
            </button>
          </div>
        )}

        {pushBannerMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-800">{pushBannerMsg}</div>
        )}

        {showPrefs && settings && (
          <div className="rounded-2xl bg-white p-4 border border-gray-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-gray-900">
                {pick("Notification Preferences", "নোটিফিকেশন সেটিংস")}
              </h2>
              {savingPrefs && <span className="text-[11px] text-gray-400">Saving...</span>}
            </div>
            <div className="divide-y divide-gray-100 text-xs">
              {(
                [
                  ["push_enabled", pick("Master Push Notifications", "সব পুশ নোটিফিকেশন")],
                  ["mall_order_enabled", pick("Orders & Delivery Updates", "অর্ডার ও ডেলিভারি আপডেট")],
                  ["mall_chat_enabled", pick("Buyer & Seller Chat", "ক্রেতা ও বিক্রেতা চ্যাট")],
                  ["mall_promo_enabled", pick("Flash Deals & Price Drops", "ফ্ল্যাশ ডিল ও প্রাইস ড্রপ")],
                  ["vendor_alert_enabled", pick("Seller Store & Payout Alerts", "সেলার স্টোর ও পেআউট")],
                ] as const
              ).map(([k, lbl]) => (
                <label key={k} className="flex items-center justify-between py-2.5 cursor-pointer">
                  <span className="font-semibold text-gray-800">{lbl}</span>
                  <input
                    type="checkbox"
                    checked={settings[k]}
                    onChange={(e) => updatePref(k, e.target.checked)}
                    className="h-4 w-4 accent-[#C8102E]"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-brand-red" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center border border-gray-200">
            <Bell className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm font-bold text-gray-700">
              {pick("No notifications yet", "এখনো কোনো নোটিফিকেশন নেই")}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => openNotification(n)}
                className={`w-full text-left flex items-start gap-3.5 rounded-2xl border p-4 transition ${
                  n.is_read
                    ? "bg-white border-gray-200 hover:border-gray-300"
                    : "bg-rose-50/60 border-rose-200 hover:border-rose-300"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                  <IconFor type={n.type} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-gray-900 truncate">{n.title}</p>
                    {!n.is_read && <span className="h-2 w-2 rounded-full bg-brand-red shrink-0" />}
                  </div>
                  <p className="mt-0.5 text-xs text-gray-600">{n.body}</p>
                  <p className="mt-1.5 text-[11px] font-semibold text-gray-400">
                    {n.created_at.slice(0, 16).replace("T", " ")}
                  </p>
                </div>
              </button>
            ))}

            {hasMore && (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="w-full rounded-xl border border-gray-300 bg-white py-2.5 text-xs font-bold text-gray-800 hover:bg-gray-50 disabled:opacity-50"
              >
                {loadingMore ? pick("Loading...", "লোড হচ্ছে...") : pick("Load older notifications", "আরও দেখুন")}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}