import { apiClient } from '../client';
import {
  CategoryDetailProductItem,
  mapCategoryProductToCard,
} from './category.api';
import {
  Product,
  ProductAttributeOption,
  ProductVariation,
  ProductVideoMedia,
} from '@/types';

export interface ProductApiImage {
  id: number;
  image_path: string;
  url: string;
  alt_text?: string | null;
  is_primary?: boolean;
  sort_order?: number;
}

export interface ProductApiVideo {
  id: number;
  uuid?: string;
  source_type: string;
  title?: string | null;
  video_url?: string | null;
  embed_url?: string | null;
  poster_url?: string | null;
  is_primary?: boolean;
  sort_order?: number;
}

export interface ProductApiAttribute {
  id: number;
  name: string;
  values: Array<{
    id: number;
    value: string;
    color_code?: string | null;
  }>;
}

export interface ProductApiVariant {
  id: number;
  sku: string;
  attributes?: Record<string, string>;
  price: number;
  sale_price?: number | null;
  current_price: number;
  stock_quantity: number;
  is_in_stock: boolean;
  image_url?: string | null;
}

export interface ProductDetailPayload {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  sku?: string | null;
  type: 'simple' | 'variable' | string;
  price?: number | null;
  sale_price?: number | null;
  current_price: number;
  is_on_sale?: boolean;
  discount_percentage?: number;
  price_range?: { min: number | null; max: number | null } | null;
  thumbnail_url?: string | null;
  has_video?: boolean;
  short_description?: string | null;
  description?: string | null;
  stock_status?: string;
  stock_quantity?: number;
  is_in_stock?: boolean;
  is_low_stock?: boolean;
  average_rating?: number;
  total_reviews?: number;
  total_sold?: number;
  is_featured?: boolean;
  is_new?: boolean;
  is_bestseller?: boolean;
  tags?: string[];
  weight?: number | string | null;
  weight_unit?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  meta_keywords?: string | null;
  category?: { id: number; uuid: string; name: string; slug: string } | null;
  brand?: {
    id: number;
    uuid: string;
    name: string;
    slug: string;
    logo_url?: string | null;
  } | null;
  vendor?: {
    uuid: string;
    shop_name: string;
    slug: string;
    logo_url?: string | null;
    followers_count?: number;
  } | null;
  images?: ProductApiImage[];
  videos?: ProductApiVideo[];
  attributes?: ProductApiAttribute[];
  variants?: ProductApiVariant[];
}

export interface ProductDetailApiResponse {
  success: boolean;
  message?: string;
  data: ProductDetailPayload;
}

export interface RelatedProductsApiResponse {
  success: boolean;
  message?: string;
  data: CategoryDetailProductItem[];
}

export interface ShopFilterSubCategory {
  uuid: string;
  name: string;
  slug: string;
  products_count: number;
}

export interface ShopFilterCategory {
  uuid: string;
  name: string;
  slug: string;
  icon?: string | null;
  products_count: number;
  children: ShopFilterSubCategory[];
}

export interface ShopFilterBrand {
  uuid: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  products_count: number;
}

export interface ShopFilterVendor {
  uuid: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  products_count: number;
}

export interface ShopFiltersData {
  categories: ShopFilterCategory[];
  brands: ShopFilterBrand[];
  vendors: ShopFilterVendor[];
  tags: string[];
  price_range: { min: number; max: number };
  counts: {
    total: number;
    in_stock: number;
    on_sale: number;
    featured: number;
    new: number;
    has_video: number;
    platform: number;
    vendor: number;
  };
}

export interface ShopFiltersApiResponse {
  success: boolean;
  message?: string;
  data: ShopFiltersData;
}

export interface ShopProductsQueryParams {
  category?: string;
  sub?: string;
  brand?: string;
  vendor?: string;
  owner_type?: 'platform' | 'vendor' | 'all';
  min_price?: number;
  max_price?: number;
  rating?: number;
  search?: string;
  tag?: string;
  sort?: string;
  per_page?: number;
  featured?: boolean;
  new?: boolean;
  bestseller?: boolean;
  in_stock?: boolean;
  on_sale?: boolean;
  has_video?: boolean;
  type?: 'simple' | 'variable';
  cursor?: string;
  pagination?: 'cursor' | 'page';
}

export interface ProductCursorListApiResponse {
  success: boolean;
  message?: string;
  data: CategoryDetailProductItem[];
  pagination: {
    per_page: number;
    next_cursor: string | null;
    prev_cursor: string | null;
    has_more: boolean;
    total?: number;
  };
}

export function mapProductDetailToProduct(data: ProductDetailPayload): Product {
  const sortedGalleryUrls = [...(data.images || [])]
    .sort((a, b) => {
      if (Boolean(a.is_primary) !== Boolean(b.is_primary)) {
        return a.is_primary ? -1 : 1;
      }
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    })
    .map((img) => img.url)
    .filter((url): url is string => Boolean(url));

  const variantUrls = (data.variants || [])
    .map((v) => v.image_url)
    .filter((url): url is string => Boolean(url));

  const mergedImages = Array.from(
    new Set([
      ...(data.thumbnail_url ? [data.thumbnail_url] : []),
      ...sortedGalleryUrls,
      ...variantUrls,
    ])
  );

  const images =
    mergedImages.length > 0 ? mergedImages : ['/images/product/product-img1.jpg'];

  const videos: ProductVideoMedia[] = [...(data.videos || [])]
    .sort((a, b) => {
      if (Boolean(a.is_primary) !== Boolean(b.is_primary)) {
        return a.is_primary ? -1 : 1;
      }
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    })
    .map((v) => ({
      id: v.id,
      uuid: v.uuid,
      sourceType: v.source_type,
      title: v.title,
      videoUrl: v.video_url,
      embedUrl: v.embed_url,
      posterUrl: v.poster_url,
      isPrimary: v.is_primary,
    }));

  const attributes: ProductAttributeOption[] = (data.attributes || []).map((attr) => ({
    id: attr.id,
    name: attr.name,
    values: (attr.values || []).map((val) => ({
      id: val.id,
      value: val.value,
      colorCode: val.color_code,
    })),
  }));

  const variations: ProductVariation[] = (data.variants || []).map((variant) => {
    const attrs = variant.attributes || {};
    const attrEntries = Object.entries(attrs);
    const colorEntry = attrEntries.find(([k]) => k.toLowerCase() === 'color');
    const sizeEntry = attrEntries.find(
      ([k]) => k.toLowerCase() === 'size' || k.toLowerCase() === 'edition'
    );
    const isSale =
      variant.sale_price !== null &&
      variant.sale_price !== undefined &&
      Number(variant.sale_price) < Number(variant.price);

    return {
      id: String(variant.id),
      sku: variant.sku,
      name: attrEntries.map(([, val]) => val).join(' / '),
      color: colorEntry?.[1],
      size: sizeEntry?.[1],
      attributes: attrs,
      price: Number(variant.current_price ?? variant.price ?? 0),
      oldPrice: isSale ? Number(variant.price) : undefined,
      stock: Number(variant.stock_quantity ?? 0),
      image: variant.image_url || undefined,
    };
  });

  const basePrice = Number(data.current_price ?? data.price ?? 0);
  const oldPrice =
    data.is_on_sale && data.price && Number(data.price) > basePrice
      ? Number(data.price)
      : undefined;

  const specifications: Record<string, string> = {};
  if (data.brand?.name) {
    specifications['Brand'] = data.brand.name;
  }
  if (data.type) {
    specifications['Product Type'] =
      data.type.charAt(0).toUpperCase() + data.type.slice(1);
  }
  if (data.weight) {
    specifications['Weight'] = `${data.weight} ${data.weight_unit || 'kg'}`;
  }
  if (data.total_sold !== undefined && data.total_sold !== null) {
    specifications['Total Sold'] = `${data.total_sold}+ units`;
  }

  return {
    id: data.uuid || String(data.id),
    uuid: data.uuid,
    title: data.name,
    slug: data.slug,
    sku: data.sku || '',
    type: data.type,
    price: basePrice,
    oldPrice,
    discountPercentage: data.discount_percentage || 0,
    priceRange: data.price_range ?? null,
    rating: Number(data.average_rating || 0),
    reviewCount: Number(data.total_reviews || 0),
    totalSold: Number(data.total_sold || 0),
    inStock: Boolean(data.is_in_stock),
    stockQuantity: Number(data.stock_quantity || 0),
    featured: Boolean(data.is_featured),
    isNew: Boolean(data.is_new),
    onSale: Boolean(data.is_on_sale),
    hotDeal: Boolean(data.is_bestseller),
    description: data.description || data.short_description || '',
    shortDescription: data.short_description || '',
    category: data.category?.name || 'Marketplace',
    categorySlug: data.category?.slug,
    brandName: data.brand?.name,
    brandSlug: data.brand?.slug,
    weight: data.weight,
    weightUnit: data.weight_unit,
    tags: data.tags || [],
    images,
    videos,
    vendor: {
      id: data.vendor?.uuid || 'platform',
      name: data.vendor?.shop_name || 'Z-SHOP Official',
      slug: data.vendor?.slug || 'official',
      logo: data.vendor?.logo_url || '/images/brand/br1.png',
      rating: 4.9,
      reviewCount: Number(data.total_reviews || 0),
      verified: true,
      scorecard: {
        positiveRatingPercentage: 96,
        shipOnTimePercentage: 98,
        chatResponseRate: 95,
        chatResponseTime: 'Within 15 mins',
        followersCount: Number(data.vendor?.followers_count ?? 0),
        topRatedBadge: data.vendor ? 'Verified Marketplace Seller' : 'Official Platform Store',
      },
    },
    attributes,
    variations,
    specifications,
  };
}

export const productApi = {
  /**
   * Fetch dynamic filtered products (supports cursor infinite loading)
   * GET /api/v1/products
   */
  getProducts(params: ShopProductsQueryParams = {}): Promise<ProductCursorListApiResponse> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, typeof val === 'boolean' ? (val ? '1' : '0') : String(val));
      }
    });
    const qs = query.toString();
    return apiClient<ProductCursorListApiResponse>(`products${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  /**
   * Fetch super-filter metadata (categories, brands, vendors, dynamic price bounds, facet counts)
   * GET /api/v1/products/filters
   */
  getShopFilters(): Promise<ShopFiltersApiResponse> {
    return apiClient<ShopFiltersApiResponse>('products/filters', {
      method: 'GET',
    });
  },

  /**
   * Fetch featured products
   * GET /api/v1/products/featured
   */
  getFeaturedProducts(limit = 12): Promise<RelatedProductsApiResponse> {
    return apiClient<RelatedProductsApiResponse>(`products/featured?limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Fetch new arrival products
   * GET /api/v1/products/new-arrivals
   */
  getNewArrivalProducts(limit = 12): Promise<RelatedProductsApiResponse> {
    return apiClient<RelatedProductsApiResponse>(`products/new-arrivals?limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Fetch single product details by slug
   * GET /api/v1/products/:slug
   */
  getProductBySlug(slug: string): Promise<ProductDetailApiResponse> {
    return apiClient<ProductDetailApiResponse>(
      `products/${encodeURIComponent(slug)}`,
      { method: 'GET' }
    );
  },

  /**
   * Fetch related products for a product slug
   * GET /api/v1/products/:slug/related
   */
  getRelatedProducts(slug: string, limit = 8): Promise<RelatedProductsApiResponse> {
    return apiClient<RelatedProductsApiResponse>(
      `products/${encodeURIComponent(slug)}/related?limit=${limit}`,
      { method: 'GET' }
    );
  },
};

export { mapCategoryProductToCard };
