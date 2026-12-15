import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Help Centre",
  description: "Ekanno (একান্ন) help centre: ordering, delivery, Cash on Delivery, returns and account help for Bangladesh online shopping.",
  path: "/help",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
