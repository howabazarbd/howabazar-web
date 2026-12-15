import type { Metadata } from "next";

export function buildMallMetadata(
  title: string,
  description = "Ekanno — Kushtia & Bangladesh's fastest online shopping mall and marketplace."
): Metadata {
  return {
    title: `${title} | Ekanno`,
    description,
    openGraph: {
      title: `${title} | Ekanno`,
      description,
      type: "website",
      locale: "en_US",
      siteName: "Ekanno",
    },
  };
}