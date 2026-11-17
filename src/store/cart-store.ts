'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, ProductVariation, VendorCartGroup } from '@/types';
import { MOCK_PRODUCTS } from '@/data/mock-data';

interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity?: number, variation?: ProductVariation) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
  getItemsByVendor: () => VendorCartGroup[];
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      // Seed with initial sample products for initial presentation matching Galio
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
          quantity: 1,
          unitPrice: MOCK_PRODUCTS[1].price,
          subtotal: MOCK_PRODUCTS[1].price,
        },
      ],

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

      clearCart: () => set({ items: [] }),

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.subtotal, 0);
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
              shippingFee: 15.0, // base vendor shipping estimate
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
