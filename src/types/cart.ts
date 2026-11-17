import { Product, ProductVariation } from './product';
import { Vendor } from './vendor';

export interface CartItem {
  id: string; // unique cart item id (e.g. productId + variationId)
  product: Product;
  selectedVariation?: ProductVariation;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface VendorCartGroup {
  vendor: Vendor;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
}
