import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "Delete Your Account",
  description: "How to delete your Ekanno (একান্ন) account and data.",
  path: "/account-deletion",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
