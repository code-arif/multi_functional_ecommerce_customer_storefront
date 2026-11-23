'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AppNotification, NotificationCategory } from '@/types/notification';

interface NotificationsState {
  notifications: AppNotification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  addNotification: (
    notif: Omit<AppNotification, 'id' | 'createdAt' | 'timestamp' | 'isRead'>
  ) => void;
  getUnreadCount: () => number;
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    category: 'order',
    title: 'Package #PKG-894102-1 Delivered!',
    message: 'Steadfast Express has confirmed direct delivery to your address. Package verified and signed.',
    createdAt: '15 mins ago',
    timestamp: Date.now() - 15 * 60 * 1000,
    isRead: false,
    linkUrl: '/my-account?tab=orders',
    actionLabel: 'Track Package',
    image: '/images/product/product-details-img1.jpg',
  },
  {
    id: 'notif-2',
    category: 'voucher',
    title: '$20 Store Voucher Expiring Soon!',
    message: 'Your collected coupon from TechGalaxy Direct expires in 48 hours. Don’t miss your savings!',
    createdAt: '2 hours ago',
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
    isRead: false,
    linkUrl: '/my-account?tab=vouchers',
    actionLabel: 'Apply Voucher',
  },
  {
    id: 'notif-3',
    category: 'price_drop',
    title: 'Price Drop Alert: 20% OFF!',
    message: 'Professional 4K Drone on your wishlist is now on sale for $260.00 (down from $320.00).',
    createdAt: '5 hours ago',
    timestamp: Date.now() - 5 * 60 * 60 * 1000,
    isRead: false,
    linkUrl: '/products/professional-4k-drone',
    actionLabel: 'Shop Now',
    image: '/images/product/product-img1.jpg',
  },
  {
    id: 'notif-4',
    category: 'chat',
    title: 'New Message from SoundWave Official',
    message: '"Hi Alex, your requested PDF user guide and 1-year warranty certificate have been dispatched."',
    createdAt: '1 day ago',
    timestamp: Date.now() - 24 * 60 * 60 * 1000,
    isRead: true,
    vendorId: 'v2',
    vendorName: 'SoundWave Official',
    actionLabel: 'Reply in Chat',
  },
  {
    id: 'notif-5',
    category: 'system',
    title: 'Flash Sale Live Now!',
    message: 'Enjoy up to 50% discount on drones, wireless audio and smartwatches throughout this weekend.',
    createdAt: '2 days ago',
    timestamp: Date.now() - 48 * 60 * 60 * 1000,
    isRead: true,
    linkUrl: '/shop',
    actionLabel: 'Explore Deals',
  },
];

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: INITIAL_NOTIFICATIONS,

      markAsRead: (id: string) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        }));
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({
            ...n,
            isRead: true,
          })),
        }));
      },

      deleteNotification: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      clearAll: () => {
        set({ notifications: [] });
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
        }));
      },

      getUnreadCount: () => {
        return get().notifications.filter((n) => !n.isRead).length;
      },
    }),
    {
      name: 'zshop-notifications-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
