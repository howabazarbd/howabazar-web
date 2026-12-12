"use client";
import Link from "next/link";
import { InfoPageShell } from "@/components/common/InfoPageShell";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function HelpPage() {
  const { pick } = useTranslation();
  const links = [
    { href: "/account/orders", en: "Track your orders", bn: "অর্ডারের অবস্থা দেখুন" },
    { href: "/returns", en: "Returns & refunds", bn: "রিটার্ন ও রিফান্ড" },
    { href: "/faq", en: "Frequently asked questions", bn: "সাধারণ জিজ্ঞাসা" },
    { href: "/forgot-password", en: "Forgot password", bn: "পাসওয়ার্ড ভুলে গেছেন" },
    { href: "/contact", en: "Contact support", bn: "সাপোর্টে যোগাযোগ" },
    { href: "/sell", en: "Sell on HowaBazar", bn: "হাওয়াবাজারে বিক্রি করুন" },
  ];
  return (
    <InfoPageShell titleEn="Help Centre" titleBn="সহায়তা কেন্দ্র">
      <p>{pick("Choose a topic below, or email support if you still need help.", "নিচ থেকে বিষয় বেছে নিন, অথবা সাপোর্টে ইমেইল করুন।")}</p>
      <div className="grid sm:grid-cols-2 gap-2">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-lg border p-3 text-center text-xs font-bold hover:border-brand-red">
            {pick(l.en, l.bn)}
          </Link>
        ))}
      </div>
    </InfoPageShell>
  );
}
