export interface CartItem {
  id: string;
  productId: string;
  variantId: string | null;
  title: string;
  imageUrl: string | null;
  variantLabel: string | null;
  unitPrice: number;
  quantity: number;
  maxQuantity: number;
  vendorId: string | null;
  freeDelivery?: boolean;
}