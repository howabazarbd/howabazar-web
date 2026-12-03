import type { Metadata } from "next";

export function buildMallMetadata(
  title: string,
  description = "HowaBazar & HowaMall — Kushtia & Bangladesh's fastest online shopping mall and marketplace."
): Metadata {
  return {
    title: `${title} | HowaBazar`,
    description,
    openGraph: {
      title: `${title} | HowaBazar`,
      description,
      type: "website",
      locale: "en_US",
      siteName: "HowaBazar",
    },
  };
}