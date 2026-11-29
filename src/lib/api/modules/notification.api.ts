import { apiClient } from '../client';
import { AppNotification, NotificationCategory } from '@/types/notification';

export interface BackendNotificationItem {
  id: string;
  type: string;
  raw_type?: string;
  title: string;
  message: string;
  action_url?: string | null;
  data?: Record<string, unknown> | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
}

export interface NotificationListApiResponse {
  success: boolean;
  message?: string;
  data: BackendNotificationItem[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  unread: number;
}

export interface NotificationActionApiResponse {
  success: boolean;
  message?: string;
  unread: number;
}

function formatRelativeTime(isoDate: string): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 'Just now';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const diffMins = Math.floor(diffSeconds / 60);
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;

  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function normalizeCategory(rawType: string): NotificationCategory {
  const lower = (rawType || 'system').toLowerCase();
  if (lower.includes('order')) return 'order';
  if (lower.includes('voucher') || lower.includes('coupon')) return 'voucher';
  if (lower.includes('price')) return 'price_drop';
  if (lower.includes('wishlist')) return 'wishlist';
  if (lower.includes('promo') || lower.includes('stock')) return 'promotion';
  if (lower.includes('chat') || lower.includes('message')) return 'chat';
  return 'system';
}

function resolveActionLabel(category: NotificationCategory, actionUrl?: string | null): string | undefined {
  if (!actionUrl) return undefined;
  if (actionUrl.startsWith('/products/')) return 'View Product';
  if (category === 'order' || actionUrl.includes('orders')) return 'Track Order';
  if (category === 'voucher') return 'View Voucher';
  if (category === 'chat') return 'Open Chat';
  return 'View Details';
}

export function mapBackendNotification(item: BackendNotificationItem): AppNotification {
  const category = normalizeCategory(item.type);
  const ts = new Date(item.created_at).getTime();
  const payload = item.data || {};
  const actionUrl = item.action_url || undefined;

  return {
    id: String(item.id),
    category,
    title: item.title,
    message: item.message,
    createdAt: formatRelativeTime(item.created_at),
    timestamp: Number.isNaN(ts) ? Date.now() : ts,
    isRead: Boolean(item.is_read),
    linkUrl: actionUrl,
    actionLabel: resolveActionLabel(category, actionUrl),
    vendorId: typeof payload.vendor_uuid === 'string' ? payload.vendor_uuid : undefined,
    vendorName: typeof payload.vendor_name === 'string' ? payload.vendor_name : undefined,
    productUuid: typeof payload.product_uuid === 'string' ? payload.product_uuid : undefined,
    productName: typeof payload.product_name === 'string' ? payload.product_name : undefined,
    image: typeof payload.image === 'string' ? payload.image : undefined,
  };
}

export const notificationApi = {
  /**
   * GET /api/v1/notifications
   */
  getNotifications(
    token: string,
    params: { page?: number; per_page?: number; unread_only?: boolean; type?: string } = {}
  ): Promise<NotificationListApiResponse> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.per_page) query.set('per_page', String(params.per_page));
    if (params.unread_only) query.set('unread_only', '1');
    if (params.type && params.type !== 'all') query.set('type', params.type);

    const qs = query.toString();
    return apiClient<NotificationListApiResponse>(`/notifications${qs ? `?${qs}` : ''}`, {
      method: 'GET',
      token,
    });
  },

  /**
   * POST /api/v1/notifications/{id}/read
   */
  markAsRead(token: string, id: string): Promise<NotificationActionApiResponse> {
    return apiClient<NotificationActionApiResponse>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: 'POST',
      token,
    });
  },

  /**
   * POST /api/v1/notifications/read-all
   */
  markAllAsRead(token: string): Promise<NotificationActionApiResponse> {
    return apiClient<NotificationActionApiResponse>('/notifications/read-all', {
      method: 'POST',
      token,
    });
  },

  /**
   * DELETE /api/v1/notifications/{id}
   */
  deleteNotification(token: string, id: string): Promise<NotificationActionApiResponse> {
    return apiClient<NotificationActionApiResponse>(`/notifications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    });
  },

  /**
   * DELETE /api/v1/notifications
   */
  clearAll(token: string): Promise<NotificationActionApiResponse> {
    return apiClient<NotificationActionApiResponse>('/notifications', {
      method: 'DELETE',
      token,
    });
  },
};
