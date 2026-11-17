'use client';

import { create } from 'zustand';

interface UIState {
  isMobileMenuOpen: boolean;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;

  isCategoryMenuOpen: boolean;
  setCategoryMenuOpen: (open: boolean) => void;
  toggleCategoryMenu: () => void;

  isMiniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
  toggleMiniCart: () => void;

  selectedCurrency: string;
  setCurrency: (currency: string) => void;

  selectedLanguage: string;
  setLanguage: (lang: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  openMobileMenu: () => set({ isMobileMenuOpen: true }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  isCategoryMenuOpen: false,
  setCategoryMenuOpen: (open) => set({ isCategoryMenuOpen: open }),
  toggleCategoryMenu: () => set((state) => ({ isCategoryMenuOpen: !state.isCategoryMenuOpen })),

  isMiniCartOpen: false,
  setMiniCartOpen: (open) => set({ isMiniCartOpen: open }),
  toggleMiniCart: () => set((state) => ({ isMiniCartOpen: !state.isMiniCartOpen })),

  selectedCurrency: 'USD',
  setCurrency: (currency) => set({ selectedCurrency: currency }),

  selectedLanguage: 'English',
  setLanguage: (lang) => set({ selectedLanguage: lang }),
}));
