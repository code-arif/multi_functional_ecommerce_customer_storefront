import { Product, ProductVariation } from './product';
import { Vendor } from './vendor';

export interface CartItem {
  id: string; // server cart_item uuid (or local optimistic fallback id)
  product: Product;
  selectedVariation?: ProductVariation;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  maxQuantity?: number;
  isAvailable?: boolean;
}

export interface VendorCartGroup {
  vendor: Vendor;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  isPlatform?: boolean;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
}
