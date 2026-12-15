import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "Ekanno (একান্ন) privacy policy: how we collect, use and protect your data for online shopping in Bangladesh.",
  path: "/privacy",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
