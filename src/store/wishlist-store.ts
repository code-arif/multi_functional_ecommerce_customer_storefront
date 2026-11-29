'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Product } from '@/types';
import { useAuthStore } from './auth-store';
import { useAuthModalStore } from './auth-modal-store';
import { wishlistApi } from '@/lib/api/modules/wishlist.api';
import { notifyAlert } from '@/lib/sweetalert';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface WishlistState {
  items: Product[];
  remoteUuids: string[];
  hasSyncedRemote: boolean;
  isSyncing: boolean;

  syncIds: (token: string, force?: boolean) => Promise<void>;
  resetRemote: () => void;
  ensureAdded: (product: Product) => Promise<'added' | 'already' | 'error'>;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  /**
   * Returns true if wishlist toggle executed, or false if intercepted by Quick Login.
   */
  toggleItem: (product: Product) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      remoteUuids: [],
      hasSyncedRemote: false,
      isSyncing: false,

      syncIds: async (token: string, force = false) => {
        if (!token) return;
        if (get().isSyncing && !force) return;
        if (!force && get().hasSyncedRemote) return;

        set({ isSyncing: true });
        try {
          const res = await wishlistApi.getWishlistIds(token);
          const uuids = Array.isArray(res?.data?.uuids) ? res.data.uuids : [];
          set({
            remoteUuids: uuids,
            hasSyncedRemote: true,
          });
        } catch {
          // Leave existing state intact on transient network failure
        } finally {
          set({ isSyncing: false });
        }
      },

      resetRemote: () => {
        set({
          remoteUuids: [],
          hasSyncedRemote: false,
          isSyncing: false,
        });
      },

      ensureAdded: async (product: Product) => {
        const { isAuthenticated, token } = useAuthStore.getState();
        if (!isAuthenticated || !token || !UUID_REGEX.test(product.id)) {
          return 'error';
        }

        // Sync fresh IDs first so we never accidentally toggle OFF an already-saved item
        await get().syncIds(token, true);
        if (get().remoteUuids.includes(product.id)) {
          set((state) => ({
            items: state.items.some((item) => item.id === product.id)
              ? state.items
              : [product, ...state.items],
          }));
          return 'already';
        }

        try {
          const res = await wishlistApi.toggle(token, product.id);
          const serverWishlisted = Boolean(res?.data?.wishlisted);
          set((state) => ({
            remoteUuids: serverWishlisted
              ? Array.from(new Set([product.id, ...state.remoteUuids]))
              : state.remoteUuids.filter((id) => id !== product.id),
            items: serverWishlisted
              ? state.items.some((i) => i.id === product.id)
                ? state.items
                : [product, ...state.items]
              : state.items,
            hasSyncedRemote: true,
          }));
          return 'added';
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'Could not update wishlist.';
          notifyAlert({
            title: 'Wishlist Error',
            text: message,
            icon: 'error',
            timer: 2500,
          });
          return 'error';
        }
      },

      addItem: (product: Product) => {
        if (get().isInWishlist(product.id)) return;
        get().toggleItem(product);
      },

      removeItem: (productId: string) => {
        const { isAuthenticated, token } = useAuthStore.getState();
        if (!isAuthenticated || !token) return;

        const prevItems = get().items;
        const prevUuids = get().remoteUuids;

        set({
          items: prevItems.filter((item) => item.id !== productId),
          remoteUuids: prevUuids.filter((id) => id !== productId),
        });

        if (UUID_REGEX.test(productId)) {
          wishlistApi.remove(token, productId).catch((err) => {
            set({ items: prevItems, remoteUuids: prevUuids });
            notifyAlert({
              title: 'Wishlist Error',
              text: err?.message || 'Could not remove item from wishlist.',
              icon: 'error',
              timer: 2500,
            });
          });
        }
      },

      isInWishlist: (productId: string) => {
        const { isAuthenticated } = useAuthStore.getState();
        if (!isAuthenticated) return false;

        if (get().hasSyncedRemote) {
          return get().remoteUuids.includes(productId);
        }
        return (
          get().remoteUuids.includes(productId) ||
          get().items.some((item) => item.id === productId)
        );
      },

      toggleItem: (product: Product) => {
        const { isAuthenticated, token } = useAuthStore.getState();

        // Guest users: open Daraz-style Quick Login Modal & auto-save item after sign-in
        if (!isAuthenticated || !token) {
          useAuthModalStore.getState().openQuickLogin({
            title: 'Sign In to Save Wishlist',
            message: `Sign in to save "${product.title}" to your wishlist and sync across devices.`,
            onSuccess: async () => {
              const status = await useWishlistStore.getState().ensureAdded(product);
              if (status === 'added' || status === 'already') {
                notifyAlert({
                  title: status === 'already' ? 'Already in Wishlist' : 'Added to Wishlist!',
                  text:
                    status === 'already'
                      ? `"${product.title}" is already saved in your wishlist.`
                      : `"${product.title}" has been added to your wishlist.`,
                  icon: status === 'already' ? 'info' : 'success',
                  timer: 2200,
                });
              }
            },
          });
          return false;
        }

        const currentlyIn = get().isInWishlist(product.id);
        const prevItems = get().items;
        const prevUuids = get().remoteUuids;

        // Optimistic update for responsive UI
        if (currentlyIn) {
          set({
            items: prevItems.filter((item) => item.id !== product.id),
            remoteUuids: prevUuids.filter((id) => id !== product.id),
          });
        } else {
          set({
            items: prevItems.some((item) => item.id === product.id)
              ? prevItems
              : [product, ...prevItems],
            remoteUuids: prevUuids.includes(product.id)
              ? prevUuids
              : [product.id, ...prevUuids],
          });
        }

        if (UUID_REGEX.test(product.id)) {
          wishlistApi
            .toggle(token, product.id)
            .then((res) => {
              const serverWishlisted = Boolean(res?.data?.wishlisted);
              set((state) => ({
                remoteUuids: serverWishlisted
                  ? Array.from(new Set([product.id, ...state.remoteUuids]))
                  : state.remoteUuids.filter((id) => id !== product.id),
                hasSyncedRemote: true,
              }));
            })
            .catch((err) => {
              set({ items: prevItems, remoteUuids: prevUuids });
              notifyAlert({
                title: 'Wishlist Error',
                text: err?.message || 'Could not update wishlist.',
                icon: 'error',
                timer: 2500,
              });
            });
        }

        return true;
      },

      clearWishlist: () => {
        const { isAuthenticated, token } = useAuthStore.getState();
        const prevItems = get().items;
        const prevUuids = get().remoteUuids;

        set({ items: [], remoteUuids: [] });

        if (isAuthenticated && token) {
          wishlistApi.clear(token).catch((err) => {
            set({ items: prevItems, remoteUuids: prevUuids });
            notifyAlert({
              title: 'Wishlist Error',
              text: err?.message || 'Could not clear wishlist.',
              icon: 'error',
              timer: 2500,
            });
          });
        }
      },
    }),
    {
      name: 'z-shop-wishlist-storage',
      version: 2,
      migrate: () => ({
        items: [],
      }),
      partialize: (state) => ({
        items: state.items,
      }),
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
