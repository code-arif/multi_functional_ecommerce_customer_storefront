import { Vendor } from './vendor';

export interface ProductVariation {
  id: string;
  sku: string;
  name?: string;
  color?: string;
  size?: string;
  attributes?: Record<string, string>;
  price: number;
  oldPrice?: number;
  stock: number;
  image?: string;
}

export interface ProductAttributeOption {
  id: number | string;
  name: string;
  values: Array<{
    id: number | string;
    value: string;
    colorCode?: string | null;
  }>;
}

export interface ProductVideoMedia {
  id: number | string;
  uuid?: string;
  sourceType: 'upload' | 'youtube' | 'vimeo' | string;
  title?: string | null;
  videoUrl?: string | null;
  embedUrl?: string | null;
  posterUrl?: string | null;
  isPrimary?: boolean;
}

export interface Product {
  id: string;
  /** Backend uuid, required when submitting records (reviews, questions). */
  uuid?: string;
  title: string;
  slug: string;
  sku: string;
  type?: 'simple' | 'variable' | 'affiliate' | string;
  price: number;
  oldPrice?: number;
  discountPercentage?: number;
  priceRange?: { min: number | null; max: number | null } | null;
  rating: number;
  reviewCount: number;
  totalSold?: number;
  inStock: boolean;
  stockQuantity: number;
  featured?: boolean;
  isNew?: boolean;
  onSale?: boolean;
  hotDeal?: boolean;
  dealEndTime?: string; // ISO date string for countdown timer
  description: string;
  shortDescription?: string;
  category: string;
  categorySlug?: string;
  subCategory?: string;
  brandName?: string;
  brandSlug?: string;
  weight?: number | string | null;
  weightUnit?: string | null;
  tags?: string[];
  images: string[];
  videos?: ProductVideoMedia[];
  vendor: Vendor;
  attributes?: ProductAttributeOption[];
  variations?: ProductVariation[];
  specifications?: Record<string, string>;
}
