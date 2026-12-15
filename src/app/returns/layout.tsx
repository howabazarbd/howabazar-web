import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Returns & Refund Policy",
  description: "Ekanno (একান্ন) 7-day return policy for damaged, defective or wrong items, with refunds via bKash, Nagad or bank transfer.",
  path: "/returns",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
