"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WholesaleTier {
  min_qty: number;
  price: number;
}

export interface WholesaleCartItem {
  id: string;
  productId: string;
  variantId: string | null;
  title: string;
  imageUrl: string | null;
  storeName: string;
  unitLabel: string;
  baseWholesalePrice: number;
  retailPrice: number;
  minQty: number;
  maxQty: number;
  tiers: WholesaleTier[];
  quantity: number;
  vendorId: string | null;
}

export function resolveTierUnitPrice(
  basePrice: number,
  tiers: WholesaleTier[],
  qty: number
): number {
  let active = basePrice;
  const sorted = [...(tiers ?? [])]
    .filter((t) => t.min_qty > 0 && t.price > 0)
    .sort((a, b) => b.min_qty - a.min_qty);
  for (const t of sorted) {
    if (qty >= t.min_qty && t.price < active) {
      active = t.price;
      break;
    }
  }
  return active;
}

interface WholesaleCartState {
  items: WholesaleCartItem[];
  addItem: (item: Omit<WholesaleCartItem, "id">) => void;
  updateQty: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useWholesaleCartStore = create<WholesaleCartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const key = `ws_${item.productId}_${item.variantId ?? "default"}`;
          const safeMin = Math.max(1, item.minQty);
          const safeMax = Math.max(safeMin, item.maxQty);
          const existing = state.items.find((x) => x.id === key);
          if (existing) {
            const nextQty = Math.min(safeMax, Math.max(safeMin, existing.quantity + item.quantity));
            return {
              items: state.items.map((x) => (x.id === key ? { ...x, quantity: nextQty } : x)),
            };
          }
          return {
            items: [
              ...state.items,
              {
                ...item,
                id: key,
                quantity: Math.min(safeMax, Math.max(safeMin, item.quantity)),
              },
            ],
          };
        }),
      updateQty: (id, qty) =>
        set((state) => ({
          items: state.items.map((x) => {
            if (x.id !== id) return x;
            const safeMin = Math.max(1, x.minQty);
            const safeMax = Math.max(safeMin, x.maxQty);
            return { ...x, quantity: Math.min(safeMax, Math.max(safeMin, qty)) };
          }),
        })),
      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((x) => x.id !== id) })),
      clearCart: () => set({ items: [] }),
    }),
    { name: "howabazar-wholesale-cart-v1" }
  )
);