import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SITE_KEYWORDS, organizationJsonLd, jsonLdScript } from "@/core/seo";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/manifest.json",
  title: { default: SITE_TITLE, template: "%s | Ekanno" },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: "Ekanno", url: SITE_URL }],
  creator: "Ekanno",
  publisher: "Ekanno",
  category: "shopping",
  applicationName: SITE_NAME,
  alternates: {
    canonical: SITE_URL,
    languages: { "bn-BD": SITE_URL, en: SITE_URL, "x-default": SITE_URL },
  },
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  icons: {
    icon: [{ url: "/icon?v=3", type: "image/png", sizes: "512x512" }],
    shortcut: ["/favicon.ico?v=3"],
    apple: [{ url: "/apple-icon?v=3", type: "image/png", sizes: "512x512" }],
  },
  openGraph: {
    title: SITE_TITLE, description: SITE_DESCRIPTION, url: SITE_URL,
    type: "website", locale: "bn_BD", alternateLocale: ["en_US"], siteName: SITE_NAME,
    images: [{ url: "/og-image", width: 1200, height: 630, alt: "Ekanno — Mall, Marketplace, Social, Wholesale", type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION,
    images: ["/og-image"],
  },
  other: {
    "geo.region": "BD", "geo.placename": "Kushtia, Bangladesh",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={inter.variable}>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(organizationJsonLd)} />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
