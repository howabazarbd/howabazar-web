"use client";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PRIVACY_SECTIONS, ABOUT_INFO } from "@/core/legal/legalContent";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function LegalPage() {
  const { lang, pick } = useTranslation();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-brand-red" />
            <h1 className="text-xl font-extrabold text-gray-900">{pick("Privacy Policy", "গোপনীয়তা নীতিমালা")}</h1>
          </div>
          <Link href="/" className="text-xs font-bold text-brand-red hover:underline">{pick("Back to Mall", "হোমে ফিরুন")}</Link>
        </div>
        {PRIVACY_SECTIONS.map((sec) => (
          <section key={sec.headingEn} className="space-y-1.5">
            <h2 className="text-sm font-extrabold text-gray-900">{lang === "bn" ? sec.headingBn : sec.headingEn}</h2>
            <p className="text-xs sm:text-sm leading-relaxed text-gray-600">{lang === "bn" ? sec.bodyBn : sec.bodyEn}</p>
          </section>
        ))}
        <div className="rounded-xl bg-gray-50 p-4 border text-xs text-gray-600 space-y-1">
          <div className="font-bold text-gray-900">{pick("Compliance & Support", "আইনি সহায়তা ও যোগাযোগ")}</div>
          <div>Email: {ABOUT_INFO.supportEmail}</div>
          <div>Address: {ABOUT_INFO.hqAddress}</div>
          <div>
            <Link href="/account-deletion" className="font-bold text-brand-red hover:underline">{pick("Delete your account", "অ্যাকাউন্ট মুছুন")}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}