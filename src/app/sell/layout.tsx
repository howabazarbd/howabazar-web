import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sell on Ekanno — Open Your Online Shop in Bangladesh",
  description: "Open your vendor shop on Ekanno (একান্ন) free, sell to customers across Bangladesh with Cash on Delivery, marketplace and TansonBook social reach. বিক্রেতা হিসেবে যোগ দিন।",
  path: "/sell",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
