'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ReturnRequest } from '@/types/return';

const INITIAL_RETURNS: ReturnRequest[] = [
  {
    id: 'RET-310492',
    orderId: 'ORD-894102',
    packageId: 'PKG-894102-1',
    vendorId: 'v1',
    vendorName: 'TechGalaxy Direct',
    vendorSlug: 'techgalaxy-direct',
    createdAt: 'Nov 17, 2026',
    status: 'Return Approved',
    stepIndex: 1,
    reason: 'Missing accessories (Replacement battery cable missing from bundle)',
    resolution: 'refund_wallet',
    comments:
      'The multi-port charging cable specified in the bundle was missing from the inner accessory box. Requesting partial wallet credit.',
    photos: ['/images/product/1.jpg'],
    refundAmount: 35.0,
    returnTrackingCode: 'RET-SF-991204-BD',
    returnCarrier: 'Steadfast Return Dropoff Hub',
    items: [
      {
        id: 'ret-item-1',
        title: 'Professional 4K Quadcopter Drone Bundle',
        image: '/images/product/1.jpg',
        price: 260.0,
        quantity: 1,
        color: 'Space Gray',
      },
    ],
  },
];

interface ReturnsStoreState {
  returns: ReturnRequest[];

  // Actions
  createReturnRequest: (data: Omit<ReturnRequest, 'id' | 'createdAt' | 'status' | 'stepIndex'>) => ReturnRequest;
  cancelReturnRequest: (id: string) => void;
  getReturnById: (id: string) => ReturnRequest | undefined;
}

export const useReturnsStore = create<ReturnsStoreState>()(
  persist(
    (set, get) => ({
      returns: INITIAL_RETURNS,

      createReturnRequest: (data) => {
        const id = `RET-${Math.floor(100000 + Math.random() * 900000)}`;
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        const newReturn: ReturnRequest = {
          ...data,
          id,
          createdAt: dateStr,
          status: 'Under Review',
          stepIndex: 0,
          returnTrackingCode: `RET-EXP-${Math.floor(100000 + Math.random() * 900000)}`,
          returnCarrier: 'Steadfast Return Express',
        };

        set((state) => ({
          returns: [newReturn, ...state.returns],
        }));

        return newReturn;
      },

      cancelReturnRequest: (id: string) => {
        set((state) => ({
          returns: state.returns.map((r) =>
            r.id === id ? { ...r, status: 'Cancelled' as const } : r
          ),
        }));
      },

      getReturnById: (id: string) => {
        return get().returns.find((r) => r.id === id);
      },
    }),
    {
      name: 'zshop_marketplace_returns_storage',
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
