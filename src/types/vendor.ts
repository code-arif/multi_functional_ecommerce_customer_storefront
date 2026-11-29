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

export interface VendorRegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  shop_name: string;
  business_type?: string;
  description?: string;
  business_registration_number?: string;
  tax_id?: string;
  website?: string;
  address_line_1?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  bank_name?: string;
  branch_name?: string;
  account_name?: string;
  account_number?: string;
  routing_number?: string;
  mobile_banking_provider?: string;
  mobile_banking_number?: string;
}

export type VendorApplyPayload = Omit<
  VendorRegisterPayload,
  'name' | 'email' | 'phone' | 'password' | 'password_confirmation'
> & {
  email?: string;
  phone?: string;
};

export interface VendorShopData {
  id?: number;
  uuid: string;
  shop_name: string;
  slug: string;
  email?: string;
  phone?: string;
  status: string;
  rejection_reason?: string | null;
  created_at?: string;
}

export interface VendorApplyResponse {
  success: boolean;
  message: string;
  data: VendorShopData;
}

export interface VendorRegisterResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id?: number;
      uuid?: string;
      name: string;
      email: string;
      phone?: string;
      role?: string;
    };
    shop?: {
      id?: number;
      uuid: string;
      shop_name: string;
      slug: string;
      email: string;
      phone?: string;
      status: string;
      created_at: string;
    };
    vendor?: {
      id?: number;
      uuid: string;
      shop_name: string;
      slug: string;
      email: string;
      phone?: string;
      status: string;
      created_at: string;
    };
    token: string;
  };
}

export interface VendorDocumentUploadResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    uuid: string;
    type: string;
    document_path: string;
    document_number?: string;
    status: string;
  };
}

export interface PublicVendorProfile {
  uuid: string;
  shop_name: string;
  slug: string;
  description?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  is_verified: boolean;
  is_featured?: boolean;
  location?: string | null;
  website?: string | null;
  socials?: {
    facebook?: string | null;
    instagram?: string | null;
    youtube?: string | null;
  };
  policies?: {
    return_policy?: string | null;
    shipping_policy?: string | null;
  };
  products_count: number;
  followers_count?: number;
  is_following?: boolean;
  average_rating: number;
  total_reviews: number;
  joined_at?: string | null;
}

export interface PublicVendorDetailPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export interface PublicVendorDetail<TProduct = unknown> extends PublicVendorProfile {
  filters: {
    categories: Array<{ uuid: string; name: string; slug: string }>;
    price_range: { min: number; max: number };
  };
  products: {
    items: TProduct[];
    pagination: PublicVendorDetailPagination | null;
  };
}

export interface PublicVendorQueryParams {
  category?: string;
  min_price?: number;
  max_price?: number;
  rating?: number;
  search?: string;
  in_stock?: boolean;
  sort?: string;
  page?: number;
  per_page?: number;
}

export interface PublicVendorDetailApiResponse<TProduct = unknown> {
  success: boolean;
  message?: string;
  data: PublicVendorDetail<TProduct>;
}

export interface PublicVendorListApiResponse {
  success: boolean;
  message?: string;
  data: PublicVendorProfile[];
  pagination?: PublicVendorDetailPagination;
}
