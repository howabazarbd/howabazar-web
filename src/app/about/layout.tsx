import type { Metadata } from "next";
import { pageMetadata } from "@/core/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Ekanno একান্ন",
  description: "Ekanno (একান্ন) is Bangladesh's online shopping mall, marketplace, wholesale platform and TansonBook social community, born in Kushtia, serving all 64 districts.",
  path: "/about",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
