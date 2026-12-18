import type { Metadata } from "next";
import { pageMetadata, jsonLdScript } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQ — Delivery, COD, Returns",
  description: "Ekanno (একান্ন) frequently asked questions: Cash on Delivery, delivery time and charges across Bangladesh, 7-day returns, Google/Facebook login.",
  path: "/faq",
});

const faqJsonLd = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "How do I pay?", "acceptedAnswer": {"@type": "Answer", "text": "Orders are currently paid by Cash on Delivery (COD) nationwide; online bKash/Nagad payment is not available at checkout yet. After a return is approved, refunds are sent via mobile banking, bank transfer, or cash as agreed."}}, {"@type": "Question", "name": "How long does delivery take?", "acceptedAnswer": {"@type": "Answer", "text": "Standard delivery takes 1-2 days inside Dhaka District and 2-4 days in all other districts. Express delivery is a faster option where available; the estimated time is confirmed for your order and may vary by area and courier."}}, {"@type": "Question", "name": "What is the delivery charge?", "acceptedAnswer": {"@type": "Answer", "text": "Inside Dhaka 70 BDT standard / 120 BDT express; outside Dhaka 120 BDT standard / 150 BDT express."}}, {"@type": "Question", "name": "Can I return a product?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, within 7 days of delivery if damaged, defective, expired, incomplete, or significantly different from the description."}}, {"@type": "Question", "name": "How do I sign in?", "acceptedAnswer": {"@type": "Answer", "text": "Tap Continue with Google or Continue with Facebook on the sign-in page. No password needed."}},{"@type": "Question", "name": "Is Cash on Delivery available?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, Cash on Delivery is available across all 64 districts of Bangladesh. Pay when you receive your product."}},{"@type": "Question", "name": "Do you deliver to Kushtia?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, Ekanno is based in Kushtia and delivers in Kushtia and all other districts. Outside Dhaka standard delivery is 2-4 days, charge 120 BDT."}},{"@type": "Question", "name": "Can I buy wholesale?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, visit the Wholesale section on Ekanno for wholesale products and prices for shops and resellers across Bangladesh."}},{"@type": "Question", "name": "Can I open a vendor shop?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, sellers in Bangladesh can open a vendor shop on Ekanno and sell with Cash on Delivery. Tap Sell to apply."}},{"@type": "Question", "name": "Where can I buy cheap products online in Bangladesh?", "acceptedAnswer": {"@type": "Answer", "text": "On Ekanno (ekanno.com) you can shop fashion, electronics and daily essentials from local vendor shops with Cash on Delivery across Bangladesh."}}]};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd)} />
      {children}
    </>
  );
}
