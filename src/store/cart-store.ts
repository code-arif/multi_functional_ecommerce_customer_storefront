'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, ProductVariation, VendorCartGroup } from '@/types';
import { MOCK_PRODUCTS } from '@/data/mock-data';

export interface AppliedCoupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
}

interface CartState {
  items: CartItem[];
  appliedCoupon: AppliedCoupon | null;
  addItem: (product: Product, quantity?: number, variation?: ProductVariation) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  clearCart: () => void;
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
      items: [
        {
          id: `${MOCK_PRODUCTS[0].id}`,
          product: MOCK_PRODUCTS[0],
          quantity: 1,
          unitPrice: MOCK_PRODUCTS[0].price,
          subtotal: MOCK_PRODUCTS[0].price,
        },
        {
          id: `${MOCK_PRODUCTS[1].id}`,
          product: MOCK_PRODUCTS[1],
          quantity: 2,
          unitPrice: MOCK_PRODUCTS[1].price,
          subtotal: MOCK_PRODUCTS[1].price * 2,
        },
      ],
      appliedCoupon: null,

      addItem: (product: Product, quantity = 1, variation?: ProductVariation) => {
        const itemId = variation ? `${product.id}-${variation.id}` : product.id;
        const currentItems = get().items;
        const existingIndex = currentItems.findIndex((item) => item.id === itemId);
        const unitPrice = variation ? variation.price : product.price;

        if (existingIndex > -1) {
          const updatedItems = [...currentItems];
          const newQty = updatedItems[existingIndex].quantity + quantity;
          updatedItems[existingIndex] = {
            ...updatedItems[existingIndex],
            quantity: newQty,
            subtotal: newQty * unitPrice,
          };
          set({ items: updatedItems });
        } else {
          const newItem: CartItem = {
            id: itemId,
            product,
            selectedVariation: variation,
            quantity,
            unitPrice,
            subtotal: quantity * unitPrice,
          };
          set({ items: [...currentItems, newItem] });
        }
      },

      removeItem: (itemId: string) => {
        set({
          items: get().items.filter((item) => item.id !== itemId),
        });
      },

      updateQuantity: (itemId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }
        set({
          items: get().items.map((item) => {
            if (item.id === itemId) {
              return {
                ...item,
                quantity,
                subtotal: quantity * item.unitPrice,
              };
            }
            return item;
          }),
        });
      },

      applyCoupon: (code: string) => {
        const cleanCode = code.trim().toUpperCase();
        if (cleanCode === 'ZSHOP10') {
          set({ appliedCoupon: { code: 'ZSHOP10', type: 'percent', value: 10 } });
          return { success: true, message: 'Coupon "ZSHOP10" applied! (10% Off)' };
        }
        if (cleanCode === 'SAVE20') {
          set({ appliedCoupon: { code: 'SAVE20', type: 'fixed', value: 20 } });
          return { success: true, message: 'Coupon "SAVE20" applied! ($20 Off)' };
        }
        if (cleanCode === 'BLACKFRIDAY') {
          set({ appliedCoupon: { code: 'BLACKFRIDAY', type: 'percent', value: 15 } });
          return { success: true, message: 'Coupon "BLACKFRIDAY" applied! (15% Off)' };
        }
        return { success: false, message: 'Invalid coupon code. Try ZSHOP10 or SAVE20' };
      },

      removeCoupon: () => set({ appliedCoupon: null }),

      clearCart: () => set({ items: [], appliedCoupon: null }),

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.subtotal, 0);
      },

      getDiscount: () => {
        const subtotal = get().getSubtotal();
        const coupon = get().appliedCoupon;
        if (!coupon) return 0;
        if (coupon.type === 'percent') {
          return (subtotal * coupon.value) / 100;
        }
        return Math.min(subtotal, coupon.value);
      },

      getShippingTotal: () => {
        const vendorGroups = get().getItemsByVendor();
        // Base shipping fee is $15 per vendor, free if vendor subtotal > $300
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
          if (!groups[vendor.id]) {
            groups[vendor.id] = {
              vendor,
              items: [],
              subtotal: 0,
              shippingFee: 15.0,
            };
          }
          groups[vendor.id].items.push(item);
          groups[vendor.id].subtotal += item.subtotal;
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
    }
  )
);
