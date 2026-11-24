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
  children?: CategoryItem[];
}

export interface CategoryApiResponse {
  success: boolean;
  message?: string;
  data: CategoryItem[];
}

export const categoryApi = {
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
