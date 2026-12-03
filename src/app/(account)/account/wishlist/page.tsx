"use client";
import { useWishlistStore } from "@/state/useWishlistStore";
import { MegaProductGrid } from "@/components/mall/home/MegaProductGrid";

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-5">
      <h1 className="mb-4 text-lg font-extrabold text-gray-900">My Wishlist ({items.length})</h1>
      <MegaProductGrid products={items} emptyText="Your wishlist is empty. Tap the heart icon on any product to save it." />
    </div>
  );
}