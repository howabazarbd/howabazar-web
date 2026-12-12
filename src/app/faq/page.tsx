"use client";
import Link from "next/link";
import { InfoPageShell } from "@/components/common/InfoPageShell";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function FaqPage() {
  const { pick } = useTranslation();
  const faqs = [
    {
      qEn: "How do I pay?",
      qBn: "পেমেন্ট কীভাবে করব?",
      aEn: "Cash on Delivery (COD) is available nationwide. Refunds are issued via bKash, Nagad, or bank transfer.",
      aBn: "সারাদেশে ক্যাশ অন ডেলিভারি (COD) আছে। রিফান্ড বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে দেওয়া হয়।",
    },
    {
      qEn: "How long does delivery take?",
      qBn: "ডেলিভারি পেতে কতদিন লাগবে?",
      aEn: "Standard delivery within Kushtia District takes 1–3 working days (max 5 days) and 3–10 working days across other districts of Bangladesh.",
      aBn: "কুষ্টিয়া জেলায় ১–৩ কর্মদিবস (সর্বোচ্চ ৫ দিন) এবং অন্যান্য জেলায় ৩–১০ কর্মদিবসের মধ্যে ডেলিভারি সম্পন্ন করা হয়।",
    },
    {
      qEn: "What is the delivery charge?",
      qBn: "ডেলিভারি চার্জ কত?",
      aEn: "Delivery charge is shown at checkout by district: Kushtia ৳60–80, nationwide ৳120–150, depending on the courier option you choose.",
      aBn: "ডেলিভারি চার্জ জেলা অনুযায়ী চেকআউটে দেখানো হয়: কুষ্টিয়া ৳৬০–৮০, সারাদেশ ৳১২০–১৫০ — কুরিয়ার অপশন অনুযায়ী।",
    },
    {
      qEn: "Can I return a product?",
      qBn: "পণ্য ফেরত দেওয়া যাবে?",
      aEn: "Yes — within 7 days of delivery if the item is damaged, defective, expired, incomplete, or significantly different from the description.",
      aBn: "হ্যাঁ — পণ্য ক্ষতিগ্রস্ত, ত্রুটিপূর্ণ, মেয়াদোত্তীর্ণ, অসম্পূর্ণ বা বিবরণের সাথে অমিল হলে ডেলিভারির ৭ দিনের মধ্যে রিটার্ন করা যাবে।",
    },
    {
      qEn: "How do I sign in?",
      qBn: "লগইন কীভাবে করব?",
      aEn: "Tap Continue with Google on the sign-in page — no password needed. New accounts are created automatically.",
      aBn: "সাইন ইন পেজে Continue with Google চাপুন — পাসওয়ার্ড লাগবে না। নতুন অ্যাকাউন্ট নিজে থেকেই তৈরি হবে।",
    },
  ];
  return (
    <InfoPageShell titleEn="Frequently Asked Questions" titleBn="সাধারণ জিজ্ঞাসা">
      {faqs.map((f) => (
        <section key={f.qEn} className="space-y-1">
          <h2 className="text-sm font-extrabold text-gray-900">{pick(f.qEn, f.qBn)}</h2>
          <p className="text-xs sm:text-sm leading-relaxed text-gray-600">{pick(f.aEn, f.aBn)}</p>
        </section>
      ))}
      <p className="text-xs text-gray-500">
        <Link href="/login" className="font-bold text-brand-red hover:underline">
          {pick("Sign in with Google", "Google দিয়ে লগইন")}
        </Link>{" "}
        ·{" "}
        <Link href="/returns" className="font-bold text-brand-red hover:underline">
          {pick("Returns & refunds", "রিটার্ন ও রিফান্ড")}
        </Link>
      </p>
    </InfoPageShell>
  );
}
