'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Product } from '@/types';
import { MOCK_PRODUCTS } from '@/data/mock-data';

interface CompareState {
  items: Product[];
  addItem: (product: Product) => { success: boolean; message: string };
  removeItem: (productId: string) => void;
  isInCompare: (productId: string) => boolean;
  clearCompare: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      // Seed with initial sample products
      items: [MOCK_PRODUCTS[0], MOCK_PRODUCTS[1], MOCK_PRODUCTS[4]],

      addItem: (product: Product) => {
        const current = get().items;
        if (current.some((item) => item.id === product.id)) {
          return { success: false, message: 'Product already in comparison list.' };
        }
        if (current.length >= 4) {
          return { success: false, message: 'You can compare up to 4 products at once.' };
        }
        set({ items: [...current, product] });
        return { success: true, message: 'Added to product comparison.' };
      },

      removeItem: (productId: string) => {
        set({
          items: get().items.filter((item) => item.id !== productId),
        });
      },

      isInCompare: (productId: string) => {
        return get().items.some((item) => item.id === productId);
      },

      clearCompare: () => set({ items: [] }),
    }),
    {
      name: 'z-shop-compare-storage',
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
