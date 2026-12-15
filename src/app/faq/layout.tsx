import type { Metadata } from "next";
import { pageMetadata, jsonLdScript } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQ — Delivery, COD, Returns",
  description: "Ekanno (একান্ন) frequently asked questions: Cash on Delivery, delivery time and charges across Bangladesh, 7-day returns, Google/Facebook login.",
  path: "/faq",
});

const faqJsonLd = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "How do I pay?", "acceptedAnswer": {"@type": "Answer", "text": "Cash on Delivery (COD) is available nationwide. Refunds are issued via bKash, Nagad, or bank transfer."}}, {"@type": "Question", "name": "How long does delivery take?", "acceptedAnswer": {"@type": "Answer", "text": "Standard delivery takes 1-2 days inside Dhaka District and 2-4 days in all other districts. Express delivery is 6-12 hours inside Dhaka and 1-2 days outside Dhaka."}}, {"@type": "Question", "name": "What is the delivery charge?", "acceptedAnswer": {"@type": "Answer", "text": "Inside Dhaka 70 BDT standard / 120 BDT express; outside Dhaka 120 BDT standard / 150 BDT express."}}, {"@type": "Question", "name": "Can I return a product?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, within 7 days of delivery if damaged, defective, expired, incomplete, or significantly different from the description."}}, {"@type": "Question", "name": "How do I sign in?", "acceptedAnswer": {"@type": "Answer", "text": "Tap Continue with Google or Continue with Facebook on the sign-in page. No password needed."}}]};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd)} />
      {children}
    </>
  );
}
