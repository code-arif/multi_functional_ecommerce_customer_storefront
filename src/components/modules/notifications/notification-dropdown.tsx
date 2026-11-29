'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Package,
  Ticket,
  TrendingDown,
  MessageSquare,
  Sparkles,
  CheckCheck,
  X,
  ChevronRight,
  Inbox,
  LogIn,
  Heart,
  Tag,
  RefreshCw,
} from 'lucide-react';
import { useNotificationsStore } from '@/store/notifications-store';
import { useChatStore } from '@/store/chat-store';
import { useAuthStore } from '@/store/auth-store';
import { AppNotification, NotificationCategory } from '@/types/notification';
import { cn } from '@/lib/utils';

export const NotificationDropdown: React.FC = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [activeCategory, setActiveCategory] = React.useState<
    'all' | 'order' | 'voucher' | 'chat'
  >('all');

  const containerRef = React.useRef<HTMLDivElement>(null);

  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const isLoggedIn = mounted && hasHydrated && isAuthenticated && Boolean(token);

  const notifications = useNotificationsStore((state) => state.notifications);
  const storeUnreadCount = useNotificationsStore((state) => state.unreadCount);
  const isLoading = useNotificationsStore((state) => state.isLoading);
  const fetchNotifications = useNotificationsStore(
    (state) => state.fetchNotifications
  );
  const markAsRead = useNotificationsStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationsStore((state) => state.markAllAsRead);
  const deleteNotification = useNotificationsStore(
    (state) => state.deleteNotification
  );
  const clearAll = useNotificationsStore((state) => state.clearAll);
  const openChatWidget = useChatStore((state) => state.openWidget);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Poll gently & refresh on window focus when customer is authenticated
  React.useEffect(() => {
    if (!isLoggedIn || !token) return;

    const handleFocus = () => {
      fetchNotifications(token, true);
    };

    const intervalId = window.setInterval(() => {
      fetchNotifications(token, true);
    }, 45000);

    window.addEventListener('focus', handleFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isLoggedIn, token, fetchNotifications]);

  // Close on outside click
  React.useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen && isLoggedIn && token) {
      fetchNotifications(token, true);
    }
  };

  const unreadCount = isLoggedIn ? storeUnreadCount : 0;

  const filteredNotifications = React.useMemo(() => {
    if (activeCategory === 'all') return notifications;
    if (activeCategory === 'order')
      return notifications.filter((n) => n.category === 'order');
    if (activeCategory === 'voucher')
      return notifications.filter(
        (n) =>
          n.category === 'voucher' ||
          n.category === 'price_drop' ||
          n.category === 'wishlist' ||
          n.category === 'promotion'
      );
    if (activeCategory === 'chat')
      return notifications.filter((n) => n.category === 'chat');
    return notifications;
  }, [notifications, activeCategory]);

  const handleNotificationClick = (notif: AppNotification) => {
    if (!notif.isRead) {
      markAsRead(notif.id);
    }

    if (notif.category === 'chat' && notif.vendorId) {
      setIsOpen(false);
      openChatWidget(notif.vendorId);
      return;
    }

    if (notif.linkUrl) {
      setIsOpen(false);
      if (notif.linkUrl.startsWith('http')) {
        window.open(notif.linkUrl, '_blank', 'noopener,noreferrer');
      } else {
        router.push(notif.linkUrl);
      }
    }
  };

  const getCategoryIcon = (category: NotificationCategory) => {
    switch (category) {
      case 'order':
        return <Package size={15} className="text-blue-600" />;
      case 'voucher':
        return <Ticket size={15} className="text-emerald-600" />;
      case 'wishlist':
        return <Heart size={15} className="text-rose-600" />;
      case 'promotion':
        return <Tag size={15} className="text-orange-600" />;
      case 'price_drop':
        return <TrendingDown size={15} className="text-primary" />;
      case 'chat':
        return <MessageSquare size={15} className="text-amber-600" />;
      case 'system':
      default:
        return <Sparkles size={15} className="text-indigo-600" />;
    }
  };

  const getCategoryBg = (category: NotificationCategory) => {
    switch (category) {
      case 'order':
        return 'bg-blue-50 border-blue-200';
      case 'voucher':
        return 'bg-emerald-50 border-emerald-200';
      case 'wishlist':
        return 'bg-rose-50 border-rose-200';
      case 'promotion':
        return 'bg-orange-50 border-orange-200';
      case 'price_drop':
        return 'bg-primary/10 border-primary/20';
      case 'chat':
        return 'bg-amber-50 border-amber-200';
      case 'system':
      default:
        return 'bg-indigo-50 border-indigo-200';
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={handleToggle}
        className="relative w-10 h-10 border border-surface-border flex items-center justify-center text-dark hover:border-primary hover:text-primary transition-colors focus:outline-none"
        title="Notifications"
        aria-label="View notifications"
      >
        <Bell size={18} />

        {/* Live Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-xs animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-[340px] sm:w-[420px] bg-surface shadow-modal border border-surface-border z-50 animate-fadeIn overflow-hidden">
          {!isLoggedIn ? (
            <div className="p-6 text-center space-y-3">
              <div className="w-10 h-10 mx-auto rounded-full bg-surface-gray border border-surface-border flex items-center justify-center text-primary">
                <Bell size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase text-dark">
                  Customer Notifications
                </h4>
                <p className="text-[11px] text-dark-light">
                  Sign in to view your order tracking alerts, wishlist price drops, seller messages, and collected vouchers.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="sqr-btn py-1.5 px-4 text-[11px] inline-flex items-center gap-1.5"
                >
                  <LogIn size={12} />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="sqr-btn-outline py-1.5 px-4 text-[11px]"
                >
                  Register
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="p-4 border-b border-surface-border flex items-center justify-between bg-surface-gray/50">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-dark">
                    Notifications
                  </h4>
                  {unreadCount > 0 && (
                    <span className="text-[10px] font-bold bg-primary text-white px-1.5 py-0.2 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => token && fetchNotifications(token, true)}
                    disabled={isLoading}
                    className="text-dark-light hover:text-primary transition-colors"
                    title="Refresh notifications"
                  >
                    <RefreshCw
                      size={13}
                      className={cn(isLoading && 'animate-spin')}
                    />
                  </button>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllAsRead()}
                      className="text-[11px] text-primary hover:underline font-semibold flex items-center gap-1"
                      title="Mark all notifications as read"
                    >
                      <CheckCheck size={13} />
                      <span>Mark All Read</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 px-3 py-2 border-b border-surface-border bg-surface text-[11px] overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={cn(
                    'px-2.5 py-0.5 rounded-2xs font-semibold transition-colors shrink-0',
                    activeCategory === 'all'
                      ? 'bg-primary text-white'
                      : 'bg-surface-gray text-dark-muted hover:text-dark'
                  )}
                >
                  All ({notifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategory('order')}
                  className={cn(
                    'px-2.5 py-0.5 rounded-2xs font-semibold transition-colors shrink-0 flex items-center gap-1',
                    activeCategory === 'order'
                      ? 'bg-primary text-white'
                      : 'bg-surface-gray text-dark-muted hover:text-dark'
                  )}
                >
                  <Package size={11} />
                  <span>Orders</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategory('voucher')}
                  className={cn(
                    'px-2.5 py-0.5 rounded-2xs font-semibold transition-colors shrink-0 flex items-center gap-1',
                    activeCategory === 'voucher'
                      ? 'bg-primary text-white'
                      : 'bg-surface-gray text-dark-muted hover:text-dark'
                  )}
                >
                  <Heart size={11} />
                  <span>Offers & Wishlist</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategory('chat')}
                  className={cn(
                    'px-2.5 py-0.5 rounded-2xs font-semibold transition-colors shrink-0 flex items-center gap-1',
                    activeCategory === 'chat'
                      ? 'bg-primary text-white'
                      : 'bg-surface-gray text-dark-muted hover:text-dark'
                  )}
                >
                  <MessageSquare size={11} />
                  <span>Chats</span>
                </button>
              </div>

              {/* Notification List */}
              <div className="max-h-[380px] overflow-y-auto divide-y divide-surface-border">
                {isLoading && notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-dark-light space-y-2">
                    <RefreshCw size={22} className="mx-auto animate-spin text-primary" />
                    <p>Loading your notifications...</p>
                  </div>
                ) : filteredNotifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-dark-light space-y-2">
                    <Inbox size={28} className="mx-auto text-dark-light/70" />
                    <p>No notifications yet.</p>
                  </div>
                ) : (
                  filteredNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={cn(
                        'p-3.5 transition-colors relative flex items-start gap-3 group',
                        notif.isRead
                          ? 'bg-surface hover:bg-surface-gray/50'
                          : 'bg-primary-light/20 hover:bg-primary-light/30'
                      )}
                    >
                      {/* Category Icon */}
                      <div
                        className={cn(
                          'w-8 h-8 rounded-full border flex items-center justify-center shrink-0 mt-0.5 shadow-2xs',
                          getCategoryBg(notif.category)
                        )}
                      >
                        {getCategoryIcon(notif.category)}
                      </div>

                      {/* Body Details */}
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => handleNotificationClick(notif)}
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h5
                            className={cn(
                              'text-xs text-dark truncate block',
                              notif.isRead ? 'font-semibold' : 'font-bold'
                            )}
                          >
                            {notif.title}
                          </h5>

                          {!notif.isRead && (
                            <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                          )}
                        </div>

                        <p className="text-[11px] text-dark-muted line-clamp-2 mt-0.5 leading-relaxed">
                          {notif.message}
                        </p>

                        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-dark-light">
                          <span>{notif.createdAt}</span>

                          {notif.actionLabel && (
                            <span className="text-primary font-bold hover:underline inline-flex items-center gap-0.5">
                              <span>{notif.actionLabel}</span>
                              <ChevronRight size={10} />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Optional Image Preview */}
                      {notif.image && (
                        <div className="relative w-10 h-10 rounded-2xs border border-surface-border overflow-hidden shrink-0 bg-surface-gray">
                          <Image
                            src={notif.image}
                            alt="Preview"
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                      )}

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notif.id);
                        }}
                        className="text-dark-light hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                        title="Delete notification"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Footer Ribbon */}
              <div className="p-3 bg-surface-gray border-t border-surface-border flex items-center justify-between text-[11px] text-dark-light">
                {notifications.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => clearAll()}
                    className="text-dark-light hover:text-red-600 font-medium transition-colors"
                  >
                    Clear All
                  </button>
                ) : (
                  <span className="text-dark-light/70">Up to date</span>
                )}

                <Link
                  href="/my-account?tab=orders"
                  onClick={() => setIsOpen(false)}
                  className="font-bold text-primary hover:underline flex items-center gap-1"
                >
                  <span>Manage Orders & Account</span>
                  <ChevronRight size={12} />
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
