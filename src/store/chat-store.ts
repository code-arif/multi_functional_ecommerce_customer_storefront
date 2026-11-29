'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MOCK_VENDORS, MOCK_PRODUCTS } from '@/data/mock-data';

export interface ChatAttachment {
  type: 'image' | 'video';
  url: string;
  name?: string;
  size?: string;
}

export interface ChatProductContext {
  id: string;
  title: string;
  slug: string;
  price: number;
  image: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'seller';
  text?: string;
  attachments?: ChatAttachment[];
  productContext?: ChatProductContext;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

export interface ChatConversation {
  id: string; // vendorId
  sellerId: string;
  sellerName: string;
  sellerSlug: string;
  sellerLogo: string;
  sellerRating: number;
  sellerReviewCount: number;
  isOnline: boolean;
  responseTime: string;
  messages: ChatMessage[];
  unreadCount: number;
  lastUpdated: string;
  isTyping?: boolean;
}

interface ChatStoreState {
  conversations: Record<string, ChatConversation>;
  activeSellerId: string | null;
  isWidgetOpen: boolean;
  isWidgetMinimized: boolean;

  // Actions
  toggleWidget: () => void;
  openWidget: (
    sellerId?: string,
    productContext?: ChatProductContext,
    sellerMeta?: {
      name?: string;
      slug?: string;
      logo?: string;
      rating?: number;
      reviewCount?: number;
    }
  ) => void;
  closeWidget: () => void;
  minimizeWidget: () => void;
  maximizeWidget: () => void;
  setActiveSellerId: (sellerId: string) => void;

  sendMessage: (
    sellerId: string,
    message: {
      text?: string;
      attachments?: ChatAttachment[];
      productContext?: ChatProductContext;
    }
  ) => void;

  markAsRead: (sellerId: string) => void;
  deleteConversation: (sellerId: string) => void;
  clearAllConversations: () => void;
}

// Helper to format local time (e.g. "11:42 AM")
const formatCurrentTime = () => {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Default seed conversations matching MOCK_VENDORS
const buildInitialConversations = (): Record<string, ChatConversation> => {
  const v1 = MOCK_VENDORS[0]; // TechGalaxy Direct
  const v2 = MOCK_VENDORS[1]; // AudioPro Hub
  const v4 = MOCK_VENDORS[3]; // Zenith Camera Works

  const initial: Record<string, ChatConversation> = {};

  if (v1) {
    initial[v1.id] = {
      id: v1.id,
      sellerId: v1.id,
      sellerName: v1.name,
      sellerSlug: v1.slug,
      sellerLogo: v1.logo || '/images/brand/br1.png',
      sellerRating: v1.rating,
      sellerReviewCount: v1.reviewCount,
      isOnline: true,
      responseTime: 'Replies in ~5 mins',
      unreadCount: 1,
      lastUpdated: '10:30 AM',
      messages: [
        {
          id: 'msg-v1-1',
          sender: 'seller',
          text: `Welcome to ${v1.name}! How can we assist you with our consumer tech collection today?`,
          timestamp: '10:15 AM',
          status: 'read',
        },
        {
          id: 'msg-v1-2',
          sender: 'user',
          text: 'Hi, does the smart drone package come with extra rechargeable batteries?',
          timestamp: '10:22 AM',
          status: 'read',
        },
        {
          id: 'msg-v1-3',
          sender: 'seller',
          text: 'Yes! The bundle includes 2 high-capacity LiPo batteries and a multi-port charger hub. Here is a quick look at the package contents:',
          attachments: [
            {
              type: 'image',
              url: '/images/product/1.jpg',
              name: 'drone-battery-bundle.jpg',
              size: '480 KB',
            },
          ],
          timestamp: '10:30 AM',
          status: 'delivered',
        },
      ],
    };
  }

  if (v2) {
    initial[v2.id] = {
      id: v2.id,
      sellerId: v2.id,
      sellerName: v2.name,
      sellerSlug: v2.slug,
      sellerLogo: v2.logo || '/images/brand/br2.png',
      sellerRating: v2.rating,
      sellerReviewCount: v2.reviewCount,
      isOnline: true,
      responseTime: 'Replies in ~15 mins',
      unreadCount: 0,
      lastUpdated: 'Yesterday',
      messages: [
        {
          id: 'msg-v2-1',
          sender: 'seller',
          text: `Hello! AudioPro Hub here. We offer 100% authentic studio audio gear and official manufacturer warranties.`,
          timestamp: 'Yesterday 4:10 PM',
          status: 'read',
        },
        {
          id: 'msg-v2-2',
          sender: 'user',
          text: 'Do these headphones support aptX HD low latency?',
          timestamp: 'Yesterday 4:15 PM',
          status: 'read',
        },
        {
          id: 'msg-v2-3',
          sender: 'seller',
          text: 'Yes, absolutely. They support aptX HD, LDAC, and AAC codecs with zero audio-visual lag for streaming and gaming.',
          timestamp: 'Yesterday 4:18 PM',
          status: 'read',
        },
      ],
    };
  }

  if (v4) {
    initial[v4.id] = {
      id: v4.id,
      sellerId: v4.id,
      sellerName: v4.name,
      sellerSlug: v4.slug,
      sellerLogo: v4.logo || '/images/brand/br4.png',
      sellerRating: v4.rating,
      sellerReviewCount: v4.reviewCount,
      isOnline: false,
      responseTime: 'Replies in a few hours',
      unreadCount: 0,
      lastUpdated: 'Nov 12',
      messages: [
        {
          id: 'msg-v4-1',
          sender: 'seller',
          text: `Thanks for checking out Zenith Camera Works. Feel free to leave questions about lens compatibility or sensors!`,
          timestamp: 'Nov 12, 2:00 PM',
          status: 'read',
        },
      ],
    };
  }

  return initial;
};

export const useChatStore = create<ChatStoreState>()(
  persist(
    (set, get) => ({
      conversations: buildInitialConversations(),
      activeSellerId: 'v1',
      isWidgetOpen: false,
      isWidgetMinimized: false,

      toggleWidget: () => {
        set((state) => ({
          isWidgetOpen: !state.isWidgetOpen,
          isWidgetMinimized: false,
        }));
      },

      openWidget: (sellerId, productContext, sellerMeta) => {
        const conversations = get().conversations;
        const targetId = sellerId || get().activeSellerId || 'v1';

        // If conversation doesn't exist yet, build one from passed vendor metadata or fallback mock
        if (!conversations[targetId]) {
          const mockMatch = MOCK_VENDORS.find((v) => v.id === targetId);
          const sellerName = sellerMeta?.name || mockMatch?.name || 'Z-SHOP Official';
          const sellerSlug = sellerMeta?.slug || mockMatch?.slug || 'official';
          const sellerLogo = sellerMeta?.logo || mockMatch?.logo || '/images/brand/br1.png';
          const sellerRating = sellerMeta?.rating ?? mockMatch?.rating ?? 5;
          const sellerReviewCount = sellerMeta?.reviewCount ?? mockMatch?.reviewCount ?? 0;

          const newConv: ChatConversation = {
            id: targetId,
            sellerId: targetId,
            sellerName,
            sellerSlug,
            sellerLogo,
            sellerRating,
            sellerReviewCount,
            isOnline: true,
            responseTime: 'Replies in ~10 mins',
            unreadCount: 0,
            lastUpdated: formatCurrentTime(),
            messages: [
              {
                id: `welcome-${Date.now()}`,
                sender: 'seller',
                text: `Hello! Welcome to ${sellerName} official store. How can we help you today?`,
                timestamp: formatCurrentTime(),
                status: 'delivered',
              },
            ],
          };

          set({
            conversations: { ...conversations, [targetId]: newConv },
            activeSellerId: targetId,
            isWidgetOpen: true,
            isWidgetMinimized: false,
          });
        } else {
          set({
            activeSellerId: targetId,
            isWidgetOpen: true,
            isWidgetMinimized: false,
          });
        }

        // If product context was provided, send a product inquiry message
        if (productContext) {
          get().sendMessage(targetId, {
            text: `Hi, I have a question about this product.`,
            productContext,
          });
        }
      },

      closeWidget: () => {
        set({ isWidgetOpen: false });
      },

      minimizeWidget: () => {
        set((state) => ({ isWidgetMinimized: !state.isWidgetMinimized }));
      },

      maximizeWidget: () => {
        set({ isWidgetMinimized: false });
      },

      setActiveSellerId: (sellerId: string) => {
        set({ activeSellerId: sellerId });
        get().markAsRead(sellerId);
      },

      sendMessage: (sellerId, messageData) => {
        const { text, attachments, productContext } = messageData;
        const currentConv = get().conversations[sellerId];
        if (!currentConv) return;

        const timeStr = formatCurrentTime();
        const userMsg: ChatMessage = {
          id: `msg-user-${Date.now()}`,
          sender: 'user',
          text,
          attachments,
          productContext,
          timestamp: timeStr,
          status: 'sent',
        };

        const updatedMessages = [...currentConv.messages, userMsg];

        set((state) => ({
          conversations: {
            ...state.conversations,
            [sellerId]: {
              ...currentConv,
              messages: updatedMessages,
              lastUpdated: timeStr,
              isTyping: true,
            },
          },
        }));

        // Simulate intelligent seller reply after 1.6s
        setTimeout(() => {
          const refreshedConv = get().conversations[sellerId];
          if (!refreshedConv) return;

          let replyText = `Thanks for reaching out! We are happy to help with any specifications or shipping questions.`;
          let replyAttachments: ChatAttachment[] | undefined;

          if (attachments && attachments.some((a) => a.type === 'video')) {
            replyText = `Thank you for sharing the video clip! Our technical quality team has received the footage and verified the details.`;
          } else if (attachments && attachments.some((a) => a.type === 'image')) {
            replyText = `Thank you for sending the photo! We've checked the image against our warehouse inventory and everything matches.`;
          } else if (productContext) {
            replyText = `Hello! Regarding the ${productContext.title}: Yes, this item is in stock with express delivery available. Would you like to know more about its technical specifications or warranty coverage?`;
          } else if (text && /discount|coupon|offer|price/i.test(text)) {
            replyText = `We currently offer a special direct store coupon for orders over $150! Use coupon code VENDOR10 at checkout for an extra 10% discount.`;
          } else if (text && /shipping|delivery|when|courier/i.test(text)) {
            replyText = `We ship orders within 24 business hours via tracked express logistics. Standard delivery usually takes 2-3 business days.`;
          } else if (text && /warranty|guarantee|return/i.test(text)) {
            replyText = `All our products come with an official 1-year seller warranty and a 30-day money-back guarantee.`;
          }

          const sellerMsg: ChatMessage = {
            id: `msg-seller-${Date.now()}`,
            sender: 'seller',
            text: replyText,
            attachments: replyAttachments,
            timestamp: formatCurrentTime(),
            status: 'delivered',
          };

          const isCurrentActive = get().activeSellerId === sellerId && get().isWidgetOpen;

          set((state) => ({
            conversations: {
              ...state.conversations,
              [sellerId]: {
                ...refreshedConv,
                messages: [...refreshedConv.messages, sellerMsg],
                isTyping: false,
                lastUpdated: formatCurrentTime(),
                unreadCount: isCurrentActive ? 0 : refreshedConv.unreadCount + 1,
              },
            },
          }));
        }, 1600);
      },

      markAsRead: (sellerId: string) => {
        set((state) => {
          const conv = state.conversations[sellerId];
          if (!conv || conv.unreadCount === 0) return state;
          return {
            conversations: {
              ...state.conversations,
              [sellerId]: {
                ...conv,
                unreadCount: 0,
              },
            },
          };
        });
      },

      deleteConversation: (sellerId: string) => {
        set((state) => {
          const updated = { ...state.conversations };
          delete updated[sellerId];
          const remainingIds = Object.keys(updated);
          return {
            conversations: updated,
            activeSellerId: remainingIds.length > 0 ? remainingIds[0] : null,
          };
        });
      },

      clearAllConversations: () => {
        set({
          conversations: {},
          activeSellerId: null,
        });
      },
    }),
    {
      name: 'zshop_marketplace_chat_storage',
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
