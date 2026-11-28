import { apiClient } from '../client';

export interface CategoryItem {
  id: number | string;
  uuid?: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image_url?: string;
  is_active?: boolean;
  products_count?: number;
  children?: CategoryItem[];
}

export interface CategoryNavItem {
  id?: number | string;
  uuid: string;
  name: string;
  slug: string;
  icon?: string | null;
  children?: CategoryNavItem[];
}

export interface CategoryNavApiResponse {
  success: boolean;
  message?: string;
  data: CategoryNavItem[];
}

export interface CategoryPopularItem {
  uuid: string;
  name: string;
  slug: string;
  image_url?: string | null;
  icon?: string | null;
  orders_count: number;
}

export interface CategoryPopularApiResponse {
  success: boolean;
  message?: string;
  data: CategoryPopularItem[];
}

export interface CategoryApiResponse {
  success: boolean;
  message?: string;
  data: CategoryItem[];
}

export const categoryApi = {
  /**
   * Top popular categories ordered by order count
   * GET /api/v1/categories/popular
   */
  getPopularCategories(limit = 16): Promise<CategoryPopularApiResponse> {
    return apiClient<CategoryPopularApiResponse>(`categories/popular?limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Lightweight approved active categories + children for storefront navigation
   * GET /api/v1/categories/navigation
   */
  getNavigationCategories(): Promise<CategoryNavApiResponse> {
    return apiClient<CategoryNavApiResponse>('categories/navigation', {
      method: 'GET',
    });
  },

  /**
   * Get all active categories (root categories with children)
   * GET /api/v1/categories
   */
  getCategories(): Promise<CategoryApiResponse> {
    return apiClient<CategoryApiResponse>('categories', {
      method: 'GET',
    });
  },

  /**
   * Get category details by slug
   * GET /api/v1/categories/:slug
   */
  getCategoryBySlug(slug: string): Promise<{ success: boolean; data: CategoryItem }> {
    return apiClient<{ success: boolean; data: CategoryItem }>(`categories/${slug}`, {
      method: 'GET',
    });
  },
};
