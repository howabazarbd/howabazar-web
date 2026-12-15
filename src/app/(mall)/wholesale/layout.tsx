import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Wholesale Market Bangladesh — পাইকারি বাজার",
  description: "Buy wholesale products in bulk on Ekanno (একান্ন), Bangladesh wholesale market for retailers and resellers with delivery across all 64 districts.",
  path: "/wholesale",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
