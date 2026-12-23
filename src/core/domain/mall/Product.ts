export interface ProductImage {
  id: string;
  url: string;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: string | null;
  color: string | null;
  sku: string | null;
  price: number;
  stock: number;
}

export interface MallProduct {
  id: string;
  title: string;
  imageUrl: string | null;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  rating: number | null;
  soldCount: number | null;
  reviewCount: number | null;
  isCombo: boolean;
  comboTarget: string | null;
  comboItems: string[];
  wholesaleOnly?: boolean;
  freeDelivery?: boolean;
  categoryId?: string | null;
  vendorId?: string | null;
  description?: string | null;
  stock?: number;
  sizeChartUrl?: string | null;
}

export interface ProductDetail {
  product: MallProduct;
  images: ProductImage[];
  variants: ProductVariant[];
}