import { apiClient } from '../client';
import { Product } from '@/types';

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

export interface CategoryDetailProductItem {
  id: number | string;
  uuid: string;
  name: string;
  slug: string;
  type: string;
  sku?: string | null;
  thumbnail_url?: string | null;
  has_video?: boolean;
  average_rating: number;
  total_reviews: number;
  is_featured?: boolean;
  is_new?: boolean;
  stock_status?: string;
  price?: number | null;
  sale_price?: number | null;
  current_price: number;
  is_on_sale?: boolean;
  discount_percentage?: number;
  stock_quantity?: number;
  is_in_stock?: boolean;
  category?: { name: string; slug: string } | null;
  brand?: { name: string; slug: string } | null;
  vendor?: { uuid: string; shop_name: string; slug: string } | null;
  primary_image?: { url?: string | null } | null;
}

export interface CategoryDetailPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export interface CategoryDetailData {
  uuid: string;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  banner_url?: string | null;
  icon?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  products_count: number;
  parent?: { uuid: string; name: string; slug: string } | null;
  children: Array<{
    uuid: string;
    name: string;
    slug: string;
    image_url?: string | null;
    icon?: string | null;
    products_count: number;
  }>;
  filters: {
    brands: Array<{ uuid: string; name: string; slug: string }>;
    price_range: { min: number; max: number };
  };
  products: {
    items: CategoryDetailProductItem[];
    pagination: CategoryDetailPagination | null;
  };
}

export interface CategoryDetailQueryParams {
  sub?: string;
  brand?: string;
  min_price?: number;
  max_price?: number;
  rating?: number;
  search?: string;
  in_stock?: boolean;
  sort?: string;
  page?: number;
  per_page?: number;
}

export interface CategoryDetailApiResponse {
  success: boolean;
  message?: string;
  data: CategoryDetailData;
}

export function mapCategoryProductToCard(
  item: CategoryDetailProductItem,
  fallbackCategory = ''
): Product {
  const imageUrl =
    item.thumbnail_url || item.primary_image?.url || '/images/product/product-img1.jpg';

  return {
    id: item.uuid || String(item.id),
    title: item.name,
    slug: item.slug,
    sku: item.sku || '',
    type: item.type,
    price: Number(item.current_price ?? item.price ?? 0),
    oldPrice:
      item.is_on_sale && item.price && item.price > item.current_price
        ? Number(item.price)
        : undefined,
    discountPercentage: item.discount_percentage || 0,
    rating: Number(item.average_rating || 0),
    reviewCount: Number(item.total_reviews || 0),
    inStock: Boolean(item.is_in_stock),
    stockQuantity: Number(item.stock_quantity || 0),
    featured: Boolean(item.is_featured),
    isNew: Boolean(item.is_new),
    onSale: Boolean(item.is_on_sale),
    description: '',
    shortDescription: '',
    category: item.category?.name || fallbackCategory,
    categorySlug: item.category?.slug,
    brandName: item.brand?.name,
    brandSlug: item.brand?.slug,
    images: [imageUrl],
    vendor: {
      id: item.vendor?.uuid || 'platform',
      name: item.vendor?.shop_name || 'Z-SHOP Official',
      slug: item.vendor?.slug || 'official',
      logo: '/images/brand/br1.png',
      rating: 5,
      reviewCount: 0,
      verified: true,
    },
  };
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
   * Get single category details with filtered & paginated product list
   * GET /api/v1/categories/:slug
   */
  getCategoryBySlug(
    slug: string,
    params: CategoryDetailQueryParams = {}
  ): Promise<CategoryDetailApiResponse> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, typeof val === 'boolean' ? (val ? '1' : '0') : String(val));
      }
    });
    const qs = query.toString();
    return apiClient<CategoryDetailApiResponse>(
      `categories/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`,
      { method: 'GET' }
    );
  },
};
