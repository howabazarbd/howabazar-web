import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://ekanno.com"),
  manifest: "/manifest.json",
  title: "Ekanno | Kushtia & Bangladesh's Online Shopping Mall",
  description: "Shop fashion, electronics, combos, local Kushtia stores, and classifieds with fast Cash on Delivery.",
  icons: {
    icon: [{ url: "/ekanno-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/ekanno-icon.svg"],
    apple: [{ url: "/ekanno-icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Ekanno | Kushtia & Bangladesh's Online Shopping Mall",
    description: "Shop fashion, electronics, combos, local Kushtia stores, and classifieds with fast Cash on Delivery.",
    type: "website",
    locale: "en_US",
    siteName: "Ekanno",
    images: [{ url: "/ekanno-logo.svg", width: 1690, height: 306, alt: "Ekanno" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ekanno | Kushtia & Bangladesh's Online Shopping Mall",
    description: "Shop fashion, electronics, combos, local Kushtia stores, and classifieds with fast Cash on Delivery.",
    images: ["/ekanno-logo.svg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased"><AppShell>{children}</AppShell></body>
    </html>
  );
}