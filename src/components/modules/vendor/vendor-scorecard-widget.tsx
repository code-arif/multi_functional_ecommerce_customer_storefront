'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Vendor } from '@/types/vendor';
import { useVendorStore } from '@/store/vendor-store';
import { useChatStore } from '@/store/chat-store';
import {
  ShieldCheck,
  Store,
  MessageSquare,
  UserCheck,
  UserPlus,
  Truck,
  ThumbsUp,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getVendorStoreHref } from '@/lib/api/modules/vendor.api';

interface VendorScorecardWidgetProps {
  vendor: Vendor;
  className?: string;
}

export const VendorScorecardWidget: React.FC<VendorScorecardWidgetProps> = ({
  vendor,
  className,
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
  const storeHref = getVendorStoreHref(vendor);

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
    <div
      className={cn(
        'p-4 bg-surface border border-surface-border shadow-2xs space-y-3.5',
        className
      )}
    >
      {/* 1. Header: Store identity & Follow Action */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href={storeHref}
            className="relative w-11 h-11 rounded-full border border-surface-border bg-surface p-1 shrink-0 overflow-hidden hover:border-primary transition-colors block"
            aria-label={`Visit ${vendor.name} store`}
          >
            <Image
              src={vendor.logo || '/images/brand/br1.png'}
              alt={vendor.name}
              fill
              unoptimized={(vendor.logo || '').startsWith('http')}
              sizes="44px"
              className="object-contain"
            />
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link
                href={storeHref}
                className="text-xs font-bold text-dark hover:text-primary hover:underline underline-offset-2 transition-colors truncate block"
              >
                {vendor.name}
              </Link>

              {vendor.verified && (
                <span title="Verified Marketplace Seller" className="shrink-0">
                  <ShieldCheck size={14} className="text-emerald-600" />
                </span>
              )}

              {scorecard.isMallStore && (
                <span className="text-[9px] uppercase font-black bg-primary text-white px-1.5 py-0.2 rounded-2xs shrink-0 tracking-wider">
                  MALL
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-dark-light mt-0.5">
              <span>{formatFollowers(scorecard.followersCount)} Followers</span>
              {scorecard.yearsOnPlatform && (
                <>
                  <span>•</span>
                  <span>{scorecard.yearsOnPlatform} Yrs on Platform</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Follow / Following Toggle Button */}
        <button
          type="button"
          onClick={handleToggleFollow}
          className={cn(
            'text-[10px] font-bold px-3 py-1.5 rounded-2xs border transition-colors flex items-center gap-1 shrink-0 shadow-2xs',
            mounted && isFollowing
              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
              : 'bg-primary text-white border-primary hover:bg-primary-hover'
          )}
          title={mounted && isFollowing ? 'Unfollow this store' : 'Follow for store updates & discounts'}
        >
          {mounted && isFollowing ? (
            <>
              <UserCheck size={12} />
              <span>Following</span>
            </>
          ) : (
            <>
              <UserPlus size={12} />
              <span>+ Follow</span>
            </>
          )}
        </button>
      </div>

      {/* 2. Three-Pillar Scorecard Grid (Daraz Standard) */}
      <div className="grid grid-cols-3 gap-2 p-2.5 bg-surface-gray border border-surface-border text-center">
        {/* Positive Rating */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-dark-light block flex items-center justify-center gap-0.5">
            <ThumbsUp size={10} className="text-emerald-600" />
            <span>Positive Seller</span>
          </span>
          <span className="text-xs font-extrabold text-emerald-700 block">
            {scorecard.positiveRatingPercentage}%
          </span>
        </div>

        {/* Ship on Time */}
        <div className="space-y-0.5 border-x border-surface-border px-1">
          <span className="text-[10px] text-dark-light block flex items-center justify-center gap-0.5">
            <Truck size={10} className="text-blue-600" />
            <span>Ship on Time</span>
          </span>
          <span className="text-xs font-extrabold text-blue-700 block">
            {scorecard.shipOnTimePercentage}%
          </span>
        </div>

        {/* Chat Response */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-dark-light block flex items-center justify-center gap-0.5">
            <MessageSquare size={10} className="text-amber-600" />
            <span>Chat Response</span>
          </span>
          <span className="text-xs font-extrabold text-amber-700 block">
            {scorecard.chatResponseRate}%
          </span>
        </div>
      </div>

      {/* 3. Action Buttons: Chat & Visit Store */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          type="button"
          onClick={handleStartChat}
          className="sqr-btn !py-1.5 !px-3 text-[11px] flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <MessageSquare size={13} />
          <span>Chat with Seller</span>
        </button>

        <Link
          href={storeHref}
          className="sqr-btn-outline !py-1.5 !px-3 text-[11px] flex items-center justify-center gap-1.5"
        >
          <Store size={13} />
          <span>Visit Store</span>
        </Link>
      </div>
    </div>
  );
};
