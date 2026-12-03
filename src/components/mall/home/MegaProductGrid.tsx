"use client";
import type { MallProduct } from "@/core/domain/mall/Product";
import { ProductCardDesktop } from "./ProductCardDesktop";
import { ProductCardMobile } from "./ProductCardMobile";

export function MegaProductGrid({ products, emptyText = "No products found" }: { products: MallProduct[]; emptyText?: string }) {
  if (products.length === 0) {
    return <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500 border">{emptyText}</div>;
  }
  return (
    <>
      <div className="hidden lg:grid grid-cols-5 xl:grid-cols-6 gap-3">
        {products.map((p) => <ProductCardDesktop key={p.id} product={p} />)}
      </div>
      <div className="grid lg:hidden grid-cols-2 gap-2">
        {products.map((p) => <ProductCardMobile key={p.id} product={p} />)}
      </div>
    </>
  );
}