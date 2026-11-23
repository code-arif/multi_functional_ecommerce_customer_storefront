'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MarketplaceOrder, OrderPackage } from '@/types/order';
import { MOCK_VENDORS, MOCK_PRODUCTS } from '@/data/mock-data';

const INITIAL_ORDERS: MarketplaceOrder[] = [
  {
    id: 'ORD-894102',
    createdAt: 'Nov 14, 2026',
    customerName: 'Alex Thorne',
    customerEmail: 'alex.thorne@example.com',
    customerPhone: '+1 (555) 012-3456',
    shippingAddress: {
      fullName: 'Alex Thorne',
      phone: '+1 (555) 012-3456',
      street: '1234 Tech Blvd, Apt 4B',
      city: 'Dhaka - North',
      region: 'Dhaka',
      zipCode: '1216',
    },
    paymentMethod: 'Credit / Debit Card (VISA)',
    paymentStatus: 'Paid',
    subtotal: 485.0,
    totalDiscount: 30.0,
    shippingTotal: 15.0,
    grandTotal: 470.0,
    packages: [
      {
        packageId: 'PKG-894102-1',
        packageNumber: 1,
        totalPackages: 2,
        vendorId: 'v1',
        vendorName: 'TechGalaxy Direct',
        vendorSlug: 'techgalaxy-direct',
        vendorLogo: '/images/brand/br1.png',
        status: 'Delivered',
        stepIndex: 4,
        carrierName: 'Steadfast Express',
        trackingNumber: 'SF-892147-BD',
        estimatedDeliveryDate: 'Nov 16, 2026',
        deliveredDate: 'Nov 16, 2026, 02:40 PM',
        subtotal: 260.0,
        shippingFee: 0.0,
        items: [
          {
            id: 'item-1',
            productId: MOCK_PRODUCTS[0]?.id || '1',
            title: MOCK_PRODUCTS[0]?.title || 'Professional 4K Quadcopter Drone',
            slug: MOCK_PRODUCTS[0]?.slug || 'professional-4k-drone',
            image: MOCK_PRODUCTS[0]?.images[0] || '/images/product/1.jpg',
            quantity: 1,
            price: 260.0,
            color: 'Space Gray',
            size: 'Standard Bundle',
          },
        ],
        checkpoints: [
          {
            title: 'Package Delivered',
            description: 'Delivered directly to customer recipient [Alex Thorne]. Signed & verified.',
            date: 'Nov 16, 2026',
            time: '02:40 PM',
            isCompleted: true,
          },
          {
            title: 'Out for Delivery',
            description: 'Courier agent has departed from Mirpur Delivery Hub with parcel.',
            date: 'Nov 16, 2026',
            time: '09:15 AM',
            isCompleted: true,
          },
          {
            title: 'Arrived at Destination Hub',
            description: 'Sorted at North Dhaka Central Logistics Facility.',
            date: 'Nov 15, 2026',
            time: '07:30 PM',
            isCompleted: true,
          },
          {
            title: 'In Transit with Courier',
            description: 'Handed over by TechGalaxy warehouse to Steadfast Express.',
            date: 'Nov 15, 2026',
            time: '11:00 AM',
            isCompleted: true,
          },
          {
            title: 'Packed & Ready',
            description: 'Seller has packaged your item and attached tracking barcode.',
            date: 'Nov 14, 2026',
            time: '04:15 PM',
            isCompleted: true,
          },
          {
            title: 'Order Placed & Confirmed',
            description: 'Escrow payment processed. Order dispatched to TechGalaxy store.',
            date: 'Nov 14, 2026',
            time: '10:30 AM',
            isCompleted: true,
          },
        ],
      },
      {
        packageId: 'PKG-894102-2',
        packageNumber: 2,
        totalPackages: 2,
        vendorId: 'v2',
        vendorName: 'AudioPro Hub',
        vendorSlug: 'audiopro-hub',
        vendorLogo: '/images/brand/br2.png',
        status: 'Delivered',
        stepIndex: 4,
        carrierName: 'Paperfly Express',
        trackingNumber: 'PF-330192-BD',
        estimatedDeliveryDate: 'Nov 17, 2026',
        deliveredDate: 'Nov 17, 2026, 11:15 AM',
        subtotal: 210.0,
        shippingFee: 15.0,
        items: [
          {
            id: 'item-2',
            productId: MOCK_PRODUCTS[1]?.id || '2',
            title: MOCK_PRODUCTS[1]?.title || 'Wireless Noise-Cancelling Studio Headphones',
            slug: MOCK_PRODUCTS[1]?.slug || 'wireless-studio-headphones',
            image: MOCK_PRODUCTS[1]?.images[0] || '/images/product/2.jpg',
            quantity: 1,
            price: 210.0,
            color: 'Matte Black',
            size: 'Standard',
          },
        ],
        checkpoints: [
          {
            title: 'Package Delivered',
            description: 'Delivered and received successfully by recipient.',
            date: 'Nov 17, 2026',
            time: '11:15 AM',
            isCompleted: true,
          },
          {
            title: 'Out for Delivery',
            description: 'Courier rider assigned for doorstep delivery.',
            date: 'Nov 17, 2026',
            time: '08:45 AM',
            isCompleted: true,
          },
          {
            title: 'Package Dispatched by AudioPro',
            description: 'Picked up from AudioPro Austin Center.',
            date: 'Nov 15, 2026',
            time: '02:30 PM',
            isCompleted: true,
          },
        ],
      },
    ],
  },
  {
    id: 'ORD-762391',
    createdAt: 'Oct 28, 2026',
    customerName: 'Alex Thorne',
    customerEmail: 'alex.thorne@example.com',
    customerPhone: '+1 (555) 012-3456',
    shippingAddress: {
      fullName: 'Alex Thorne',
      phone: '+1 (555) 012-3456',
      street: '1234 Tech Blvd, Apt 4B',
      city: 'Dhaka - North',
      region: 'Dhaka',
      zipCode: '1216',
    },
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'Pending Cash on Delivery',
    subtotal: 275.0,
    totalDiscount: 15.0,
    shippingTotal: 15.0,
    grandTotal: 275.0,
    packages: [
      {
        packageId: 'PKG-762391-1',
        packageNumber: 1,
        totalPackages: 1,
        vendorId: 'v3',
        vendorName: 'SmartLife Tech',
        vendorSlug: 'smartlife-tech',
        vendorLogo: '/images/brand/br3.png',
        status: 'Shipped',
        stepIndex: 2,
        carrierName: 'Steadfast Express',
        trackingNumber: 'SF-771902-BD',
        estimatedDeliveryDate: 'Nov 20, 2026',
        subtotal: 275.0,
        shippingFee: 15.0,
        items: [
          {
            id: 'item-3',
            productId: MOCK_PRODUCTS[2]?.id || '3',
            title: MOCK_PRODUCTS[2]?.title || 'Ultra-HD Smart Fitness Watch with GPS',
            slug: MOCK_PRODUCTS[2]?.slug || 'smart-fitness-watch-gps',
            image: MOCK_PRODUCTS[2]?.images[0] || '/images/product/3.jpg',
            quantity: 1,
            price: 275.0,
            color: 'Silver',
            size: '44mm Sport Edition',
          },
        ],
        checkpoints: [
          {
            title: 'Shipped & In Transit',
            description: 'Parcel is on its way between central logistics hub and regional station.',
            date: 'Oct 29, 2026',
            time: '10:00 AM',
            isCompleted: true,
          },
          {
            title: 'Packed by SmartLife Tech',
            description: 'Warehouse packaged item and handed to courier.',
            date: 'Oct 28, 2026',
            time: '04:00 PM',
            isCompleted: true,
          },
          {
            title: 'Order Placed (Cash on Delivery)',
            description: 'Order confirmed with cash payment due upon delivery.',
            date: 'Oct 28, 2026',
            time: '01:20 PM',
            isCompleted: true,
          },
        ],
      },
    ],
  },
];

interface OrderStoreState {
  orders: MarketplaceOrder[];
  activeTrackingOrderId: string | null;

  // Actions
  getOrderById: (orderId: string) => MarketplaceOrder | undefined;
  createOrder: (order: MarketplaceOrder) => void;
  openOrderTracking: (orderId: string) => void;
  closeOrderTracking: () => void;
}

export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set, get) => ({
      orders: INITIAL_ORDERS,
      activeTrackingOrderId: null,

      getOrderById: (orderId: string) => {
        return get().orders.find((o) => o.id === orderId);
      },

      createOrder: (newOrder: MarketplaceOrder) => {
        set((state) => ({
          orders: [newOrder, ...state.orders],
        }));
      },

      openOrderTracking: (orderId: string) => {
        set({ activeTrackingOrderId: orderId });
      },

      closeOrderTracking: () => {
        set({ activeTrackingOrderId: null });
      },
    }),
    {
      name: 'zshop_marketplace_orders_storage',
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
