"use client";
import Link from "next/link";
import { InfoPageShell } from "@/components/common/InfoPageShell";
import { REFUND_SECTIONS } from "@/core/legal/legalContent";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function ReturnsPage() {
  const { lang, pick } = useTranslation();
  return (
    <InfoPageShell titleEn="Returns & Refunds" titleBn="রিটার্ন ও রিফান্ড">
      {REFUND_SECTIONS.map((sec) => (
        <section key={sec.headingEn} className="space-y-1.5">
          <h2 className="text-sm font-extrabold text-gray-900">{lang === "bn" ? sec.headingBn : sec.headingEn}</h2>
          <p className="text-xs sm:text-sm leading-relaxed text-gray-600">{lang === "bn" ? sec.bodyBn : sec.bodyEn}</p>
        </section>
      ))}
      <p className="text-xs sm:text-sm text-gray-600">
        {pick("To start a return, go to your account orders or contact support.", "রিটার্ন শুরু করতে আপনার অ্যাকাউন্টের অর্ডার থেকে যান বা সাপোর্টে যোগাযোগ করুন।")}{" "}
        <Link href="/account/returns" className="font-bold text-brand-red hover:underline">
          {pick("My returns", "আমার রিটার্ন")}
        </Link>
      </p>
    </InfoPageShell>
  );
}
