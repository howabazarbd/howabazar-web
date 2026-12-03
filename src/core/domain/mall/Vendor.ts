export interface Vendor {
  id: string;
  storeName: string;
  logoUrl: string | null;
  bannerUrl: string | null;
  description: string | null;
  rating: number;
  followerCount: number;
  productCount: number;
  reviewCount: number;
  upazila: string | null;
  unionName: string | null;
  district: string | null;
  primaryCategory: string;
  isFeatured: boolean;
  status: string;
}

export interface ShopBanner {
  id: string;
  placement: string;
  imageUrl: string | null;
  title: string | null;
  subtitle: string | null;
  badge: string | null;
  ctaText: string | null;
  actionType: string | null;
  actionValue: string | null;
}