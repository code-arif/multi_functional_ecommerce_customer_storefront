'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Voucher } from '@/types/voucher';
import { MOCK_VENDORS } from '@/data/mock-data';

export const INITIAL_VOUCHERS: Voucher[] = [
  // 1. Platform-wide Vouchers
  {
    id: 'vouch-plat-1',
    code: 'ZSHOPWELCOME',
    title: '$15 OFF Mega Welcome',
    description: 'Special platform voucher on orders across any verified store',
    discountType: 'fixed',
    discountValue: 15,
    minSpend: 100,
    scope: 'platform',
    validUntil: 'Dec 31, 2026',
    isCollected: true, // Seeded as collected for instant test
  },
  {
    id: 'vouch-plat-2',
    code: 'MEGADEAL10',
    title: '10% OFF Marketplace Deal',
    description: 'Get 10% off up to $30 on storewide electronics purchases',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 150,
    maxDiscount: 30,
    scope: 'platform',
    validUntil: 'Nov 30, 2026',
    isCollected: false,
  },
  {
    id: 'vouch-plat-3',
    code: 'FREESHIP50',
    title: '$15 Shipping Subsidy',
    description: 'Free shipping credit on marketplace orders above $120',
    discountType: 'fixed',
    discountValue: 15,
    minSpend: 120,
    scope: 'platform',
    validUntil: 'Dec 15, 2026',
    isCollected: false,
  },

  // 2. TechGalaxy Direct (v1) Vouchers
  {
    id: 'vouch-tg-1',
    code: 'GALAXY20',
    title: '$20 OFF TechGalaxy Store',
    description: 'Exclusive store coupon for drones, cameras & smart gadgets',
    discountType: 'fixed',
    discountValue: 20,
    minSpend: 150,
    scope: 'vendor',
    vendorId: 'v1',
    vendorName: 'TechGalaxy Direct',
    vendorSlug: 'techgalaxy-direct',
    validUntil: 'Dec 25, 2026',
    isCollected: true,
  },
  {
    id: 'vouch-tg-2',
    code: 'TECH5',
    title: '$5 OFF Quick Voucher',
    description: 'Instant discount on any TechGalaxy item over $45',
    discountType: 'fixed',
    discountValue: 5,
    minSpend: 45,
    scope: 'vendor',
    vendorId: 'v1',
    vendorName: 'TechGalaxy Direct',
    vendorSlug: 'techgalaxy-direct',
    validUntil: 'Dec 31, 2026',
    isCollected: false,
  },

  // 3. AudioPro Hub (v2) Vouchers
  {
    id: 'vouch-ap-1',
    code: 'PROAUDIO15',
    title: '15% OFF Studio Gear',
    description: 'Valid for wireless headphones, studio monitors & microphones',
    discountType: 'percentage',
    discountValue: 15,
    minSpend: 100,
    maxDiscount: 25,
    scope: 'vendor',
    vendorId: 'v2',
    vendorName: 'AudioPro Hub',
    vendorSlug: 'audiopro-hub',
    validUntil: 'Dec 20, 2026',
    isCollected: false,
  },
  {
    id: 'vouch-ap-2',
    code: 'BASSBOOST',
    title: '$12 OFF Sound Hub',
    description: 'Flat reduction on all AudioPro Hub orders over $80',
    discountType: 'fixed',
    discountValue: 12,
    minSpend: 80,
    scope: 'vendor',
    vendorId: 'v2',
    vendorName: 'AudioPro Hub',
    vendorSlug: 'audiopro-hub',
    validUntil: 'Dec 31, 2026',
    isCollected: false,
  },

  // 4. SmartLife Tech (v3) Vouchers
  {
    id: 'vouch-sl-1',
    code: 'SMARTLIFE10',
    title: '$10 OFF Smart Tech',
    description: 'Valid on smartwatches, IoT accessories & smart lighting',
    discountType: 'fixed',
    discountValue: 10,
    minSpend: 75,
    scope: 'vendor',
    vendorId: 'v3',
    vendorName: 'SmartLife Tech',
    vendorSlug: 'smartlife-tech',
    validUntil: 'Dec 31, 2026',
    isCollected: false,
  },

  // 5. Zenith Camera Works (v4) Vouchers
  {
    id: 'vouch-zc-1',
    code: 'ZENITH25',
    title: '$25 OFF Optics & Gear',
    description: 'Applies to 4K gimbal cameras, tripods & optic gear',
    discountType: 'fixed',
    discountValue: 25,
    minSpend: 200,
    scope: 'vendor',
    vendorId: 'v4',
    vendorName: 'Zenith Camera Works',
    vendorSlug: 'zenith-camera',
    validUntil: 'Dec 31, 2026',
    isCollected: false,
  },
];

interface VoucherStoreState {
  vouchers: Voucher[];
  collectedIds: string[];
  usedIds: string[];
  appliedVendorVouchers: Record<string, string>; // vendorId -> voucherId
  appliedPlatformVoucherId: string | null;

  // Actions
  collectVoucher: (id: string) => boolean;
  isCollected: (id: string) => boolean;
  isUsed: (id: string) => boolean;
  getVouchersForVendor: (vendorId: string) => Voucher[];
  getPlatformVouchers: () => Voucher[];
  getCollectedVouchers: () => Voucher[];

  applyVendorVoucher: (vendorId: string, voucherId: string | null) => void;
  applyPlatformVoucher: (voucherId: string | null) => void;

  calculateVendorDiscount: (vendorId: string, subtotal: number) => number;
  calculatePlatformDiscount: (totalSubtotal: number) => number;
  getAppliedVoucherForVendor: (vendorId: string) => Voucher | null;
  getAppliedPlatformVoucher: () => Voucher | null;
  markVouchersAsUsed: (voucherIds: string[]) => void;
}

export const useVoucherStore = create<VoucherStoreState>()(
  persist(
    (set, get) => ({
      vouchers: INITIAL_VOUCHERS,
      collectedIds: ['vouch-plat-1', 'vouch-tg-1'],
      usedIds: [],
      appliedVendorVouchers: {},
      appliedPlatformVoucherId: null,

      collectVoucher: (id: string) => {
        const { collectedIds, vouchers } = get();
        if (collectedIds.includes(id)) return false;

        set({
          collectedIds: [...collectedIds, id],
        });
        return true;
      },

      isCollected: (id: string) => {
        return get().collectedIds.includes(id);
      },

      isUsed: (id: string) => {
        return get().usedIds.includes(id);
      },

      getVouchersForVendor: (vendorId: string) => {
        return get().vouchers.filter(
          (v) => v.scope === 'vendor' && v.vendorId === vendorId
        );
      },

      getPlatformVouchers: () => {
        return get().vouchers.filter((v) => v.scope === 'platform');
      },

      getCollectedVouchers: () => {
        const { vouchers, collectedIds, usedIds } = get();
        return vouchers
          .filter((v) => collectedIds.includes(v.id))
          .map((v) => ({
            ...v,
            isCollected: true,
            isUsed: usedIds.includes(v.id),
          }));
      },

      applyVendorVoucher: (vendorId: string, voucherId: string | null) => {
        set((state) => {
          const updated = { ...state.appliedVendorVouchers };
          if (voucherId) {
            updated[vendorId] = voucherId;
          } else {
            delete updated[vendorId];
          }
          return { appliedVendorVouchers: updated };
        });
      },

      applyPlatformVoucher: (voucherId: string | null) => {
        set({ appliedPlatformVoucherId: voucherId });
      },

      getAppliedVoucherForVendor: (vendorId: string) => {
        const voucherId = get().appliedVendorVouchers[vendorId];
        if (!voucherId) return null;
        return get().vouchers.find((v) => v.id === voucherId) || null;
      },

      getAppliedPlatformVoucher: () => {
        const id = get().appliedPlatformVoucherId;
        if (!id) return null;
        return get().vouchers.find((v) => v.id === id) || null;
      },

      calculateVendorDiscount: (vendorId: string, subtotal: number) => {
        const voucher = get().getAppliedVoucherForVendor(vendorId);
        if (!voucher || subtotal < voucher.minSpend) return 0;

        if (voucher.discountType === 'fixed') {
          return Math.min(voucher.discountValue, subtotal);
        } else {
          const discount = (subtotal * voucher.discountValue) / 100;
          return voucher.maxDiscount ? Math.min(discount, voucher.maxDiscount) : discount;
        }
      },

      calculatePlatformDiscount: (totalSubtotal: number) => {
        const voucher = get().getAppliedPlatformVoucher();
        if (!voucher || totalSubtotal < voucher.minSpend) return 0;

        if (voucher.discountType === 'fixed') {
          return Math.min(voucher.discountValue, totalSubtotal);
        } else {
          const discount = (totalSubtotal * voucher.discountValue) / 100;
          return voucher.maxDiscount ? Math.min(discount, voucher.maxDiscount) : discount;
        }
      },

      markVouchersAsUsed: (voucherIds: string[]) => {
        set((state) => ({
          usedIds: [...Array.from(new Set([...state.usedIds, ...voucherIds]))],
          appliedVendorVouchers: {},
          appliedPlatformVoucherId: null,
        }));
      },
    }),
    {
      name: 'zshop_marketplace_vouchers_storage',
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

// Backward-compatible alias
export const useVouchersStore = useVoucherStore;

