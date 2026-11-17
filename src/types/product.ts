import { Vendor } from './vendor';

export interface ProductVariation {
  id: string;
  sku: string;
  color?: string;
  size?: string;
  price: number;
  oldPrice?: number;
  stock: number;
  image?: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  sku: string;
  price: number;
  oldPrice?: number;
  discountPercentage?: number;
  rating: number;
  reviewCount: number;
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
  subCategory?: string;
  tags?: string[];
  images: string[];
  vendor: Vendor;
  variations?: ProductVariation[];
  specifications?: Record<string, string>;
}
