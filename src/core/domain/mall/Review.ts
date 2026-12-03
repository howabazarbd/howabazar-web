export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  userAvatarUrl: string | null;
  rating: number;
  comment: string;
  imageUrls: string[];
  createdAt: string | null;
}