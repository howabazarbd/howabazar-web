import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Ekanno",
  description: "Contact Ekanno (একান্ন) customer support, Kushtia, Bangladesh. Email support@ekanno.com for order, delivery and seller help.",
  path: "/contact",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
