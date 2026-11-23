'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Vendor, VendorScorecard } from '@/types/vendor';
import { MOCK_VENDORS } from '@/data/mock-data';
import { notifyAlert } from '@/lib/sweetalert';

interface VendorStoreState {
  followedVendorIds: string[];
  followerOffsets: Record<string, number>;
  isFollowing: (vendorId: string) => boolean;
  toggleFollow: (vendor: Vendor) => boolean;
  getFollowerCount: (vendor: Vendor) => number;
  getFollowedVendors: () => Vendor[];
  getScorecard: (vendor: Vendor) => VendorScorecard;
}

const DEFAULT_SCORECARD: VendorScorecard = {
  positiveRatingPercentage: 95,
  shipOnTimePercentage: 97,
  chatResponseRate: 94,
  chatResponseTime: 'Within 30 mins',
  followersCount: 8500,
  isMallStore: false,
  yearsOnPlatform: 2,
  topRatedBadge: 'Verified Marketplace Seller',
};

export const useVendorStore = create<VendorStoreState>()(
  persist(
    (set, get) => ({
      followedVendorIds: ['v1'], // Follow TechGalaxy Direct by default for demo
      followerOffsets: {},

      isFollowing: (vendorId: string) => {
        return get().followedVendorIds.includes(vendorId);
      },

      toggleFollow: (vendor: Vendor) => {
        const currentList = get().followedVendorIds;
        const isCurrentlyFollowing = currentList.includes(vendor.id);
        const offsets = { ...get().followerOffsets };

        if (isCurrentlyFollowing) {
          // Unfollow
          const updatedList = currentList.filter((id) => id !== vendor.id);
          offsets[vendor.id] = (offsets[vendor.id] || 0) - 1;

          set({
            followedVendorIds: updatedList,
            followerOffsets: offsets,
          });

          notifyAlert({
            title: `Unfollowed ${vendor.name}`,
            text: `You will no longer receive store updates and follower discounts from ${vendor.name}.`,
            icon: 'info',
            timer: 2000,
          });

          return false;
        } else {
          // Follow
          const updatedList = [...currentList, vendor.id];
          offsets[vendor.id] = (offsets[vendor.id] || 0) + 1;

          set({
            followedVendorIds: updatedList,
            followerOffsets: offsets,
          });

          notifyAlert({
            title: `Following ${vendor.name}!`,
            text: `You are now following ${vendor.name}! You'll receive instant alerts for new arrivals and exclusive store vouchers.`,
            icon: 'success',
            timer: 3000,
          });

          return true;
        }
      },

      getFollowerCount: (vendor: Vendor) => {
        const base = vendor.scorecard?.followersCount || DEFAULT_SCORECARD.followersCount;
        const offset = get().followerOffsets[vendor.id] || 0;
        return Math.max(0, base + offset);
      },

      getFollowedVendors: () => {
        const followedIds = get().followedVendorIds;
        return MOCK_VENDORS.filter((v) => followedIds.includes(v.id));
      },

      getScorecard: (vendor: Vendor) => {
        if (vendor.scorecard) {
          return {
            ...vendor.scorecard,
            followersCount: get().getFollowerCount(vendor),
          };
        }

        const found = MOCK_VENDORS.find((v) => v.id === vendor.id);
        if (found?.scorecard) {
          return {
            ...found.scorecard,
            followersCount: get().getFollowerCount(vendor),
          };
        }

        return {
          ...DEFAULT_SCORECARD,
          followersCount: get().getFollowerCount(vendor),
        };
      },
    }),
    {
      name: 'zshop-vendor-follow-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
