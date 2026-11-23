'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SearchState {
  recentSearches: string[];
  trendingKeywords: string[];
  addRecentSearch: (query: string) => void;
  removeRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

const DEFAULT_TRENDING = [
  '4K Drone',
  'Wireless Headphone',
  'DSLR Camera',
  'Fitness Smartwatch',
  'Fast Charger',
  'Gaming Keyboard',
  'Bluetooth Speaker',
  'Action Camera',
];

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      recentSearches: ['4K Drone', 'Noise Cancelling Headphone', 'Smart Watch'],
      trendingKeywords: DEFAULT_TRENDING,

      addRecentSearch: (query: string) => {
        const trimmed = query.trim();
        if (!trimmed) return;

        set((state) => {
          const filtered = state.recentSearches.filter(
            (item) => item.toLowerCase() !== trimmed.toLowerCase()
          );
          // Keep up to 8 recent searches, latest first
          return {
            recentSearches: [trimmed, ...filtered].slice(0, 8),
          };
        });
      },

      removeRecentSearch: (query: string) => {
        set((state) => ({
          recentSearches: state.recentSearches.filter(
            (item) => item.toLowerCase() !== query.toLowerCase()
          ),
        }));
      },

      clearRecentSearches: () => {
        set({ recentSearches: [] });
      },
    }),
    {
      name: 'zshop-search-history',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
