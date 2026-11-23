export interface ReviewMediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  caption?: string;
}

export interface ReviewSellerReply {
  vendorName: string;
  vendorLogo?: string;
  replyDate: string;
  comment: string;
}

export interface CustomerReview {
  id: string;
  productId: string;
  vendorId?: string;
  userName: string;
  userAvatar?: string;
  isVerifiedPurchase: boolean;
  rating: number; // 1 to 5
  subRatings?: {
    quality?: number; // 1 to 5
    service?: number; // 1 to 5
    delivery?: number; // 1 to 5
  };
  date: string;
  relativeTime?: string;
  variantPurchased?: string;
  title?: string;
  comment: string;
  media?: ReviewMediaItem[];
  helpfulVotes: number;
  unhelpfulVotes: number;
  userVoted?: 'helpful' | 'unhelpful' | null;
  sellerReply?: ReviewSellerReply;
}

export interface ReviewStats {
  averageRating: number;
  totalRatings: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  subRatings: {
    quality: number;
    service: number;
    delivery: number;
  };
  mediaCount: number;
}
