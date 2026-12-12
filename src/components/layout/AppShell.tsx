"use client";
import { DesktopHeader } from "./DesktopHeader";
import { DesktopSubNav } from "./DesktopSubNav";
import { DesktopFooter } from "./DesktopFooter";
import { MobileBottomNav } from "./MobileBottomNav";
import { MobileFooter } from "./MobileFooter";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-brand-bg">
      <DesktopHeader />
      <DesktopSubNav />
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>
      <DesktopFooter />
      <MobileFooter />
      <MobileBottomNav />
    </div>
  );
}