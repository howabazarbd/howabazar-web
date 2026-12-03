"use client";
import Link from "next/link";
import { ShoppingCart, Heart, MessageSquare, ArrowUp } from "lucide-react";
import { useCartStore } from "@/state/useCartStore";

export function DesktopQuickDock() {
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  return (
    <aside className="hidden lg:flex fixed right-3 bottom-24 z-40 flex-col gap-2">
      <Link href="/cart" title="Cart" className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-800 shadow-lg border border-gray-200 hover:border-brand-red hover:text-brand-red transition">
        <ShoppingCart className="h-5 w-5" />
        {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-bold text-white">{cartCount}</span>}
      </Link>
      <Link href="/account/wishlist" title="Wishlist" className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-800 shadow-lg border border-gray-200 hover:border-brand-red hover:text-brand-red transition"><Heart className="h-5 w-5" /></Link>
      <Link href="/account/messages" title="Messages" className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-800 shadow-lg border border-gray-200 hover:border-brand-red hover:text-brand-red transition"><MessageSquare className="h-5 w-5" /></Link>
      <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} title="Back to top" className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy text-white shadow-lg hover:bg-brand-red transition"><ArrowUp className="h-5 w-5" /></button>
    </aside>
  );
}