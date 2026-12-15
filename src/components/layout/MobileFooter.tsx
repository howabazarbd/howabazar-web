"use client";
import Link from "next/link";
import { useTranslation } from "@/core/i18n/useTranslation";

export function MobileFooter() {
  const { pick } = useTranslation();
  const links = [
    { href: "/about", en: "About", bn: "আমাদের সম্পর্কে" },
    { href: "/help", en: "Help", bn: "সহায়তা" },
    { href: "/faq", en: "FAQ", bn: "জিজ্ঞাসা" },
    { href: "/returns", en: "Returns", bn: "রিটার্ন" },
    { href: "/contact", en: "Contact", bn: "যোগাযোগ" },
    { href: "/category/all", en: "Categories", bn: "ক্যাটাগরি" },
    { href: "/wholesale", en: "Wholesale", bn: "পাইকারি" },
    { href: "/shop", en: "Shops", bn: "দোকান" },
    { href: "/sell", en: "Sell", bn: "বিক্রি করুন" },
    { href: "/terms", en: "Terms", bn: "শর্তাবলী" },
    { href: "/privacy", en: "Privacy", bn: "গোপনীয়তা" },
    { href: "/account-deletion", en: "Delete Account", bn: "অ্যাকাউন্ট মুছুন" },
  ];
  return (
    <footer className="lg:hidden mt-6 bg-brand-navyLight text-gray-200">
      <nav aria-label="Footer" className="grid grid-cols-4 gap-2 px-4 py-4 text-center text-[11px] font-semibold">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="py-1 hover:underline">
            {pick(l.en, l.bn)}
          </Link>
        ))}
      </nav>
      <div className="bg-brand-navy py-3 text-center text-[11px] text-gray-400 border-t border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ekanno-logo.svg" alt="Ekanno" width={144} height={26} className="mx-auto mb-2 h-[26px] w-auto rounded-md bg-white px-2 py-1" />
        © {new Date().getFullYear()} Ekanno.
      </div>
    </footer>
  );
}
