"use client";
import Link from "next/link";
import { useTranslation } from "@/core/i18n/useTranslation";

export function DesktopFooter() {
  const { pick } = useTranslation();
  return (
    <footer className="hidden lg:block mt-6 bg-brand-navyLight text-gray-200">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="w-full bg-[#37475A] py-2.5 text-center text-xs font-bold text-white hover:bg-[#485769] transition cursor-pointer"
      >
        {pick("Back to top", "উপরে ফিরে যান")}
      </button>

      <div className="mx-auto grid max-w-[1200px] grid-cols-4 gap-6 px-6 py-6 text-sm">
        <div>
          <h4 className="font-bold text-white mb-2">{pick("Get to Know Us", "আমাদের সম্পর্কে")}</h4>
          <ul className="space-y-1.5 text-xs text-gray-300">
            <li><Link href="/about" className="hover:underline">About HowaBazar</Link></li>
            <li><Link href="/" className="hover:underline">HowaMall Bangladesh</Link></li>
            <li><Link href="/shop" className="hover:underline">Kushtia Local Stores</Link></li>
            <li><Link href="/category/all" className="hover:underline">All Categories</Link></li>
            <li><Link href="/wholesale" className="hover:underline">Wholesale</Link></li>
            <li><Link href="/faq" className="hover:underline">FAQ</Link></li>
            <li><Link href="/terms" className="hover:underline">Terms &amp; Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2">{pick("Make Money with Us", "ব্যবসা করুন")}</h4>
          <ul className="space-y-1.5 text-xs text-gray-300">
            <li><Link href="/seller" className="hover:underline">Sell on HowaMall</Link></li>
            <li><Link href="/combos" className="hover:underline">Combo Deals Program</Link></li>
            <li><Link href="/deals" className="hover:underline">Today&apos;s Deals</Link></li>
            <li><Link href="/privacy" className="hover:underline">Privacy Policy</Link></li>
            <li><Link href="/account-deletion" className="hover:underline">Delete Account</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2">{pick("Buyer Protection", "ক্রেতা সুরক্ষা")}</h4>
          <ul className="space-y-1.5 text-xs text-gray-300">
            <li><Link href="/account/orders" className="hover:underline">Track Your Orders</Link></li>
            <li><Link href="/account/addresses" className="hover:underline">Shipping &amp; Delivery</Link></li>
            <li><Link href="/refund-policy" className="hover:underline">Return &amp; Refund Policy</Link></li>
            <li><Link href="/account" className="hover:underline">Your Account</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2">{pick("Delivery Focus", "ডেলিভারি নেটওয়ার্ক")}</h4>
          <p className="text-xs text-gray-300 leading-relaxed">
            {pick(
              "Express Delivery in Dhaka & Cash on Delivery across all 64 districts of Bangladesh.",
              "ঢাকায় এক্সপ্রেস ডেলিভারি ও সারা বাংলাদেশের ৬৪ জেলায় ক্যাশ অন ডেলিভারি সুবিধা।"
            )}
          </p>
        </div>
      </div>

      <div className="bg-brand-navy py-3.5 text-center text-xs text-gray-400 border-t border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ekanno-logo.svg" alt="Ekanno" width={144} height={26} className="mx-auto mb-2 h-[26px] w-auto rounded-md bg-white px-2 py-1" />
        © {new Date().getFullYear()} Ekanno.
      </div>
    </footer>
  );
}