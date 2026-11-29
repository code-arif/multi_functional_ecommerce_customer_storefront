import { apiClient } from '../client';
import {
  CategoryDetailProductItem,
  mapCategoryProductToCard,
} from './category.api';
import {
  PublicVendorDetailApiResponse,
  PublicVendorListApiResponse,
  PublicVendorProfile,
  PublicVendorQueryParams,
  Vendor,
  VendorApplyPayload,
  VendorApplyResponse,
  VendorDocumentUploadResponse,
  VendorRegisterPayload,
  VendorRegisterResponse,
} from '@/types/vendor';

/**
 * Safely resolve storefront URL for a vendor card/widget.
 * Redirects platform-owned items to /shop instead of a broken /vendors/official slug.
 */
export function getVendorStoreHref(
  vendor?: Pick<Vendor, 'id' | 'slug'> | null
): string {
  const slug = vendor?.slug?.trim();
  if (!slug || vendor?.id === 'platform' || slug === 'official') {
    return '/shop';
  }
  return `/vendors/${encodeURIComponent(slug)}`;
}

/**
 * Guard against unsafe URL schemes (e.g. javascript:) before rendering external links.
 */
export function sanitizeExternalUrl(url?: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function mapPublicVendorToVendor(data: PublicVendorProfile): Vendor {
  return {
    id: data.uuid,
    name: data.shop_name,
    slug: data.slug,
    logo: data.logo_url || '/images/brand/br1.png',
    banner: data.banner_url || '/images/banner/home3_static8.jpg',
    rating: Number(data.average_rating || 0),
    reviewCount: Number(data.total_reviews || 0),
    verified: Boolean(data.is_verified),
    joinDate: data.joined_at || undefined,
    address: data.location || undefined,
    description: data.description || undefined,
    scorecard: {
      positiveRatingPercentage: 96,
      shipOnTimePercentage: 98,
      chatResponseRate: 95,
      chatResponseTime: 'Within 15 mins',
      followersCount: Number(data.followers_count ?? 0),
      isMallStore: Boolean(data.is_featured),
      topRatedBadge: data.is_verified ? 'Verified Marketplace Seller' : undefined,
    },
  };
}

export const vendorApi = {
  /**
   * Public active vendors directory
   * GET /api/v1/vendors
   */
  getVendors(params: { search?: string; featured?: boolean; per_page?: number; page?: number } = {}): Promise<PublicVendorListApiResponse> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, typeof val === 'boolean' ? (val ? '1' : '0') : String(val));
      }
    });
    const qs = query.toString();
    return apiClient<PublicVendorListApiResponse>(`vendors${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  /**
   * Public vendor storefront details + filtered products by slug
   * GET /api/v1/vendors/:slug
   */
  getVendorBySlug(
    slug: string,
    params: PublicVendorQueryParams = {}
  ): Promise<PublicVendorDetailApiResponse<CategoryDetailProductItem>> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, typeof val === 'boolean' ? (val ? '1' : '0') : String(val));
      }
    });
    const qs = query.toString();
    return apiClient<PublicVendorDetailApiResponse<CategoryDetailProductItem>>(
      `vendors/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`,
      { method: 'GET' }
    );
  },

  /**
   * Public Self-Service Vendor Registration
   * POST /api/v1/auth/vendor/register
   */
  register(payload: VendorRegisterPayload): Promise<VendorRegisterResponse> {
    return apiClient<VendorRegisterResponse>('auth/vendor/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Existing logged-in user applies to become a vendor
   * POST /api/v1/vendor/apply
   */
  apply(payload: VendorApplyPayload, token: string): Promise<VendorApplyResponse> {
    return apiClient<VendorApplyResponse>('vendor/apply', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  /**
   * Upload KYC Verification Document (Trade License, NID, etc.)
   * POST /api/v1/vendor/documents
   */
  uploadDocument(
    token: string,
    file: File,
    type: 'trade_license' | 'nid' | 'bin' | 'tin' | 'passport',
    documentNumber?: string
  ): Promise<VendorDocumentUploadResponse> {
    const formData = new FormData();
    formData.append('type', type);
    formData.append('document', file);
    if (documentNumber) {
      formData.append('document_number', documentNumber);
    }

    return apiClient<VendorDocumentUploadResponse>('vendor/documents', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  /**
   * Get authenticated vendor profile
   * GET /api/v1/vendor/profile
   */
  getProfile(token: string) {
    return apiClient('vendor/profile', {
      method: 'GET',
      token,
    });
  },

  /**
   * Customer Followed Vendors (Paginated)
   * GET /api/v1/following-vendors
   */
  getFollowingVendors(
    token: string,
    params: { search?: string; page?: number; per_page?: number } = {}
  ): Promise<PublicVendorListApiResponse> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', String(params.page));
    if (params.per_page) query.set('per_page', String(params.per_page));
    const qs = query.toString();

    return apiClient<PublicVendorListApiResponse>(
      `following-vendors${qs ? `?${qs}` : ''}`,
      { method: 'GET', token }
    );
  },

  /**
   * Cached followed vendor UUIDs for UI hydration
   * GET /api/v1/following-vendors/ids
   */
  getFollowingVendorIds(token: string): Promise<{
    success: boolean;
    data: { uuids: string[]; count: number };
  }> {
    return apiClient('following-vendors/ids', {
      method: 'GET',
      token,
    });
  },

  /**
   * Toggle follow on an active store & notify seller
   * POST /api/v1/vendors/:vendorUuid/follow
   */
  toggleFollowVendor(
    token: string,
    vendorUuid: string
  ): Promise<{
    success: boolean;
    message?: string;
    data: { following: boolean; followers_count: number; vendor_uuid: string };
  }> {
    return apiClient(`vendors/${encodeURIComponent(vendorUuid)}/follow`, {
      method: 'POST',
      token,
    });
  },

  /**
   * Idempotently unfollow a store
   * DELETE /api/v1/following-vendors/:vendorUuid
   */
  unfollowVendor(
    token: string,
    vendorUuid: string
  ): Promise<{
    success: boolean;
    message?: string;
    data: { following: boolean; removed: boolean; followers_count: number };
  }> {
    return apiClient(`following-vendors/${encodeURIComponent(vendorUuid)}`, {
      method: 'DELETE',
      token,
    });
  },
};

export { mapCategoryProductToCard };
