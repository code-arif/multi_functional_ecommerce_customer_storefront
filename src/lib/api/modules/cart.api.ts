import { apiClient } from '../client';
import { CartItem, Product, ProductVariation } from '@/types';
import { Vendor } from '@/types/vendor';

const CART_SESSION_STORAGE_KEY = 'zshop_cart_session';

export interface CartVendorDto {
  uuid: string;
  shop_name: string;
  slug: string;
}

export interface CartProductDto {
  uuid: string;
  name: string;
  slug: string;
  sku: string;
  image: string | null;
  description?: string | null;
  price: number;
  old_price?: number | null;
  stock_quantity?: number;
  manage_stock?: boolean;
  is_in_stock?: boolean;
  vendor?: CartVendorDto | null;
}

export interface CartVariantDto {
  uuid: string;
  sku: string;
  name?: string | null;
  attributes?: Record<string, string>;
  price: number;
  old_price?: number | null;
  stock_quantity: number;
  image?: string | null;
  is_in_stock?: boolean;
}

export interface CartItemDto {
  uuid: string;
  product_uuid: string | null;
  variant_uuid: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  max_quantity?: number;
  is_available?: boolean;
  product?: CartProductDto | null;
  variant?: CartVariantDto | null;
}

export interface CartDto {
  uuid: string;
  session_id: string;
  coupon_code: string | null;
  coupon?: {
    code: string;
    type: 'percentage' | 'fixed' | string;
    value: number;
  } | null;
  discount_amount: number;
  subtotal: number;
  total: number;
  item_count: number;
  is_empty: boolean;
  items?: CartItemDto[];
  last_activity_at?: string | null;
  created_at?: string | null;
}

export interface CartApiResponse {
  success: boolean;
  message?: string;
  data: CartDto;
}

export interface CartMergeApiResponse {
  success: boolean;
  message?: string;
  data: {
    cart: CartDto;
    merged_count: number;
    warnings: string[];
  };
}

export interface CartValidateApiResponse {
  success: boolean;
  message?: string;
  data: {
    valid: boolean;
    warnings: string[];
    cart: CartDto;
  };
}

export function getOrCreateCartSessionId(): string {
  if (typeof window === 'undefined') return '';
  const existing = localStorage.getItem(CART_SESSION_STORAGE_KEY);
  if (existing && existing.trim()) {
    return existing.trim();
  }

  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;

  localStorage.setItem(CART_SESSION_STORAGE_KEY, generated);
  return generated;
}

export function setCartSessionId(sessionId?: string | null): void {
  if (typeof window === 'undefined' || !sessionId) return;
  localStorage.setItem(CART_SESSION_STORAGE_KEY, sessionId);
}

function cartHeaders(): Record<string, string> {
  const sessionId = getOrCreateCartSessionId();
  return sessionId ? { 'X-Session-ID': sessionId } : {};
}

export function mapCartItemDtoToCartItem(dto: CartItemDto): CartItem {
  const fallbackVendor: Vendor = dto.product?.vendor
    ? {
        id: dto.product.vendor.uuid,
        name: dto.product.vendor.shop_name,
        slug: dto.product.vendor.slug,
        logo: '/images/brand/br1.png',
        banner: '/images/banner/home3_static8.jpg',
        rating: 4.9,
        reviewCount: 0,
        verified: true,
      }
    : {
        id: 'platform',
        name: 'Z-SHOP Official Store',
        slug: 'official',
        logo: '/images/brand/br1.png',
        banner: '/images/banner/home3_static8.jpg',
        rating: 5.0,
        reviewCount: 0,
        verified: true,
      };

  const image = dto.variant?.image || dto.product?.image || '/images/product/product1.jpg';

  const product: Product = {
    id: dto.product?.uuid || dto.product_uuid || dto.uuid,
    title: dto.product?.name || 'Product',
    slug: dto.product?.slug || dto.product_uuid || '',
    sku: dto.variant?.sku || dto.product?.sku || '',
    type: dto.variant ? 'variable' : 'simple',
    price: Number(dto.product?.price ?? dto.unit_price),
    oldPrice: dto.product?.old_price ?? undefined,
    rating: 0,
    reviewCount: 0,
    inStock: dto.is_available !== false,
    stockQuantity: Number(dto.max_quantity ?? dto.product?.stock_quantity ?? 100),
    images: [image],
    description: dto.product?.description ?? '',
    category: '',
    categorySlug: '',
    vendor: fallbackVendor,
  };

  const selectedVariation: ProductVariation | undefined = dto.variant
    ? {
        id: dto.variant.uuid,
        sku: dto.variant.sku,
        name: dto.variant.name || undefined,
        attributes: dto.variant.attributes || undefined,
        price: Number(dto.variant.price ?? dto.unit_price),
        oldPrice: dto.variant.old_price ?? undefined,
        stock: Number(dto.variant.stock_quantity ?? dto.max_quantity ?? 100),
        image: dto.variant.image || undefined,
      }
    : undefined;

  return {
    id: dto.uuid,
    product,
    selectedVariation,
    quantity: Number(dto.quantity || 1),
    unitPrice: Number(dto.unit_price || 0),
    subtotal: Number(dto.total_price ?? dto.unit_price * dto.quantity),
    maxQuantity: dto.max_quantity !== undefined ? Number(dto.max_quantity) : undefined,
    isAvailable: dto.is_available !== false,
  };
}

export const cartApi = {
  getCart(token?: string | null): Promise<CartApiResponse> {
    return apiClient<CartApiResponse>('cart', {
      token: token || undefined,
      headers: cartHeaders(),
    });
  },

  addItem(
    payload: { product_uuid: string; variant_uuid?: string | null; quantity?: number },
    token?: string | null
  ): Promise<CartApiResponse> {
    return apiClient<CartApiResponse>('cart/items', {
      method: 'POST',
      token: token || undefined,
      headers: cartHeaders(),
      body: JSON.stringify({
        product_uuid: payload.product_uuid,
        ...(payload.variant_uuid ? { variant_uuid: payload.variant_uuid } : {}),
        quantity: payload.quantity ?? 1,
      }),
    });
  },

  updateItem(
    itemUuid: string,
    quantity: number,
    token?: string | null
  ): Promise<CartApiResponse> {
    return apiClient<CartApiResponse>(`cart/items/${encodeURIComponent(itemUuid)}`, {
      method: 'PUT',
      token: token || undefined,
      headers: cartHeaders(),
      body: JSON.stringify({ quantity }),
    });
  },

  removeItem(itemUuid: string, token?: string | null): Promise<CartApiResponse> {
    return apiClient<CartApiResponse>(`cart/items/${encodeURIComponent(itemUuid)}`, {
      method: 'DELETE',
      token: token || undefined,
      headers: cartHeaders(),
    });
  },

  clearCart(token?: string | null): Promise<CartApiResponse> {
    return apiClient<CartApiResponse>('cart', {
      method: 'DELETE',
      token: token || undefined,
      headers: cartHeaders(),
    });
  },

  applyCoupon(code: string, token?: string | null): Promise<CartApiResponse> {
    return apiClient<CartApiResponse>('cart/coupon', {
      method: 'POST',
      token: token || undefined,
      headers: cartHeaders(),
      body: JSON.stringify({ code }),
    });
  },

  removeCoupon(token?: string | null): Promise<CartApiResponse> {
    return apiClient<CartApiResponse>('cart/coupon', {
      method: 'DELETE',
      token: token || undefined,
      headers: cartHeaders(),
    });
  },

  mergeGuestCart(token: string, sessionId?: string): Promise<CartMergeApiResponse> {
    const resolvedSessionId = sessionId || getOrCreateCartSessionId();
    return apiClient<CartMergeApiResponse>('cart/merge', {
      method: 'POST',
      token,
      headers: resolvedSessionId ? { 'X-Session-ID': resolvedSessionId } : {},
      body: JSON.stringify(
        resolvedSessionId ? { session_id: resolvedSessionId } : {}
      ),
    });
  },

  validateCart(token?: string | null): Promise<CartValidateApiResponse> {
    return apiClient<CartValidateApiResponse>('cart/validate', {
      method: 'POST',
      token: token || undefined,
      headers: cartHeaders(),
    });
  },
};
