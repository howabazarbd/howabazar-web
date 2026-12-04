import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  manifest: "/manifest.json",
  title: "HowaMall & HowaBazar | Kushtia & Bangladesh's Online Shopping Mall",
  description: "Shop fashion, electronics, combos, local Kushtia stores, and HowaMarket classifieds with fast Cash on Delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased"><AppShell>{children}</AppShell></body>
    </html>
  );
}