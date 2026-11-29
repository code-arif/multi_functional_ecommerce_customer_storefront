'use client';

import { create } from 'zustand';

export interface OpenQuickLoginOptions {
  title?: string;
  message?: string;
  onSuccess?: () => Promise<void> | void;
}

interface AuthModalState {
  isOpen: boolean;
  title: string;
  message: string;
  pendingCallback: (() => Promise<void> | void) | null;

  openQuickLogin: (options?: OpenQuickLoginOptions) => void;
  closeQuickLogin: () => void;
  completeQuickLogin: () => Promise<void>;
}

const DEFAULT_TITLE = 'Sign In to Continue';
const DEFAULT_MESSAGE = 'Sign in to your Z-SHOP account to continue.';

export const useAuthModalStore = create<AuthModalState>((set, get) => ({
  isOpen: false,
  title: DEFAULT_TITLE,
  message: DEFAULT_MESSAGE,
  pendingCallback: null,

  openQuickLogin: (options) => {
    set({
      isOpen: true,
      title: options?.title || DEFAULT_TITLE,
      message: options?.message || DEFAULT_MESSAGE,
      pendingCallback: options?.onSuccess ?? null,
    });
  },

  closeQuickLogin: () => {
    set({
      isOpen: false,
      title: DEFAULT_TITLE,
      message: DEFAULT_MESSAGE,
      pendingCallback: null,
    });
  },

  completeQuickLogin: async () => {
    const callback = get().pendingCallback;
    set({
      isOpen: false,
      title: DEFAULT_TITLE,
      message: DEFAULT_MESSAGE,
      pendingCallback: null,
    });

    if (callback) {
      await callback();
    }
  },
}));
