import { apiClient } from '../client';
import {
  CategoryDetailProductItem,
  mapCategoryProductToCard,
} from './category.api';
import { Product } from '@/types';

export interface WishlistItemPayload {
  uuid: string;
  product_id: number;
  product: (CategoryDetailProductItem & {
    thumbnail?: string | null;
    wishlist_count?: number;
  }) | null;
  created_at: string;
}

export interface WishlistPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export interface WishlistListApiResponse {
  success: boolean;
  message?: string;
  data: WishlistItemPayload[];
  pagination?: WishlistPagination;
}

export interface WishlistIdsApiResponse {
  success: boolean;
  message?: string;
  data: {
    uuids: string[];
    count: number;
  };
}

export interface WishlistToggleApiResponse {
  success: boolean;
  message?: string;
  data: {
    wishlisted: boolean;
    wishlist_count: number;
  };
}

export interface WishlistQueryParams {
  search?: string;
  in_stock?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  per_page?: number;
}

export function mapWishlistItemToProduct(item: WishlistItemPayload): Product | null {
  if (!item.product) return null;
  return mapCategoryProductToCard(item.product);
}

export const wishlistApi = {
  /**
   * Fetch paginated user wishlist
   * GET /api/v1/wishlist
   */
  getWishlist(
    token: string,
    params: WishlistQueryParams = {}
  ): Promise<WishlistListApiResponse> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, typeof val === 'boolean' ? (val ? '1' : '0') : String(val));
      }
    });
    const qs = query.toString();
    return apiClient<WishlistListApiResponse>(
      `wishlist${qs ? `?${qs}` : ''}`,
      { method: 'GET', token }
    );
  },

  /**
   * Fetch cached list of wishlisted product UUIDs
   * GET /api/v1/wishlist/ids
   */
  getWishlistIds(token: string): Promise<WishlistIdsApiResponse> {
    return apiClient<WishlistIdsApiResponse>('wishlist/ids', {
      method: 'GET',
      token,
    });
  },

  /**
   * Toggle product in wishlist
   * POST /api/v1/wishlist
   */
  toggle(token: string, productUuid: string): Promise<WishlistToggleApiResponse> {
    return apiClient<WishlistToggleApiResponse>('wishlist', {
      method: 'POST',
      token,
      body: JSON.stringify({ product_uuid: productUuid }),
    });
  },

  /**
   * Remove single product from wishlist
   * DELETE /api/v1/wishlist/:productUuid
   */
  remove(token: string, productUuid: string) {
    return apiClient<{ success: boolean; data: { wishlisted: boolean; removed: boolean } }>(
      `wishlist/${encodeURIComponent(productUuid)}`,
      { method: 'DELETE', token }
    );
  },

  /**
   * Clear all wishlist items
   * DELETE /api/v1/wishlist
   */
  clear(token: string) {
    return apiClient<{ success: boolean; data: { cleared: number } }>('wishlist', {
      method: 'DELETE',
      token,
    });
  },

  /**
   * Move wishlist item to cart atomically
   * POST /api/v1/wishlist/move-to-cart
   */
  moveToCart(
    token: string,
    payload: { product_uuid: string; variant_uuid?: string; quantity?: number }
  ) {
    return apiClient<{ success: boolean; data: { wishlisted: boolean } }>(
      'wishlist/move-to-cart',
      {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      }
    );
  },
};
