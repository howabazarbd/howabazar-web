"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/core/domain/mall/Cart";

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  updateQty: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const key = `${item.productId}_${item.variantId ?? "default"}`;
          const existing = state.items.find((x) => x.id === key);
          if (existing) {
            return {
              items: state.items.map((x) =>
                x.id === key
                  ? { ...x, quantity: Math.min(x.maxQuantity, x.quantity + item.quantity) }
                  : x
              ),
            };
          }
          return { items: [...state.items, { ...item, id: key }] };
        }),
      updateQty: (id, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((x) => x.id !== id)
              : state.items.map((x) =>
                  x.id === id ? { ...x, quantity: Math.min(x.maxQuantity, qty) } : x
                ),
        })),
      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((x) => x.id !== id) })),
      clearCart: () => set({ items: [] }),
    }),
    { name: "howabazar-cart-v1" }
  )
);