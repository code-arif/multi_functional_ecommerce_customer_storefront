'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AuthUser, UpdateProfilePayload } from '@/types/auth';
import {
  authApi,
  CustomerLoginPayload,
  CustomerRegisterPayload,
} from '@/lib/api/modules/auth.api';
import { ApiError } from '@/lib/api/client';

const AUTH_COOKIE_NAME = 'zshop_customer_auth';

function setAuthCookie(active: boolean, rememberMe = true) {
  if (typeof document === 'undefined') return;
  if (active) {
    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
    document.cookie = `${AUTH_COOKIE_NAME}=1; path=/; max-age=${maxAge}; SameSite=Lax`;
  } else {
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  }
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  isLoading: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  setAuth: (user: AuthUser, token: string, rememberMe?: boolean) => void;
  setUser: (user: AuthUser) => void;
  login: (payload: CustomerLoginPayload, rememberMe?: boolean) => Promise<AuthUser>;
  register: (payload: CustomerRegisterPayload) => Promise<AuthUser>;
  refreshProfile: () => Promise<AuthUser | null>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      isLoading: false,

      setHasHydrated: (hydrated: boolean) => set({ hasHydrated: hydrated }),

      setAuth: (user: AuthUser, token: string, rememberMe = true) => {
        setAuthCookie(true, rememberMe);
        set({
          user,
          token,
          isAuthenticated: true,
        });
      },

      setUser: (user: AuthUser) => {
        set({ user });
      },

      login: async (payload: CustomerLoginPayload, rememberMe = true) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login({
            ...payload,
            device_name: payload.device_name || 'customer-web',
          });
          const { user, token } = response.data;
          get().setAuth(user, token, rememberMe);
          return user;
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (payload: CustomerRegisterPayload) => {
        set({ isLoading: true });
        try {
          const response = await authApi.register(payload);
          const { user, token } = response.data;
          get().setAuth(user, token, true);
          return user;
        } finally {
          set({ isLoading: false });
        }
      },

      refreshProfile: async () => {
        const token = get().token;
        if (!token) {
          get().clearAuth();
          return null;
        }

        try {
          const response = await authApi.me(token);
          const user = response.data;
          setAuthCookie(true, true);
          set({
            user,
            isAuthenticated: true,
          });
          return user;
        } catch (err) {
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            get().clearAuth();
          }
          return null;
        }
      },

      updateProfile: async (payload: UpdateProfilePayload) => {
        const token = get().token;
        if (!token) {
          throw new ApiError('Authentication required.', 401);
        }

        const response = await authApi.updateProfile(token, payload);
        const updatedUser = response.data;
        set({ user: updatedUser });
        return updatedUser;
      },

      logout: async () => {
        const token = get().token;
        set({ isLoading: true });
        try {
          if (token) {
            await authApi.logout(token).catch(() => null);
          }
        } finally {
          get().clearAuth();
          set({ isLoading: false });
        }
      },

      clearAuth: () => {
        setAuthCookie(false);
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'zshop-customer-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
