"use client";
import Link from "next/link";
import { ABOUT_INFO } from "@/core/legal/legalContent";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function AboutPage() {
  const { lang, pick } = useTranslation();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h1 className="text-xl font-extrabold text-gray-900">{lang === "bn" ? ABOUT_INFO.titleBn : ABOUT_INFO.titleEn}</h1>
          <Link href="/" className="text-xs font-bold text-brand-red hover:underline">{pick("Home", "হোম")}</Link>
        </div>
        <p className="text-sm leading-relaxed text-gray-700">{lang === "bn" ? ABOUT_INFO.bodyBn : ABOUT_INFO.bodyEn}</p>
        <div className="grid sm:grid-cols-3 gap-2 pt-2 text-xs font-bold">
          <Link href="/terms" className="rounded-lg border p-3 text-center hover:border-brand-red">📜 {pick("Terms & Conditions", "শর্তাবলী")}</Link>
          <Link href="/privacy" className="rounded-lg border p-3 text-center hover:border-brand-red">🔒 {pick("Privacy Policy", "গোপনীয়তা নীতি")}</Link>
          <Link href="/refund-policy" className="rounded-lg border p-3 text-center hover:border-brand-red">↩️ {pick("Return & Refund", "রিটার্ন ও রিফান্ড")}</Link>
        </div>
        <div className="rounded-xl bg-gray-50 p-4 border text-xs text-gray-600 space-y-1">
          <div>Email: {ABOUT_INFO.supportEmail}</div>
          <div>HQ: {ABOUT_INFO.hqAddress}</div>
        </div>
      </div>
    </div>
  );
}