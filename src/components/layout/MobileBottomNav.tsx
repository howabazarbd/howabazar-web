"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Store, Flame, User } from "lucide-react";
import { useTranslation } from "@/core/i18n/useTranslation";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t, pick } = useTranslation();
  // App product detail has no bottom navbar (its own Store/Add/Buy bar).
  if (pathname?.startsWith("/product/")) return null;
  const items = [
    { href: "/", label: t("home"), icon: Home, match: (p: string) => p === "/" },
    { href: "/category/all", label: t("category"), icon: LayoutGrid, match: (p: string) => p.startsWith("/category") },
    { href: "/shop", label: t("shop"), icon: Store, match: (p: string) => p.startsWith("/shop") },
    { href: "/deals", label: pick("Deals", "ডিলস"), icon: Flame, match: (p: string) => p.startsWith("/deals") || p.startsWith("/flash-deals") },
    { href: "/account", label: pick("Account", "অ্যাকাউন্ট"), icon: User, match: (p: string) => p.startsWith("/account") },
  ];
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]">
      <div className="grid h-[58px] grid-cols-5 items-center">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 ${active ? "text-brand-red" : "text-gray-500"}`}>
              <Icon className={`h-5 w-5 shrink-0 ${active ? "ek-nav-active" : ""}`} />
              <span className={`truncate max-w-full text-[10px] leading-tight ${active ? "font-bold" : "font-medium"}`}>{item.label}</span>
              <span className={`h-0.5 w-5 rounded ${active ? "bg-brand-red" : "bg-transparent"}`} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}