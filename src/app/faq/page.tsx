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
      aEn: "Orders are currently paid by Cash on Delivery (COD) nationwide — online bKash/Nagad payment is not available at checkout yet. After a return is approved, refunds are sent via mobile banking, bank transfer, or cash as agreed.",
      aBn: "বর্তমানে সারাদেশে ক্যাশ অন ডেলিভারি (COD)-তে পেমেন্ট হয় — চেকআউটে অনলাইন বিকাশ/নগদ পেমেন্ট এখনো নেই। রিটার্ন অনুমোদনের পর রিফান্ড মোবাইল ব্যাংকিং, ব্যাংক ট্রান্সফার বা সম্মতভাবে নগদে পাঠানো হয়।",
    },
    {
      qEn: "How long does delivery take?",
      qBn: "ডেলিভারি পেতে কতদিন লাগবে?",
      aEn: "Standard delivery takes 1–2 days inside Dhaka District and 2–4 days in all other districts. Express delivery is a faster option where available; the estimated time is confirmed for your order and may vary by area and courier.",
      aBn: "স্ট্যান্ডার্ড ডেলিভারি ঢাকা জেলায় ১–২ দিন এবং অন্যান্য সব জেলায় ২–৪ দিন। এক্সপ্রেস যেখানে পাওয়া যায় সেখানে দ্রুততর বিকল্প; আনুমানিক সময় আপনার অর্ডারের জন্য নিশ্চিত করা হবে এবং এলাকা ও কুরিয়ার অনুযায়ী বদলাতে পারে।",
    },
    {
      qEn: "What is the delivery charge?",
      qBn: "ডেলিভারি চার্জ কত?",
      aEn: "Delivery charge is shown at checkout by district: inside Dhaka ৳70 (standard) / ৳120 (express); outside Dhaka ৳120 (standard) / ৳150 (express).",
      aBn: "ডেলিভারি চার্জ জেলা অনুযায়ী চেকআউটে দেখানো হয়: ঢাকার ভেতরে ৳৭০ (স্ট্যান্ডার্ড) / ৳১২০ (এক্সপ্রেস); ঢাকার বাইরে ৳১২০ (স্ট্যান্ডার্ড) / ৳১৫০ (এক্সপ্রেস)।",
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
      aEn: "Tap Continue with Google or Continue with Facebook on the sign-in page — no password needed. New accounts are created automatically.",
      aBn: "সাইন ইন পেজে Continue with Google বা Continue with Facebook চাপুন — পাসওয়ার্ড লাগবে না। নতুন অ্যাকাউন্ট নিজে থেকেই তৈরি হবে।",
    },
    {
      qEn: "Is Cash on Delivery available?",
      qBn: "ক্যাশ অন ডেলিভারি আছে কি?",
      aEn: "Yes, Cash on Delivery is available across all 64 districts of Bangladesh. Pay when you receive your product.",
      aBn: "হ্যাঁ, সারা বাংলাদেশের ৬৪ জেলায় ক্যাশ অন ডেলিভারি আছে। পণ্য হাতে পেয়ে টাকা পরিশোধ করুন।",
    },
    {
      qEn: "Do you deliver to Kushtia?",
      qBn: "কুষ্টিয়ায় ডেলিভারি পাব কি?",
      aEn: "Yes, Ekanno is based in Kushtia and delivers in Kushtia and all other districts. Outside Dhaka standard delivery is 2-4 days, charge 120 BDT.",
      aBn: "হ্যাঁ, একান্ন কুষ্টিয়া থেকে পরিচালিত এবং কুষ্টিয়াসহ সব জেলায় ডেলিভারি দেয়। ঢাকার বাইরে স্ট্যান্ডার্ড ডেলিভারি ২-৪ দিন, চার্জ ৳১২০।",
    },
    {
      qEn: "Can I buy wholesale?",
      qBn: "পাইকারি কিনতে পারব কি?",
      aEn: "Yes, visit the Wholesale section on Ekanno for wholesale products and prices for shops and resellers across Bangladesh.",
      aBn: "হ্যাঁ, একান্নের Wholesale অংশে দোকান ও রিসেলারদের জন্য পাইকারি পণ্য ও দাম দেখতে পারবেন।",
    },
    {
      qEn: "Can I open a vendor shop?",
      qBn: "আমি কি vendor shop খুলতে পারব?",
      aEn: "Yes, sellers in Bangladesh can open a vendor shop on Ekanno and sell with Cash on Delivery. Tap Sell to apply.",
      aBn: "হ্যাঁ, বাংলাদেশের বিক্রেতারা একান্নে vendor shop খুলে ক্যাশ অন ডেলিভারিতে বিক্রি করতে পারবেন। Sell অপশন থেকে আবেদন করুন।",
    },
    {
      qEn: "Where can I buy cheap products online in Bangladesh?",
      qBn: "সস্তা প্রোডাক্ট অনলাইনে কোথায় কিনব?",
      aEn: "On Ekanno (ekanno.com) you can shop fashion, electronics and daily essentials from local vendor shops with Cash on Delivery across Bangladesh.",
      aBn: "একান্নে (ekanno.com) স্থানীয় vendor shop থেকে ফ্যাশন, ইলেকট্রনিক্স ও নিত্যপ্রয়োজনীয় সস্তা প্রোডাক্ট ক্যাশ অন ডেলিভারিতে কিনতে পারবেন।",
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
