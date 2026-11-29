'use client';

import * as React from 'react';
import { Vendor } from '@/types/vendor';
import { useVendorStore } from '@/store/vendor-store';
import { useChatStore } from '@/store/chat-store';
import {
  ShieldCheck,
  ThumbsUp,
  Truck,
  MessageSquare,
  Users,
  UserCheck,
  UserPlus,
  Clock,
  Sparkles,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface VendorScorecardBannerProps {
  vendor: Vendor;
  productCount: number;
}

export const VendorScorecardBanner: React.FC<VendorScorecardBannerProps> = ({
  vendor,
  productCount,
}) => {
  const [mounted, setMounted] = React.useState(false);

  const isFollowing = useVendorStore((state) => state.isFollowing(vendor.id));
  const toggleFollow = useVendorStore((state) => state.toggleFollow);
  const getScorecard = useVendorStore((state) => state.getScorecard);
  const openChatWidget = useChatStore((state) => state.openWidget);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const scorecard = getScorecard(vendor);

  const handleToggleFollow = () => {
    toggleFollow(vendor);
  };

  const handleStartChat = () => {
    openChatWidget(vendor.id, undefined, {
      name: vendor.name,
      slug: vendor.slug,
      logo: vendor.logo,
      rating: vendor.rating,
      reviewCount: vendor.reviewCount,
    });
  };

  const formatFollowers = (count: number) => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1) + 'k';
    }
    return count.toString();
  };

  return (
    <div className="border-t border-surface-border bg-surface-gray">
      {/* 1. Scorecard Performance Metrics Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-surface-border border-b border-surface-border text-center">
        {/* Metric 1: Positive Seller Rating */}
        <div className="p-4 space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-xs text-dark-light">
            <ThumbsUp size={13} className="text-emerald-600" />
            <span className="font-bold uppercase tracking-wider text-[10px]">
              Positive Seller Rating
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-black text-emerald-700 block tracking-tight">
            {scorecard.positiveRatingPercentage}%
          </span>
          <span className="text-[10px] text-dark-light block">
            Based on {vendor.reviewCount} customer reviews
          </span>
        </div>

        {/* Metric 2: Ship on Time Rate */}
        <div className="p-4 space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-xs text-dark-light">
            <Truck size={13} className="text-blue-600" />
            <span className="font-bold uppercase tracking-wider text-[10px]">
              Ship on Time
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-black text-blue-700 block tracking-tight">
            {scorecard.shipOnTimePercentage}%
          </span>
          <span className="text-[10px] text-dark-light block">
            Dispatches orders within 24 hours
          </span>
        </div>

        {/* Metric 3: Chat Response Rate */}
        <div className="p-4 space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-xs text-dark-light">
            <MessageSquare size={13} className="text-amber-600" />
            <span className="font-bold uppercase tracking-wider text-[10px]">
              Chat Response Rate
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-black text-amber-700 block tracking-tight">
            {scorecard.chatResponseRate}%
          </span>
          <span className="text-[10px] text-dark-light block flex items-center justify-center gap-1">
            <Clock size={10} />
            <span>{scorecard.chatResponseTime}</span>
          </span>
        </div>

        {/* Metric 4: Followers & Follow CTA */}
        <div className="p-4 space-y-2 flex flex-col items-center justify-center">
          <div className="flex items-center justify-center gap-1.5 text-xs text-dark-light">
            <Users size={13} className="text-primary" />
            <span className="font-bold uppercase tracking-wider text-[10px]">
              Store Community
            </span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black text-dark tracking-tight">
              {formatFollowers(scorecard.followersCount)}
            </span>
            <span className="text-xs text-dark-light font-medium">Followers</span>
          </div>

          <button
            type="button"
            onClick={handleToggleFollow}
            className={cn(
              'px-4 py-1.5 text-xs font-bold rounded-2xs border transition-colors flex items-center gap-1.5 shadow-2xs',
              mounted && isFollowing
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                : 'bg-primary text-white border-primary hover:bg-primary-hover'
            )}
            title={mounted && isFollowing ? 'Unfollow this store' : 'Follow for store updates & discounts'}
          >
            {mounted && isFollowing ? (
              <>
                <UserCheck size={13} />
                <span>Following</span>
              </>
            ) : (
              <>
                <UserPlus size={13} />
                <span>+ Follow Store</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Store Credibility Ribbon */}
      <div className="px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs bg-surface text-dark-muted">
        <div className="flex items-center gap-4 flex-wrap">
          {scorecard.isMallStore && (
            <span className="inline-flex items-center gap-1 font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-2xs text-[11px]">
              <Award size={13} />
              <span>Official Flagship Store</span>
            </span>
          )}

          {scorecard.topRatedBadge && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-dark">
              <Sparkles size={12} className="text-accent" />
              <span>{scorecard.topRatedBadge}</span>
            </span>
          )}

          {scorecard.yearsOnPlatform && (
            <span className="inline-flex items-center gap-1 text-[11px] text-dark-light">
              <CheckCircle2 size={12} className="text-emerald-600" />
              <span>{scorecard.yearsOnPlatform} Years of Trusted Partnership</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-dark-light text-[11px]">
            {productCount} Products available in this store
          </span>

          <button
            type="button"
            onClick={handleStartChat}
            className="text-primary hover:underline font-bold text-xs flex items-center gap-1"
          >
            <MessageSquare size={13} />
            <span>Live Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};
