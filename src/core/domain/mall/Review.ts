export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  userAvatarUrl: string | null;
  rating: number;
  comment: string;
  imageUrls: string[];
  fitFeedback?: "small" | "true" | "large" | string | null;
  helpfulCount?: number;
  isVerifiedPurchase?: boolean;
  createdAt: string | null;
}

export interface FitSummary {
  small: number;
  true_to_size: number;
  large: number;
  total_fit: number;
  with_photos: number;
}

export interface ProductQuestion {
  id: string;
  product_id: string;
  asker_name: string;
  question: string;
  answer: string | null;
  is_mine?: boolean;
  can_delete?: boolean;
  can_answer?: boolean;
  answered_at: string | null;
  created_at: string;
}