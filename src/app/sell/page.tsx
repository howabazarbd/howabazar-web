"use client";
import Link from "next/link";
import { InfoPageShell } from "@/components/common/InfoPageShell";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function SellPage() {
  const { pick } = useTranslation();
  return (
    <InfoPageShell titleEn="Sell on HowaBazar" titleBn="হাওয়াবাজারে বিক্রি করুন">
      <p>
        {pick(
          "HowaBazar & HowaMall is a multi-vendor marketplace built to empower local businesses and verified vendors, starting from Kushtia District and expanding across all 64 districts of Bangladesh.",
          "হাওয়াবাজার ও হাওয়ামল কুষ্টিয়া জেলা থেকে শুরু করে সারা বাংলাদেশের ৬৪ জেলার স্থানীয় ব্যবসায়ী ও যাচাইকৃত বিক্রেতাদের জন্য একটি মাল্টি-ভেন্ডর মার্কেটপ্লেস।"
        )}
      </p>
      <p>
        {pick(
          "Vendors are responsible for product authenticity, accurate pricing, stock availability, and warranty. HowaBazar facilitates order processing, customer support, and dispute resolution.",
          "পণ্যের গুণগত মান, সঠিক মূল্য, স্টক ও ওয়ারেন্টির দায়িত্ব বিক্রেতার। হাওয়াবাজার অর্ডার পরিচালনা, কাস্টমার সাপোর্ট ও বিরোধ নিষ্পত্তিতে সহায়তা করে।"
        )}
      </p>
      <p>
        <Link href="/seller" className="inline-block rounded-lg bg-brand-red px-6 py-2.5 text-sm font-bold text-white">
          {pick("Go to Seller Centre", "সেলার সেন্টারে যান")}
        </Link>
      </p>
    </InfoPageShell>
  );
}
