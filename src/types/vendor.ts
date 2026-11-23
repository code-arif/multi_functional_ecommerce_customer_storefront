export interface VendorScorecard {
  positiveRatingPercentage: number; // e.g. 96 (%)
  shipOnTimePercentage: number; // e.g. 98 (%)
  chatResponseRate: number; // e.g. 97 (%)
  chatResponseTime: string; // e.g. "Within 15 mins"
  followersCount: number; // e.g. 14200
  isMallStore?: boolean; // DarazMall / Official Flagship Store
  yearsOnPlatform?: number; // e.g. 3
  topRatedBadge?: string; // e.g. "Top Rated Electronics Seller"
}

export interface Vendor {
  id: string;
  name: string;
  slug: string;
  logo: string;
  banner?: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  joinDate?: string;
  email?: string;
  phone?: string;
  address?: string;
  description?: string;
  scorecard?: VendorScorecard;
}
