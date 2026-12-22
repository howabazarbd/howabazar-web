"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Package,
  ShoppingBag,
  Wallet,
  Settings,
  AlertTriangle,
  Store,
  Rocket,
  BarChart3,
  TicketPercent,
  MessageCircle,
  RotateCcw,
  HelpCircle,
  PlusCircle,
  ShieldCheck,
  BookOpen,
  ExternalLink,
  X,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka } from "@/core/utils/priceFormatter";

interface Stats {
  today_sales: number;
  month_sales: number;
  pending_orders: number;
  total_products: number;
  low_stock_count: number;
  available_balance: number;
}

export default function SellerDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [vendor, setVendor] = useState<{ id: string; store_name: string; status: string; rating?: number | null } | null>(null);
  const [analytics, setAnalytics] = useState<{ total_views: number; total_orders: number } | null>(null);
  const [showHealth, setShowHealth] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("vendor_dashboard").then(({ data }) => { if (data) setStats(data as Stats); });
    sb.rpc("my_vendor").then(({ data }) => {
      if (Array.isArray(data) && data[0]) setVendor(data[0] as { id: string; store_name: string; status: string; rating?: number | null });
    });
    sb.rpc("vendor_analytics", { p_days: 30 }).then(({ data }) => {
      if (data) setAnalytics(data as { total_views: number; total_orders: number });
    });
  }, []);

  const sellerCode = vendor?.id ? `EK-VND-${vendor.id.replace(/-/g, "").slice(0, 6).toUpperCase()}` : "—";

  return (
    <div className="min-h-screen bg-[#EAEDED] py-6 px-4 lg:px-8">
      <div className="mx-auto max-w-[1280px] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-5 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#00453E] text-white"><Store className="h-6 w-6" /></div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black text-gray-900">{vendor?.store_name || "Seller Center"}</h1>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">{sellerCode}</span>
              </div>
              <p className="text-xs text-gray-500">Ekanno Seller Center — Mall Vendor Dashboard</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/seller/products?add=1" className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] px-4 py-2 text-xs font-bold text-gray-900">
              <PlusCircle className="h-3.5 w-3.5" /> Add Product
            </Link>
            <Link href="/seller/products" className="rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-800">Manage Products</Link>
            {vendor?.id && (
              <Link href={`/shop/${vendor.id}`} className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-800">
                <ExternalLink className="h-3.5 w-3.5" /> View Shop
              </Link>
            )}
            <Link href="/seller/orders" className="rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-800">Orders</Link>
            <Link href="/seller/earnings" className="rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-800">Earnings</Link>
            <Link href="/seller/settings" className="rounded-full border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-800">Settings</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div className="rounded-xl bg-[#18181B] p-4 text-white shadow-sm">
            <div className="text-xs text-gray-300">Available Balance</div>
            <div className="mt-1 text-2xl font-black text-amber-300">{formatTaka(stats?.available_balance ?? 0)}</div>
          </div>
          <div className="rounded-xl bg-white p-4 border border-gray-200">
            <div className="text-xs text-gray-500">This Month Sales</div>
            <div className="mt-1 text-2xl font-black text-gray-900">{formatTaka(stats?.month_sales ?? 0)}</div>
          </div>
          <div className="rounded-xl bg-white p-4 border border-gray-200">
            <div className="text-xs text-gray-500">Today&apos;s Sales</div>
            <div className="mt-1 text-2xl font-black text-[#067D62]">{formatTaka(stats?.today_sales ?? 0)}</div>
          </div>
          <div className="rounded-xl bg-white p-4 border border-gray-200">
            <div className="text-xs text-gray-500">Pending Orders</div>
            <div className="mt-1 text-2xl font-black text-[#CC0C39]">{stats?.pending_orders ?? 0}</div>
          </div>
          <div className="rounded-xl bg-white p-4 border border-gray-200">
            <div className="text-xs text-gray-500">30d Views / Orders</div>
            <div className="mt-1 text-xl font-black text-gray-900">{analytics?.total_views ?? 0} / {analytics?.total_orders ?? 0}</div>
          </div>
        </div>

        {(stats?.low_stock_count ?? 0) > 0 && (
          <Link href="/seller/products" className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 p-4 text-amber-900">
            <div className="flex items-center gap-2 text-sm font-bold"><AlertTriangle className="h-5 w-5 text-amber-600" /> {stats?.low_stock_count} product(s) running low in stock (5 or less)</div>
            <span className="text-xs font-bold underline">Restock now ›</span>
          </Link>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/seller/products?add=1" className="rounded-xl bg-white p-5 border border-orange-200 hover:shadow-md transition space-y-2">
            <PlusCircle className="h-7 w-7 text-orange-600" />
            <div className="text-base font-bold text-gray-900">Add Product</div>
            <p className="text-xs text-gray-600">Publish new retail, combo, or wholesale products with WebP photos.</p>
          </Link>
          <Link href="/seller/products" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <Package className="h-7 w-7 text-[#007185]" />
            <div className="text-base font-bold text-gray-900">Products ({stats?.total_products ?? 0})</div>
            <p className="text-xs text-gray-600">Edit prices, variants (size/color), combos, wholesale tiers &amp; stock.</p>
          </Link>
          <Link href="/seller/orders" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <ShoppingBag className="h-7 w-7 text-[#F85606]" />
            <div className="text-base font-bold text-gray-900">Orders &amp; Courier</div>
            <p className="text-xs text-gray-600">Confirm orders and ship via Steadfast, Pathao, RedX, or Express.</p>
          </Link>
          <Link href="/seller/earnings" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <Wallet className="h-7 w-7 text-[#067D62]" />
            <div className="text-base font-bold text-gray-900">My Income &amp; Payouts</div>
            <p className="text-xs text-gray-600">Track earnings and request bKash, Nagad, or Bank withdrawals.</p>
          </Link>
          <Link href="/seller/boost" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <Rocket className="h-7 w-7 text-[#F85606]" />
            <div className="text-base font-bold text-gray-900">Product Boost</div>
            <p className="text-xs text-gray-600">Boost products to reach more customers, like the app.</p>
          </Link>
          <Link href="/seller/analytics" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <BarChart3 className="h-7 w-7 text-[#007185]" />
            <div className="text-base font-bold text-gray-900">Business Advisor</div>
            <p className="text-xs text-gray-600">Views, orders and sales analytics for your shop.</p>
          </Link>
          <Link href="/seller/coupons" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <TicketPercent className="h-7 w-7 text-[#CC0C39]" />
            <div className="text-base font-bold text-gray-900">Coupons &amp; Vouchers</div>
            <p className="text-xs text-gray-600">Public vouchers customers can collect.</p>
          </Link>
          <Link href="/seller/chat" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <MessageCircle className="h-7 w-7 text-[#067D62]" />
            <div className="text-base font-bold text-gray-900">Customer Chat</div>
            <p className="text-xs text-gray-600">Reply to buyer messages quickly.</p>
          </Link>
          <Link href="/seller/returns" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <RotateCcw className="h-7 w-7 text-gray-700" />
            <div className="text-base font-bold text-gray-900">Return Orders</div>
            <p className="text-xs text-gray-600">Manage returned orders for your shop.</p>
          </Link>
          <Link href="/seller/questions" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <HelpCircle className="h-7 w-7 text-[#067D62]" />
            <div className="text-base font-bold text-gray-900">Customer Q&amp;A</div>
            <p className="text-xs text-gray-600">Answer product questions &amp; reviews.</p>
          </Link>
          <button type="button" onClick={() => setShowHealth(true)} className="text-left rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2 cursor-pointer">
            <ShieldCheck className="h-7 w-7 text-emerald-600" />
            <div className="text-base font-bold text-gray-900">Account Health</div>
            <p className="text-xs text-gray-600">Store status, policy compliance &amp; stock health.</p>
          </button>
          <button type="button" onClick={() => setShowGuide(true)} className="text-left rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2 cursor-pointer">
            <BookOpen className="h-7 w-7 text-indigo-600" />
            <div className="text-base font-bold text-gray-900">Seller University</div>
            <p className="text-xs text-gray-600">Tips to sell faster, combo guide &amp; Ekanno rules.</p>
          </button>
          <Link href="/seller/settings" className="rounded-xl bg-white p-5 border border-gray-200 hover:shadow-md transition space-y-2">
            <Settings className="h-7 w-7 text-gray-700" />
            <div className="text-base font-bold text-gray-900">Store Settings</div>
            <p className="text-xs text-gray-600">Update store logo, banner, category, and location.</p>
          </Link>
        </div>
      </div>

      {showHealth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h2 className="text-base font-extrabold text-gray-900">Account Health</h2>
              <button type="button" onClick={() => setShowHealth(false)} className="rounded p-1 hover:bg-gray-100"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <p>• Store Status: <strong className="uppercase">{vendor?.status || "APPROVED"}</strong></p>
              <p>• Average Rating: <strong>{vendor?.rating && vendor.rating > 0 ? `${vendor.rating.toFixed(1)} ★` : "New Store"}</strong></p>
              <p>• Low Stock Items: <strong>{stats?.low_stock_count ?? 0}</strong></p>
              <p>• Platform Commission: <strong>5%</strong> (payout after delivery + settlement period)</p>
              <p className="font-bold text-emerald-700">• Policy Compliance: Good Standing ✓</p>
            </div>
          </div>
        </div>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h2 className="text-base font-extrabold text-gray-900">Seller University</h2>
              <button type="button" onClick={() => setShowGuide(false)} className="rounded p-1 hover:bg-gray-100"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-2 text-xs leading-relaxed text-gray-700">
              <p>1. Add crisp real product photos (up to 8 WebP images) and tag colors on photos for variants.</p>
              <p>2. Create Combo Packages &amp; Wholesale MOQ tiers to boost order value and attract bulk buyers.</p>
              <p>3. Confirm &amp; ship orders within 24 hours via courier for 5★ ratings and faster payouts.</p>
              <p>4. Read full Ekanno Vendor Terms at <Link href="/terms" className="text-emerald-700 font-bold underline">ekanno.com/terms</Link>.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}