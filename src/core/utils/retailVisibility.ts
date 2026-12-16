import type { MallProduct } from "@/core/domain/mall/Product";

/**
 * Retail storefront visibility (audit fix #4).
 * Hides wholesale/test listings from retail lists WITHOUT deleting any data:
 * they remain available on the wholesale pages. Conservative rules only —
 * a normal retail product should never match:
 *  - wholesale_only flag set in the database, or
 *  (title containing "Wholesale" is NOT hidden: app shows those on home
 *   too; only the wholesale_only flag decides, same as app), or
 *  - test-level price (<= ৳10, e.g. the ৳1 listing), or
 *  - implausible discount >= 90% (e.g. -93% / -100% test pricing).
 */
export function isRetailVisibleProduct(
  p: Pick<MallProduct, "title" | "price" | "discountPercent"> & { wholesaleOnly?: boolean }
): boolean {
  if (p.wholesaleOnly) return false;
  if (!(p.price > 10)) return false;
  if ((p.discountPercent ?? 0) >= 90) return false;
  return true;
}

export function filterRetailVisible<T extends MallProduct>(products: T[]): T[] {
  return products.filter(isRetailVisibleProduct);
}
