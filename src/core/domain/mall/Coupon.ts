export interface Coupon {
  code: string;
  type: "fixed" | "percent" | "free_shipping";
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  expiresAt: string | null;
}