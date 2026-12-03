"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MallProduct } from "@/core/domain/mall/Product";

interface WishlistState {
  items: MallProduct[];
  toggle: (product: MallProduct) => void;
  has: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (product) =>
        set((state) => {
          const exists = state.items.some((p) => p.id === product.id);
          return {
            items: exists
              ? state.items.filter((p) => p.id !== product.id)
              : [product, ...state.items],
          };
        }),
      has: (id) => get().items.some((p) => p.id === id),
    }),
    { name: "howabazar-wishlist-v1" }
  )
);