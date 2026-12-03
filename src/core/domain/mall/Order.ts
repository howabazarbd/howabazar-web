import type { Address } from "./Address";

export interface ShippingOption {
  id: string;
  name: string;
  fee: number;
  etaMinDays: number;
  etaMaxDays: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  title: string;
  imageUrl: string | null;
  variantLabel: string | null;
  unitPrice: number;
  quantity: number;
}

export interface MallOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  trackingNumber: string | null;
  createdAt: string | null;
  address: Address;
  items: OrderItem[];
}