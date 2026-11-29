'use client';

import { create } from 'zustand';
import { AppNotification } from '@/types/notification';
import { useAuthStore } from './auth-store';
import {
  notificationApi,
  mapBackendNotification,
} from '@/lib/api/modules/notification.api';

interface NotificationsState {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  hasSynced: boolean;
  error: string | null;

  fetchNotifications: (token: string, force?: boolean) => Promise<void>;
  resetNotifications: () => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  addNotification: (
    notif: Omit<AppNotification, 'id' | 'createdAt' | 'timestamp' | 'isRead'>
  ) => void;
  getUnreadCount: () => number;
}

export const useNotificationsStore = create<NotificationsState>()((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  hasSynced: false,
  error: null,

  fetchNotifications: async (token: string, force = false) => {
    if (!token) return;
    if (get().isLoading && !force) return;
    if (!force && get().hasSynced) return;

    set({ isLoading: true, error: null });
    try {
      const res = await notificationApi.getNotifications(token, { per_page: 25 });
      const items = Array.isArray(res?.data) ? res.data.map(mapBackendNotification) : [];
      const unread =
        typeof res?.unread === 'number'
          ? res.unread
          : items.filter((n) => !n.isRead).length;

      set({
        notifications: items,
        unreadCount: unread,
        hasSynced: true,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Unable to load notifications.',
      });
    } finally {
      set({ isLoading: false });
    }
  },

  resetNotifications: () => {
    set({
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      hasSynced: false,
      error: null,
    });
  },

  markAsRead: async (id: string) => {
    const target = get().notifications.find((n) => n.id === id);
    const wasUnread = target ? !target.isRead : false;

    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
    }));

    const { token } = useAuthStore.getState();
    if (!token) return;

    try {
      const res = await notificationApi.markAsRead(token, id);
      if (typeof res?.unread === 'number') {
        set({ unreadCount: res.unread });
      }
    } catch {
      // Non-blocking fallback: UI remains consistent and refreshes on next sync
    }
  },

  markAllAsRead: async () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));

    const { token } = useAuthStore.getState();
    if (!token) return;

    try {
      await notificationApi.markAllAsRead(token);
    } catch {
      // Refresh on next open if network fails
    }
  },

  deleteNotification: async (id: string) => {
    const target = get().notifications.find((n) => n.id === id);
    const wasUnread = target ? !target.isRead : false;

    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
      unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
    }));

    const { token } = useAuthStore.getState();
    if (!token) return;

    try {
      const res = await notificationApi.deleteNotification(token, id);
      if (typeof res?.unread === 'number') {
        set({ unreadCount: res.unread });
      }
    } catch {
      // Ignored cleanly
    }
  },

  clearAll: async () => {
    set({ notifications: [], unreadCount: 0 });

    const { token } = useAuthStore.getState();
    if (!token) return;

    try {
      await notificationApi.clearAll(token);
    } catch {
      // Ignored cleanly
    }
  },

  addNotification: (notif) => {
    const id = `notif-${Date.now()}`;
    const newNotif: AppNotification = {
      ...notif,
      id,
      createdAt: 'Just now',
      timestamp: Date.now(),
      isRead: false,
    };

    set((state) => ({
      notifications: [newNotif, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));
  },

  getUnreadCount: () => get().unreadCount,
}));
