"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ShoppingBag, Heart, Tag, MapPin, Star, MessageSquare, RotateCcw,
  Bell, Store, Globe, Home, LogIn, LogOut, BadgeCheck, ShieldCheck, Package, Lock
} from "lucide-react";
import { useWishlistStore } from "@/state/useWishlistStore";
import { useTranslation } from "@/core/i18n/useTranslation";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { SafeBoundary } from "@/components/common/SafeBoundary";

interface UserInfo {
  id: string;
  name: string;
  subtitle: string;
  avatarUrl: string | null;
}

interface MyVendorInfo {
  id: string;
  store_name: string;
  status: string;
}

export default function AccountPage() {
  const wishCount = useWishlistStore((s) => s.items.length);
  const { lang, setLang, pick } = useTranslation();

  const [user, setUser] = useState<UserInfo | null>(null);
  const [vendor, setVendor] = useState<MyVendorInfo | null>(null);
  const [couponCount, setCouponCount] = useState<number | null>(null);
  const [unreadMsgs, setUnreadMsgs] = useState(0);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) return;
      const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
      const fullName = String(meta.full_name ?? meta.name ?? "HowaMall User");
      const avatar = (meta.avatar_url ?? meta.picture ?? null) as string | null;
      setUser({
        id: u.id,
        name: fullName,
        subtitle: String(meta.phone ?? u.email ?? ""),
        avatarUrl: avatar,
      });

      const [vRes, cRes, mRes] = await Promise.all([
        sb.rpc("my_vendor"),
        sb.from("mall_coupons").select("code", { count: "exact", head: true }).eq("active", true),
        sb.rpc("chat_unread_total"),
      ]);
      if (Array.isArray(vRes.data) && vRes.data[0]) setVendor(vRes.data[0] as MyVendorInfo);
      if (typeof cRes.count === "number") setCouponCount(cRes.count);
      if (typeof mRes.data === "number") setUnreadMsgs(mRes.data);
    });
  }, []);

  const signOut = async () => {
    const sb = getSupabaseBrowserClient();
    if (sb) await sb.auth.signOut();
    setUser(null);
    setVendor(null);
    window.location.href = "/";
  };

  const services = [
    { href: "/account/orders", label: pick("Orders", "অর্ডার"), icon: ShoppingBag, bg: "bg-pink-50 text-pink-600", badge: 0 },
    { href: "/account/wishlist", label: pick("Wishlist", "পছন্দ"), icon: Heart, bg: "bg-red-50 text-brand-red", badge: 0 },
    { href: "/account/coupons", label: pick("Coupons", "কুপন"), icon: Tag, bg: "bg-orange-50 text-orange-600", badge: 0 },
    { href: "/account/addresses", label: pick("Addresses", "ঠিকানা"), icon: MapPin, bg: "bg-rose-50 text-brand-red", badge: 0 },
    { href: "/account/reviews", label: pick("Reviews", "রিভিউ"), icon: Star, bg: "bg-amber-50 text-amber-600", badge: 0 },
    { href: "/account/messages", label: pick("Messages", "মেসেজ"), icon: MessageSquare, bg: "bg-purple-50 text-purple-700", badge: unreadMsgs },
    { href: "/account/returns", label: pick("Returns", "রিটার্ন"), icon: RotateCcw, bg: "bg-blue-50 text-blue-600", badge: 0 },
    { href: "/account/notifications", label: pick("Alerts", "নোটিফিকেশন"), icon: Bell, bg: "bg-yellow-50 text-amber-600", badge: 0 },
    { href: "/market", label: pick("HowaMarket", "হাওয়ামার্কেট"), icon: Home, bg: "bg-sky-50 text-sky-600", badge: 0 },
    user
      ? { href: "#logout", label: pick("Logout", "লগআউট"), icon: LogOut, bg: "bg-red-50 text-brand-red", badge: 0, onClick: signOut }
      : { href: "/login", label: pick("Sign In", "লগইন"), icon: LogIn, bg: "bg-emerald-50 text-emerald-600", badge: 0 },
  ];

  const isApprovedVendor = vendor?.status === "approved";

  const amazonCards = [
    {
      href: "/account/orders",
      icon: Package,
      iconBg: "bg-amber-50 text-[#C45500]",
      title: pick("Your Orders", "আপনার অর্ডারসমূহ"),
      desc: pick("Track, return, cancel an order, or buy items again", "অর্ডার ট্র্যাক, রিটার্ন, বাতিল অথবা পুনরায় কিনুন"),
    },
    {
      href: user ? "#logout" : "/login",
      onClick: user ? signOut : undefined,
      icon: Lock,
      iconBg: "bg-sky-50 text-[#007185]",
      title: pick("Login & security", "লগইন ও সিকিউরিটি"),
      desc: user
        ? pick(`Signed in as ${user.name} • Click to Sign Out`, `${user.name} হিসেবে লগইন আছেন • লগআউট করুন`)
        : pick("Sign in to sync orders, wishlist & saved addresses", "অর্ডার, উইশলিস্ট ও ঠিকানা সিঙ্ক করতে সাইন ইন করুন"),
    },
    {
      href: "/account/addresses",
      icon: MapPin,
      iconBg: "bg-emerald-50 text-[#00453E]",
      title: pick("Your Addresses", "আপনার ঠিকানাসমূহ"),
      desc: pick("Edit, remove, or set default delivery address in BD", "ডেলিভারির ঠিকানা যোগ, পরিবর্তন বা ডিফল্ট করুন"),
    },
    {
      href: "/account/wishlist",
      icon: Heart,
      iconBg: "bg-rose-50 text-[#CC0C39]",
      title: pick(`Your Wishlist (${wishCount})`, `পছন্দের তালিকা (${wishCount})`),
      desc: pick("View, manage, and move saved items straight to cart", "সেভ করা পণ্য দেখুন ও সরাসরি কার্টে যুক্ত করুন"),
    },
    {
      href: "/account/coupons",
      icon: Tag,
      iconBg: "bg-orange-50 text-orange-600",
      title: pick(`Coupons & Vouchers (${couponCount ?? 0})`, `কুপন ও ভাউচার (${couponCount ?? 0})`),
      desc: pick("Copy active promo codes & free delivery offers", "চলমান ডিসকাউন্ট কোড ও ফ্রি ডেলিভারি অফার দেখুন"),
    },
    {
      href: "/account/messages",
      icon: MessageSquare,
      iconBg: "bg-purple-50 text-purple-700",
      title: pick(`Message Center (${unreadMsgs})`, `মেসেজ সেন্টার (${unreadMsgs})`),
      desc: pick("Read buyer-seller chats & order updates", "দোকানদারের সাথে চ্যাট ও অর্ডার আপডেট দেখুন"),
    },
    {
      href: "/account/reviews",
      icon: Star,
      iconBg: "bg-yellow-50 text-[#DE7921]",
      title: pick("Your Reviews", "আপনার রিভিউসমূহ"),
      desc: pick("View and manage ratings you gave on purchased products", "কেনা পণ্যে দেওয়া আপনার রিভিউগুলো দেখুন"),
    },
    {
      href: isApprovedVendor ? "/seller/dashboard" : "/seller",
      icon: Store,
      iconBg: "bg-zinc-100 text-zinc-900",
      title: isApprovedVendor
        ? pick("Vendor Dashboard", "সেলার ড্যাশবোর্ড")
        : pick("Sell on HowaMall", "হাওয়ামলে বিক্রি করুন"),
      desc: vendor?.store_name
        ? pick(`Manage store: ${vendor.store_name}`, `স্টোর পরিচালনা করুন: ${vendor.store_name}`)
        : pick("Open your online store & sell across Kushtia & Bangladesh", "কুষ্টিয়া ও সারা বাংলাদেশে আপনার অনলাইন দোকান খুলুন"),
    },
    {
      href: "/deals",
      icon: ShieldCheck,
      iconBg: "bg-teal-50 text-[#00453E]",
      title: pick("Today's Deals & Combos", "আজকের ডিল ও কম্বো"),
      desc: pick("Explore verified flash deals & up to 70% savings", "ভেরিফাইড ফ্ল্যাশ ডিল ও কম্বো অফার দেখুন"),
    },
  ];

  return (
    <SafeBoundary>
      {/* ───── DESKTOP VIEW (Exact Amazon "Your Account" 3x3 Grid) ───── */}
      <div className="hidden lg:block bg-white min-h-screen w-full px-8 py-7">
        <div className="mx-auto max-w-[1160px] space-y-6">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-14 overflow-hidden rounded-full border border-gray-300 bg-[#00453E] text-white flex items-center justify-center font-black text-lg">
                <LazyWebPImage
                  src={user?.avatarUrl}
                  alt={user?.name ?? "HB"}
                  fill
                  fallbackEmoji={user ? user.name.slice(0, 1).toUpperCase() : "HB"}
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[28px] font-normal text-gray-900 leading-tight">
                    {pick("Your Account", "আপনার অ্যাকাউন্ট")}
                  </h1>
                  {user && <BadgeCheck className="h-5 w-5 text-[#007185]" />}
                </div>
                <p className="text-xs text-gray-600 mt-0.5">
                  {user
                    ? `${user.name} • ${user.subtitle}`
                    : pick(
                        "Welcome Guest! Sign in to sync orders, addresses & wishlist across devices.",
                        "স্বাগতম! আপনার অর্ডার, ঠিকানা ও উইশলিস্ট সিঙ্ক করতে সাইন ইন করুন।"
                      )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setLang(lang === "en" ? "bn" : "en")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-[#F0F2F2] px-3.5 py-2 text-xs font-semibold text-gray-900 hover:bg-gray-200 transition"
              >
                <Globe className="h-4 w-4 text-[#00453E]" />
                <span>{lang === "en" ? "English → বাংলা" : "বাংলা → English"}</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-[#CC0C39] hover:bg-red-50 transition"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{pick("Sign Out", "লগআউট")}</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] px-5 py-2 text-xs font-bold text-gray-900 shadow-sm transition"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{pick("Sign in", "সাইন ইন করুন")}</span>
                </Link>
              )}
            </div>
          </div>

          {/* 3x3 Amazon Account Cards Grid */}
          <div className="grid grid-cols-3 gap-4">
            {amazonCards.map((card) => {
              const Icon = card.icon;
              const inner = (
                <div className="flex h-full items-start gap-4 rounded-lg border border-gray-300 bg-white p-5 hover:bg-[#F7F8F8] hover:border-gray-400 transition">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-[17px] font-medium text-gray-900 leading-snug">
                      {card.title}
                    </h2>
                    <p className="mt-1 text-[13px] text-gray-600 leading-snug">
                      {card.desc}
                    </p>
                  </div>
                </div>
              );

              if (card.onClick) {
                return (
                  <button key={card.title} type="button" onClick={card.onClick} className="text-left h-full">
                    {inner}
                  </button>
                );
              }
              return (
                <Link key={card.title} href={card.href} className="block h-full">
                  {inner}
                </Link>
              );
            })}
          </div>

          {/* Amazon Bottom 3-Column Utility Box */}
          <div className="grid grid-cols-3 gap-5 border-t border-gray-200 pt-6">
            <div className="rounded-lg border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-gray-900 mb-2">
                {pick("Ordering & Shopping Preferences", "অর্ডার ও শপিং সেটিংস")}
              </h3>
              <ul className="space-y-1.5 text-xs text-[#007185]">
                <li><Link href="/account/orders" className="hover:underline">{pick("Track your packages", "পার্সেল ট্র্যাক করুন")}</Link></li>
                <li><Link href="/account/addresses" className="hover:underline">{pick("Manage delivery addresses", "ডেলিভারি ঠিকানা পরিবর্তন")}</Link></li>
                <li><Link href="/cart" className="hover:underline">{pick("View Shopping Cart", "শপিং কার্ট দেখুন")}</Link></li>
              </ul>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-gray-900 mb-2">
                {pick("Offers & Programs", "অফার ও প্রোগ্রাম")}
              </h3>
              <ul className="space-y-1.5 text-xs text-[#007185]">
                <li><Link href="/combos" className="hover:underline">{pick("Super Combo Zone", "সুপার কম্বো জোন")}</Link></li>
                <li><Link href="/flash-deals" className="hover:underline">{pick("Flash Deals Hub", "ফ্ল্যাশ ডিলস")}</Link></li>
                <li><Link href="/top-rankings" className="hover:underline">{pick("Top Rankings", "টপ র‍্যাংকিং")}</Link></li>
                <li><Link href="/account/coupons" className="hover:underline">{pick("Redeem promo vouchers", "ভাউচার কোড সংগ্রহ")}</Link></li>
              </ul>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-gray-900 mb-2">
                {pick("Stores & Support", "স্টোর ও সাপোর্ট")}
              </h3>
              <ul className="space-y-1.5 text-xs text-[#007185]">
                <li><Link href="/shop" className="hover:underline">{pick("Browse Official HowaMall Stores", "অফিসিয়াল স্টোরসমূহ")}</Link></li>
                <li><Link href="/account/messages" className="hover:underline">{pick("Contact seller support", "সেলারের সাথে কথা বলুন")}</Link></li>
                <li><Link href="/seller" className="hover:underline">{pick("Become a verified seller", "ভেরিফাইড বিক্রেতা হোন")}</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ───── MOBILE VIEW (Exact Unchanged Mobile Account Screen) ───── */}
      <div className="lg:hidden min-h-screen bg-brand-bg pb-6">
        <div className="rounded-b-3xl bg-gradient-to-b from-[#F1F2F6] to-[#EAECEF] px-4 pt-4 pb-10 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-extrabold text-gray-900">{pick("My Account", "আমার অ্যাকাউন্ট")}</h1>
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "bn" : "en")}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-800 border"
            >
              <Globe className="h-3.5 w-3.5 text-brand-red" />
              {lang === "en" ? "EN → বাংলা" : "বাংলা → EN"}
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="relative h-16 w-16 overflow-hidden rounded-full bg-white border-2 border-white shadow">
              <LazyWebPImage
                src={user?.avatarUrl}
                alt={user?.name ?? "Guest"}
                fill
                fallbackEmoji={user ? user.name.slice(0, 1).toUpperCase() : "HB"}
                className="object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold text-gray-900">
                  {user ? user.name : pick("Guest User", "অতিথি ইউজার")}
                </span>
                {user && <BadgeCheck className="h-4 w-4 text-blue-500" />}
              </div>
              {user ? (
                <p className="text-xs text-gray-500">{user.subtitle}</p>
              ) : (
                <Link href="/login" className="text-xs font-bold text-brand-red hover:underline">
                  {pick("Sign in to sync orders & addresses →", "অর্ডার ও ঠিকানা দেখতে লগইন করুন →")}
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="-mt-6 px-3 space-y-3">
          <div className="grid grid-cols-3 rounded-2xl bg-white py-3 text-center shadow-sm border border-gray-100">
            <Link href="/account/orders" className="border-r border-gray-100">
              <div className="text-base font-extrabold text-gray-900">{pick("View", "দেখুন")}</div>
              <div className="text-[11px] text-gray-500">{pick("My Orders", "আমার অর্ডার")}</div>
            </Link>
            <Link href="/account/wishlist" className="border-r border-gray-100">
              <div className="text-base font-extrabold text-brand-red">{wishCount}</div>
              <div className="text-[11px] text-gray-500">{pick("My Wishlist", "পছন্দের তালিকা")}</div>
            </Link>
            <Link href="/account/coupons">
              <div className="text-base font-extrabold text-gray-900">{couponCount ?? "–"}</div>
              <div className="text-[11px] text-gray-500">{pick("Coupons", "কুপন")}</div>
            </Link>
          </div>

          <div className="rounded-2xl bg-white p-3.5 shadow-sm border border-gray-100">
            <h2 className="text-sm font-extrabold text-gray-900 mb-3 px-1">{pick("My Services", "আমার সার্ভিসসমূহ")}</h2>
            <div className="grid grid-cols-5 gap-y-4 gap-x-1">
              {services.map((s) => {
                const Icon = s.icon;
                if (s.onClick) {
                  return (
                    <button key={s.label} type="button" onClick={s.onClick} className="flex flex-col items-center text-center">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-full ${s.bg}`}><Icon className="h-5 w-5" /></div>
                      <span className="mt-1.5 text-[10.5px] font-semibold text-gray-800 leading-tight">{s.label}</span>
                    </button>
                  );
                }
                return (
                  <Link key={s.label} href={s.href} className="relative flex flex-col items-center text-center">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-full ${s.bg}`}><Icon className="h-5 w-5" /></div>
                    {s.badge > 0 && (
                      <span className="absolute right-2 top-0 rounded-full bg-brand-red px-1.5 text-[9px] font-extrabold text-white">{s.badge}</span>
                    )}
                    <span className="mt-1.5 text-[10.5px] font-semibold text-gray-800 leading-tight">{s.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <Link
            href={isApprovedVendor ? "/seller/dashboard" : "/seller"}
            className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-zinc-900 to-zinc-800 p-4 text-white shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand-red">
                <Store className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-extrabold">
                  {isApprovedVendor
                    ? pick("Vendor Dashboard", "সেলার ড্যাশবোর্ড")
                    : vendor?.status === "pending"
                    ? pick("Application Under Review", "আবেদন রিভিউ চলছে")
                    : pick("Become a Vendor", "দোকানদার হোন")}
                </div>
                <div className="text-[11px] text-gray-300">
                  {vendor?.store_name || pick("Start selling across Kushtia & BD", "কুষ্টিয়া ও সারাদেশে আপনার পণ্য বিক্রি করুন")}
                </div>
              </div>
            </div>
            <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-gray-900">
              {isApprovedVendor ? pick("Open", "খুলুন") : pick("View", "দেখুন")}
            </span>
          </Link>
        </div>
      </div>
    </SafeBoundary>
  );
}