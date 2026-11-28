'use client';

import { create } from 'zustand';
import {
  categoryApi,
  CategoryItem,
  CategoryNavItem,
  CategoryPopularItem,
} from '@/lib/api/modules/category.api';

interface CategoryState {
  categories: CategoryNavItem[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;

  popularCategories: CategoryPopularItem[];
  isPopularLoading: boolean;
  hasLoadedPopular: boolean;

  allCategories: CategoryItem[];
  isAllLoading: boolean;
  hasLoadedAll: boolean;

  fetchCategories: () => Promise<void>;
  fetchPopularCategories: (limit?: number) => Promise<void>;
  fetchAllCategories: () => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  isLoading: false,
  hasLoaded: false,
  error: null,

  popularCategories: [],
  isPopularLoading: false,
  hasLoadedPopular: false,

  allCategories: [],
  isAllLoading: false,
  hasLoadedAll: false,

  fetchCategories: async () => {
    if (get().isLoading || get().hasLoaded) return;

    set({ isLoading: true, error: null });
    try {
      const res = await categoryApi.getNavigationCategories();
      const list = Array.isArray(res?.data) ? res.data : [];
      set({ categories: list, isLoading: false, hasLoaded: true });
    } catch (err) {
      set({
        isLoading: false,
        hasLoaded: true,
        error: err instanceof Error ? err.message : 'Failed to load categories',
      });
    }
  },

  fetchPopularCategories: async (limit = 16) => {
    if (get().isPopularLoading || get().hasLoadedPopular) return;

    set({ isPopularLoading: true });
    try {
      const res = await categoryApi.getPopularCategories(limit);
      const list = Array.isArray(res?.data) ? res.data : [];
      set({ popularCategories: list, isPopularLoading: false, hasLoadedPopular: true });
    } catch {
      set({ isPopularLoading: false, hasLoadedPopular: true });
    }
  },

  fetchAllCategories: async () => {
    if (get().isAllLoading || get().hasLoadedAll) return;

    set({ isAllLoading: true });
    try {
      const res = await categoryApi.getCategories();
      const list = Array.isArray(res?.data) ? res.data : [];
      set({ allCategories: list, isAllLoading: false, hasLoadedAll: true });
    } catch {
      set({ isAllLoading: false, hasLoadedAll: true });
    }
  },
}));
