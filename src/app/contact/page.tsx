"use client";
import Link from "next/link";
import { InfoPageShell } from "@/components/common/InfoPageShell";
import { ABOUT_INFO } from "@/core/legal/legalContent";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function ContactPage() {
  const { pick } = useTranslation();
  return (
    <InfoPageShell titleEn="Contact Us" titleBn="যোগাযোগ করুন">
      <p>
        {pick(
          "For order, delivery, return or vendor questions, email us and include your order number if you have one.",
          "অর্ডার, ডেলিভারি, রিটার্ন বা বিক্রেতা সংক্রান্ত প্রশ্নে ইমেইল করুন; অর্ডার নম্বর থাকলে সেটি লিখুন।"
        )}
      </p>
      <p>
        Email:{" "}
        <a href={`mailto:${ABOUT_INFO.supportEmail}`} className="font-bold text-brand-red hover:underline">
          {ABOUT_INFO.supportEmail}
        </a>
      </p>
      <p>HQ: {ABOUT_INFO.hqAddress}</p>
      <p className="text-xs text-gray-500">
        {pick("You can also track orders from your account.", "অ্যাকাউন্ট থেকেও অর্ডারের অবস্থা দেখতে পারবেন।")}{" "}
        <Link href="/account/orders" className="font-bold text-brand-red hover:underline">
          {pick("My orders", "আমার অর্ডার")}
        </Link>
      </p>
    </InfoPageShell>
  );
}
