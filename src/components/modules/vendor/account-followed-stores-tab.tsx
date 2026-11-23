'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useVendorStore } from '@/store/vendor-store';
import { useChatStore } from '@/store/chat-store';
import {
  Store,
  ShieldCheck,
  ThumbsUp,
  Truck,
  MessageSquare,
  ExternalLink,
  UserX,
  Sparkles,
  Award,
  ChevronRight,
  Inbox,
} from 'lucide-react';
import { RatingStars } from '@/components/ui';
import { confirmAlert } from '@/lib/sweetalert';

export const AccountFollowedStoresTab: React.FC = () => {
  const [mounted, setMounted] = React.useState(false);

  const getFollowedVendors = useVendorStore((state) => state.getFollowedVendors);
  const toggleFollow = useVendorStore((state) => state.toggleFollow);
  const getScorecard = useVendorStore((state) => state.getScorecard);
  const openChatWidget = useChatStore((state) => state.openWidget);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const followedVendors = mounted ? getFollowedVendors() : [];

  const handleUnfollow = async (vendor: any) => {
    const confirmed = await confirmAlert({
      title: `Unfollow ${vendor.name}?`,
      text: 'You will stop receiving follower updates and exclusive store vouchers.',
      confirmButtonText: 'Yes, Unfollow',
      icon: 'warning',
    });

    if (confirmed) {
      toggleFollow(vendor);
    }
  };

  const handleChat = (vendorId: string) => {
    openChatWidget(vendorId);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-surface-border gap-2">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-dark flex items-center gap-2">
            <Store size={18} className="text-primary" />
            <span>Followed Stores ({followedVendors.length})</span>
          </h2>
          <p className="text-xs text-dark-light">
            Stay updated with new arrivals, flash deals, and exclusive follower vouchers from your favorite stores.
          </p>
        </div>

        <Link
          href="/vendors"
          className="sqr-btn-outline !py-1.5 !px-3 text-xs inline-flex items-center gap-1 font-semibold self-start sm:self-auto"
        >
          <span>Explore All Vendors</span>
          <ChevronRight size={13} />
        </Link>
      </div>

      {/* Stores Grid */}
      {followedVendors.length === 0 ? (
        <div className="p-12 text-center bg-surface-gray border border-surface-border space-y-3">
          <div className="w-14 h-14 rounded-full bg-surface border border-surface-border flex items-center justify-center mx-auto text-dark-light shadow-2xs">
            <Store size={24} />
          </div>
          <h4 className="font-bold text-sm uppercase text-dark">
            You haven&apos;t followed any stores yet
          </h4>
          <p className="text-xs text-dark-light max-w-sm mx-auto">
            Follow authorized sellers to unlock exclusive discounts, early sale access, and direct chat updates.
          </p>
          <div className="pt-2">
            <Link href="/vendors" className="sqr-btn !py-2 !px-5 text-xs inline-flex items-center gap-1.5">
              <span>Browse Marketplace Sellers</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {followedVendors.map((vendor) => {
            const scorecard = getScorecard(vendor);

            return (
              <div
                key={vendor.id}
                className="bg-surface border border-surface-border shadow-xs overflow-hidden flex flex-col justify-between hover:border-primary/60 transition-all group"
              >
                <div>
                  {/* Banner */}
                  <div className="relative h-24 bg-surface-gray border-b border-surface-border">
                    <Image
                      src={vendor.banner || '/images/banner/home3_static8.jpg'}
                      alt={`${vendor.name} banner`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/25" />

                    {scorecard.isMallStore && (
                      <div className="absolute top-2 right-2 bg-primary text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-2xs tracking-wider shadow-sm flex items-center gap-1">
                        <Award size={10} />
                        <span>MALL</span>
                      </div>
                    )}
                  </div>

                  {/* Header & Logo */}
                  <div className="p-4 pt-0 relative">
                    <div className="flex items-start justify-between gap-3 -mt-7 mb-2">
                      <div className="relative w-14 h-14 rounded-full border-2 border-surface bg-surface shadow-md p-1 overflow-hidden shrink-0">
                        <Image
                          src={vendor.logo}
                          alt={vendor.name}
                          fill
                          sizes="56px"
                          className="object-contain"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleUnfollow(vendor)}
                        className="text-[10px] text-dark-light hover:text-red-600 transition-colors flex items-center gap-1 mt-8 font-medium"
                        title="Unfollow this store"
                      >
                        <UserX size={12} />
                        <span>Unfollow</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/vendors/${vendor.slug}`}
                          className="font-bold text-sm text-dark hover:text-primary transition-colors truncate block"
                        >
                          {vendor.name}
                        </Link>
                        {vendor.verified && (
                          <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <RatingStars rating={vendor.rating} size={11} />
                        <span className="text-[11px] text-dark-light">
                          ({vendor.reviewCount} reviews)
                        </span>
                      </div>

                      <p className="text-[11px] text-dark-light line-clamp-2 pt-1">
                        {vendor.description}
                      </p>
                    </div>

                    {/* 3-Pillar Scorecard Strip */}
                    <div className="grid grid-cols-3 gap-1.5 p-2 bg-surface-gray border border-surface-border mt-3 text-center text-[10px]">
                      <div>
                        <span className="text-dark-light block">Positive</span>
                        <strong className="text-emerald-700 font-bold">
                          {scorecard.positiveRatingPercentage}%
                        </strong>
                      </div>
                      <div className="border-x border-surface-border px-1">
                        <span className="text-dark-light block">Ship on Time</span>
                        <strong className="text-blue-700 font-bold">
                          {scorecard.shipOnTimePercentage}%
                        </strong>
                      </div>
                      <div>
                        <span className="text-dark-light block">Chat Rate</span>
                        <strong className="text-amber-700 font-bold">
                          {scorecard.chatResponseRate}%
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3 bg-surface-gray/50 border-t border-surface-border flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleChat(vendor.id)}
                    className="text-primary hover:underline font-semibold flex items-center gap-1 text-[11px]"
                  >
                    <MessageSquare size={12} />
                    <span>Chat Now</span>
                  </button>

                  <Link
                    href={`/vendors/${vendor.slug}`}
                    className="sqr-btn !py-1 !px-3 text-[11px] flex items-center gap-1 shadow-2xs"
                  >
                    <span>Visit Store</span>
                    <ExternalLink size={11} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
