export function calcDiscountPercent(oldPrice: number | null | undefined, price: number): number | null {
  if (!oldPrice || oldPrice <= price || oldPrice <= 0) return null;
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return pct > 0 ? pct : null;
}