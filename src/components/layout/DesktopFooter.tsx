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
            <li><Link href="/about" className="hover:underline">{pick("About Ekanno", "একান্ন সম্পর্কে")}</Link></li>
            <li><Link href="/" className="hover:underline">{pick("Ekanno Bangladesh", "একান্ন বাংলাদেশ")}</Link></li>
            <li><Link href="/shop" className="hover:underline">{pick("Official Stores", "অফিশিয়াল স্টোর")}</Link></li>
            <li><Link href="/category/all" className="hover:underline">{pick("All Categories", "সব ক্যাটাগরি")}</Link></li>
            <li><Link href="/wholesale" className="hover:underline">{pick("Wholesale", "পাইকারি")}</Link></li>
            <li><Link href="/faq" className="hover:underline">{pick("FAQ", "জিজ্ঞাসা")}</Link></li>
            <li><Link href="/terms" className="hover:underline">{pick("Terms & Conditions", "শর্তাবলী")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2">{pick("Make Money with Us", "ব্যবসা করুন")}</h4>
          <ul className="space-y-1.5 text-xs text-gray-300">
            <li><Link href="/seller" className="hover:underline">{pick("Sell on Ekanno", "একান্নতে বিক্রি করুন")}</Link></li>
            <li><Link href="/combos" className="hover:underline">{pick("Combo Deals Program", "কম্বো ডিল প্রোগ্রাম")}</Link></li>
            <li><Link href="/deals" className="hover:underline">{pick("Today's Deals", "আজকের ডিলস")}</Link></li>
            <li><Link href="/privacy" className="hover:underline">{pick("Privacy Policy", "গোপনীয়তা নীতি")}</Link></li>
            <li><Link href="/account-deletion" className="hover:underline">{pick("Delete Account", "অ্যাকাউন্ট মুছুন")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2">{pick("Buyer Protection", "ক্রেতা সুরক্ষা")}</h4>
          <ul className="space-y-1.5 text-xs text-gray-300">
            <li><Link href="/account/orders" className="hover:underline">{pick("Track Your Orders", "অর্ডার ট্র্যাক করুন")}</Link></li>
            <li><Link href="/account/addresses" className="hover:underline">{pick("Shipping & Delivery", "শিপিং ও ডেলিভারি")}</Link></li>
            <li><Link href="/refund-policy" className="hover:underline">{pick("Return & Refund Policy", "রিটার্ন ও রিফান্ড নীতি")}</Link></li>
            <li><Link href="/account" className="hover:underline">{pick("Your Account", "আপনার অ্যাকাউন্ট")}</Link></li>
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
        <img src="/ekanno-logo-white.svg" alt="Ekanno" width={144} height={26} className="mx-auto mb-2 h-[26px] w-auto" />
        © 2026 Ekanno.com
      </div>
    </footer>
  );
}