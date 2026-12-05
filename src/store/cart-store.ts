'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, ProductVariation, VendorCartGroup } from '@/types';
import {
  cartApi,
  CartDto,
  mapCartItemDtoToCartItem,
  setCartSessionId,
} from '@/lib/api/modules/cart.api';
import { ApiError } from '@/lib/api/client';
import { useAuthStore } from './auth-store';
import { notifyAlert } from '@/lib/sweetalert';

export interface AppliedCoupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  discountAmount?: number;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value));
}

function getAuthToken(): string | null {
  return useAuthStore.getState().token;
}

function mapCartDtoState(dto: CartDto) {
  if (dto.session_id) {
    setCartSessionId(dto.session_id);
  }

  const items = (dto.items || []).map(mapCartItemDtoToCartItem);
  const couponCode = dto.coupon_code || dto.coupon?.code || null;

  const appliedCoupon: AppliedCoupon | null = couponCode
    ? {
        code: couponCode,
        type: dto.coupon?.type === 'percentage' ? 'percent' : 'fixed',
        value: Number(dto.coupon?.value ?? dto.discount_amount ?? 0),
        discountAmount: Number(dto.discount_amount || 0),
      }
    : null;

  return {
    items,
    appliedCoupon,
    serverDiscount: Number(dto.discount_amount || 0),
    hasSynced: true,
    syncError: null as string | null,
  };
}

interface CartState {
  items: CartItem[];
  appliedCoupon: AppliedCoupon | null;
  serverDiscount: number;
  isSyncing: boolean;
  hasSynced: boolean;
  syncError: string | null;
  warnings: string[];

  hydrateCart: (force?: boolean) => Promise<void>;
  mergeGuestCart: (tokenOverride?: string | null) => Promise<void>;
  validateCartForCheckout: () => Promise<{ valid: boolean; warnings: string[] }>;

  addItem: (product: Product, quantity?: number, variation?: ProductVariation) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => Promise<void>;
  clearCart: () => Promise<void>;
  clearWarnings: () => void;

  getTotalItems: () => number;
  getSubtotal: () => number;
  getDiscount: () => number;
  getShippingTotal: () => number;
  getGrandTotal: () => number;
  getItemsByVendor: () => VendorCartGroup[];
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCoupon: null,
      serverDiscount: 0,
      isSyncing: false,
      hasSynced: false,
      syncError: null,
      warnings: [],

      clearWarnings: () => set({ warnings: [], syncError: null }),

      hydrateCart: async (force = false) => {
        if (typeof window === 'undefined') return;
        if (get().isSyncing && !force) return;

        set({ isSyncing: true, syncError: null });
        try {
          const res = await cartApi.getCart(getAuthToken());
          if (res?.data) {
            set({
              ...mapCartDtoState(res.data),
              isSyncing: false,
            });
            return;
          }
          set({ isSyncing: false, hasSynced: true });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Unable to load cart.';
          set({ isSyncing: false, syncError: message });
        }
      },

      mergeGuestCart: async (tokenOverride?: string | null) => {
        if (typeof window === 'undefined') return;
        const token = tokenOverride ?? getAuthToken();
        if (!token) {
          await get().hydrateCart(true);
          return;
        }

        set({ isSyncing: true, syncError: null });
        try {
          const res = await cartApi.mergeGuestCart(token);
          if (res?.data?.cart) {
            set({
              ...mapCartDtoState(res.data.cart),
              warnings: res.data.warnings || [],
              isSyncing: false,
            });
            return;
          }
          set({ isSyncing: false });
        } catch {
          await get().hydrateCart(true);
        }
      },

      validateCartForCheckout: async () => {
        set({ isSyncing: true, syncError: null });
        try {
          const res = await cartApi.validateCart(getAuthToken());
          if (res?.data?.cart) {
            set({
              ...mapCartDtoState(res.data.cart),
              warnings: res.data.warnings || [],
              isSyncing: false,
            });
            return {
              valid: Boolean(res.data.valid),
              warnings: res.data.warnings || [],
            };
          }
          set({ isSyncing: false });
          return { valid: get().items.length > 0, warnings: [] };
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Unable to verify cart items.';
          set({ isSyncing: false, syncError: message });
          return { valid: false, warnings: [message] };
        }
      },

      addItem: async (product: Product, quantity = 1, variation?: ProductVariation) => {
        const prevItems = get().items;
        const unitPrice = variation ? variation.price : product.price;
        const optimisticKey = variation ? `${product.id}-${variation.id}` : product.id;

        const existingIndex = prevItems.findIndex(
          (item) =>
            item.id === optimisticKey ||
            (item.product.id === product.id &&
              (item.selectedVariation?.id || null) === (variation?.id || null))
        );

        if (existingIndex > -1) {
          const updated = [...prevItems];
          const newQty = updated[existingIndex].quantity + quantity;
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
            subtotal: newQty * unitPrice,
          };
          set({ items: updated, syncError: null });
        } else {
          const newItem: CartItem = {
            id: optimisticKey,
            product,
            selectedVariation: variation,
            quantity,
            unitPrice,
            subtotal: quantity * unitPrice,
            maxQuantity: variation?.stock ?? product.stockQuantity,
            isAvailable: true,
          };
          set({ items: [...prevItems, newItem], syncError: null });
        }

        if (!isUuid(product.id)) {
          return;
        }

        try {
          const res = await cartApi.addItem(
            {
              product_uuid: product.id,
              variant_uuid: variation && isUuid(variation.id) ? variation.id : undefined,
              quantity,
            },
            getAuthToken()
          );

          if (res?.data) {
            set(mapCartDtoState(res.data));
          }
        } catch (err) {
          set({ items: prevItems });
          const message =
            err instanceof ApiError
              ? err.message
              : 'Unable to add this item to your cart.';
          set({ syncError: message });
          notifyAlert({
            title: 'Could Not Add Item',
            text: message,
            icon: 'warning',
            timer: 2600,
          });
        }
      },

      removeItem: async (itemId: string) => {
        const prevItems = get().items;
        set({
          items: prevItems.filter((item) => item.id !== itemId),
          syncError: null,
        });

        if (!isUuid(itemId)) {
          return;
        }

        try {
          const res = await cartApi.removeItem(itemId, getAuthToken());
          if (res?.data) {
            set(mapCartDtoState(res.data));
          }
        } catch (err) {
          set({ items: prevItems });
          const message = err instanceof Error ? err.message : 'Unable to remove item.';
          set({ syncError: message });
        }
      },

      updateQuantity: async (itemId: string, quantity: number) => {
        if (quantity <= 0) {
          await get().removeItem(itemId);
          return;
        }

        const prevItems = get().items;
        set({
          items: prevItems.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  quantity,
                  subtotal: quantity * item.unitPrice,
                }
              : item
          ),
          syncError: null,
        });

        if (!isUuid(itemId)) {
          return;
        }

        try {
          const res = await cartApi.updateItem(itemId, quantity, getAuthToken());
          if (res?.data) {
            set(mapCartDtoState(res.data));
          }
        } catch (err) {
          set({ items: prevItems });
          const message =
            err instanceof ApiError
              ? err.message
              : 'Unable to update item quantity.';
          set({ syncError: message });
          notifyAlert({
            title: 'Quantity Limit',
            text: message,
            icon: 'warning',
            timer: 2600,
          });
        }
      },

      applyCoupon: async (code: string) => {
        const cleanCode = code.trim().toUpperCase();
        if (!cleanCode) {
          return { success: false, message: 'Please enter a coupon code.' };
        }

        set({ isSyncing: true, syncError: null });
        try {
          const res = await cartApi.applyCoupon(cleanCode, getAuthToken());
          if (res?.data) {
            set({
              ...mapCartDtoState(res.data),
              isSyncing: false,
            });
            return {
              success: true,
              message: `Coupon "${res.data.coupon_code || cleanCode}" applied!`,
            };
          }
          set({ isSyncing: false });
          return { success: false, message: 'Unable to apply coupon.' };
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Invalid or expired coupon code.';
          set({ isSyncing: false, syncError: message });
          return { success: false, message };
        }
      },

      removeCoupon: async () => {
        const prevCoupon = get().appliedCoupon;
        const prevDiscount = get().serverDiscount;
        set({ appliedCoupon: null, serverDiscount: 0, syncError: null });

        try {
          const res = await cartApi.removeCoupon(getAuthToken());
          if (res?.data) {
            set(mapCartDtoState(res.data));
          }
        } catch {
          set({ appliedCoupon: prevCoupon, serverDiscount: prevDiscount });
        }
      },

      clearCart: async () => {
        const prevItems = get().items;
        const prevCoupon = get().appliedCoupon;
        const prevDiscount = get().serverDiscount;

        set({
          items: [],
          appliedCoupon: null,
          serverDiscount: 0,
          warnings: [],
          syncError: null,
        });

        try {
          const res = await cartApi.clearCart(getAuthToken());
          if (res?.data) {
            set(mapCartDtoState(res.data));
          }
        } catch {
          set({
            items: prevItems,
            appliedCoupon: prevCoupon,
            serverDiscount: prevDiscount,
          });
        }
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.subtotal, 0);
      },

      getDiscount: () => {
        if (get().serverDiscount > 0) {
          return Math.min(get().getSubtotal(), get().serverDiscount);
        }
        const subtotal = get().getSubtotal();
        const coupon = get().appliedCoupon;
        if (!coupon) return 0;
        if (coupon.discountAmount && coupon.discountAmount > 0) {
          return Math.min(subtotal, coupon.discountAmount);
        }
        if (coupon.type === 'percent') {
          return (subtotal * coupon.value) / 100;
        }
        return Math.min(subtotal, coupon.value);
      },

      getShippingTotal: () => {
        const vendorGroups = get().getItemsByVendor();
        return vendorGroups.reduce((acc, group) => {
          return acc + (group.subtotal > 300 ? 0 : group.shippingFee);
        }, 0);
      },

      getGrandTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscount();
        const shipping = get().getShippingTotal();
        return Math.max(0, subtotal - discount + shipping);
      },

      getItemsByVendor: () => {
        const groups: Record<string, VendorCartGroup> = {};
        get().items.forEach((item) => {
          const vendor = item.product.vendor;
          const key = vendor?.id || 'platform';
          if (!groups[key]) {
            groups[key] = {
              vendor,
              items: [],
              subtotal: 0,
              shippingFee: 15.0,
              isPlatform: key === 'platform' || vendor?.slug === 'official',
            };
          }
          groups[key].items.push(item);
          groups[key].subtotal += item.subtotal;
        });
        return Object.values(groups);
      },
    }),
    {
      name: 'z-shop-cart-storage',
      storage: createJSONStorage(() => ({
        getItem: (name: string) => {
          if (typeof window === 'undefined') return null;
          return localStorage.getItem(name);
        },
        setItem: (name: string, value: string) => {
          if (typeof window !== 'undefined') {
            localStorage.setItem(name, value);
          }
        },
        removeItem: (name: string) => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(name);
          }
        },
      })),
      partialize: (state) => ({
        items: state.items,
        appliedCoupon: state.appliedCoupon,
        serverDiscount: state.serverDiscount,
      }),
    }
  )
);
