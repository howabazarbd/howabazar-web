import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description: "Ekanno (একান্ন) terms of service for buyers and sellers on Bangladesh online shopping mall and marketplace.",
  path: "/terms",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
