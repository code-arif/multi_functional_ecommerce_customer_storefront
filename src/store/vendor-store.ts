'use client';

import { create } from 'zustand';
import { Vendor, VendorScorecard } from '@/types/vendor';
import { useAuthStore } from './auth-store';
import { useAuthModalStore } from './auth-modal-store';
import {
  vendorApi,
  mapPublicVendorToVendor,
} from '@/lib/api/modules/vendor.api';
import { notifyAlert } from '@/lib/sweetalert';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface VendorStoreState {
  followedVendorIds: string[];
  followedVendors: Vendor[];
  followerCounts: Record<string, number>;
  hasSyncedRemote: boolean;
  isSyncing: boolean;
  isLoadingList: boolean;

  syncFollowingIds: (token: string, force?: boolean) => Promise<void>;
  fetchFollowedVendors: (token: string) => Promise<void>;
  resetRemote: () => void;
  isFollowing: (vendorId: string) => boolean;
  toggleFollow: (vendor: Vendor) => boolean;
  getFollowerCount: (vendor: Vendor) => number;
  getFollowedVendors: () => Vendor[];
  getScorecard: (vendor: Vendor) => VendorScorecard;
}

const DEFAULT_SCORECARD: VendorScorecard = {
  positiveRatingPercentage: 96,
  shipOnTimePercentage: 98,
  chatResponseRate: 95,
  chatResponseTime: 'Within 15 mins',
  followersCount: 0,
  isMallStore: false,
  yearsOnPlatform: 2,
  topRatedBadge: 'Verified Marketplace Seller',
};

export const useVendorStore = create<VendorStoreState>()((set, get) => ({
  followedVendorIds: [],
  followedVendors: [],
  followerCounts: {},
  hasSyncedRemote: false,
  isSyncing: false,
  isLoadingList: false,

  syncFollowingIds: async (token: string, force = false) => {
    if (!token) return;
    if (get().isSyncing && !force) return;
    if (!force && get().hasSyncedRemote) return;

    set({ isSyncing: true });
    try {
      const res = await vendorApi.getFollowingVendorIds(token);
      const uuids = Array.isArray(res?.data?.uuids) ? res.data.uuids : [];
      set({
        followedVendorIds: uuids,
        hasSyncedRemote: true,
      });
    } catch {
      // Preserve existing client state on transient failure
    } finally {
      set({ isSyncing: false });
    }
  },

  fetchFollowedVendors: async (token: string) => {
    if (!token) return;
    set({ isLoadingList: true });
    try {
      const res = await vendorApi.getFollowingVendors(token, { per_page: 48 });
      const mapped = (Array.isArray(res?.data) ? res.data : []).map(
        mapPublicVendorToVendor
      );
      const counts: Record<string, number> = { ...get().followerCounts };
      mapped.forEach((v) => {
        counts[v.id] = v.scorecard?.followersCount ?? 0;
      });

      set({
        followedVendors: mapped,
        followedVendorIds: mapped.map((v) => v.id),
        followerCounts: counts,
        hasSyncedRemote: true,
      });
    } catch {
      // Keep UI safe
    } finally {
      set({ isLoadingList: false });
    }
  },

  resetRemote: () => {
    set({
      followedVendorIds: [],
      followedVendors: [],
      hasSyncedRemote: false,
      isSyncing: false,
      isLoadingList: false,
    });
  },

  isFollowing: (vendorId: string) => {
    return get().followedVendorIds.includes(vendorId);
  },

  toggleFollow: (vendor: Vendor) => {
    if (!UUID_REGEX.test(vendor.id)) {
      return false;
    }

    const { isAuthenticated, token } = useAuthStore.getState();

    // Require sign-in via Daraz-style Quick Login modal & auto-follow after sign-in
    if (!isAuthenticated || !token) {
      useAuthModalStore.getState().openQuickLogin({
        title: `Follow ${vendor.name}`,
        message: 'Sign in quickly to follow this store and receive exclusive seller updates.',
        onSuccess: async () => {
          const freshToken = useAuthStore.getState().token;
          if (!freshToken) return;
          await get().syncFollowingIds(freshToken, true);
          if (!get().followedVendorIds.includes(vendor.id)) {
            const res = await vendorApi.toggleFollowVendor(freshToken, vendor.id);
            set((state) => ({
              followedVendorIds: Array.from(new Set([vendor.id, ...state.followedVendorIds])),
              followerCounts: {
                ...state.followerCounts,
                [vendor.id]: res.data.followers_count,
              },
            }));
            notifyAlert({
              title: `Following ${vendor.name}`,
              text: res.message || `You are now following ${vendor.name}.`,
              icon: 'success',
              timer: 2400,
            });
          }
        },
      });
      return false;
    }

    const prevIds = get().followedVendorIds;
    const prevVendors = get().followedVendors;
    const prevCounts = get().followerCounts;
    const wasFollowing = prevIds.includes(vendor.id);
    const currentCount = get().getFollowerCount(vendor);

    // Optimistic update
    const nextFollowing = !wasFollowing;
    const optimisticCount = Math.max(0, currentCount + (nextFollowing ? 1 : -1));

    set({
      followedVendorIds: nextFollowing
        ? Array.from(new Set([vendor.id, ...prevIds]))
        : prevIds.filter((id) => id !== vendor.id),
      followedVendors: nextFollowing
        ? prevVendors.some((v) => v.id === vendor.id)
          ? prevVendors
          : [vendor, ...prevVendors]
        : prevVendors.filter((v) => v.id !== vendor.id),
      followerCounts: {
        ...prevCounts,
        [vendor.id]: optimisticCount,
      },
    });

    vendorApi
      .toggleFollowVendor(token, vendor.id)
      .then((res) => {
        const confirmedFollowing = Boolean(res?.data?.following);
        const serverCount = Number(res?.data?.followers_count ?? optimisticCount);

        set((state) => ({
          followedVendorIds: confirmedFollowing
            ? Array.from(new Set([vendor.id, ...state.followedVendorIds]))
            : state.followedVendorIds.filter((id) => id !== vendor.id),
          followerCounts: {
            ...state.followerCounts,
            [vendor.id]: serverCount,
          },
        }));

        notifyAlert({
          title: confirmedFollowing
            ? `Following ${vendor.name}`
            : `Unfollowed ${vendor.name}`,
          text:
            res.message ||
            (confirmedFollowing
              ? `You will now receive store updates from ${vendor.name}.`
              : `You have unfollowed ${vendor.name}.`),
          icon: confirmedFollowing ? 'success' : 'info',
          timer: 2200,
        });
      })
      .catch((err: unknown) => {
        // Revert optimistic update on failure
        set({
          followedVendorIds: prevIds,
          followedVendors: prevVendors,
          followerCounts: prevCounts,
        });
        notifyAlert({
          title: 'Action Failed',
          text: err instanceof Error ? err.message : 'Unable to update follow status.',
          icon: 'error',
          timer: 2500,
        });
      });

    return nextFollowing;
  },

  getFollowerCount: (vendor: Vendor) => {
    const stored = get().followerCounts[vendor.id];
    if (typeof stored === 'number') return stored;
    return Number(vendor.scorecard?.followersCount ?? 0);
  },

  getFollowedVendors: () => get().followedVendors,

  getScorecard: (vendor: Vendor) => {
    const followersCount = get().getFollowerCount(vendor);
    if (vendor.scorecard) {
      return {
        ...vendor.scorecard,
        followersCount,
      };
    }

    return {
      ...DEFAULT_SCORECARD,
      followersCount,
    };
  },
}));
