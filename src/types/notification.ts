export type NotificationCategory =
  | 'order'
  | 'voucher'
  | 'price_drop'
  | 'wishlist'
  | 'promotion'
  | 'chat'
  | 'system';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string;
  timestamp: number;
  isRead: boolean;
  linkUrl?: string;
  actionLabel?: string;
  vendorId?: string;
  vendorName?: string;
  image?: string;
  productUuid?: string;
  productName?: string;
}
