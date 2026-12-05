export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  userAvatarUrl: string | null;
  rating: number;
  comment: string;
  imageUrls: string[];
  fitFeedback?: "small" | "true" | "large" | null;
  helpfulCount?: number;
  isVerifiedPurchase?: boolean;
  createdAt: string | null;
}