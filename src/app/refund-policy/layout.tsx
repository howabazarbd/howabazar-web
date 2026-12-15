import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Refund Policy",
  description: "Ekanno (একান্ন) refund policy: Cash on Delivery orders, bKash/Nagad/bank refunds and timelines.",
  path: "/refund-policy",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
