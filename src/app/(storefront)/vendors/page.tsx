'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  vendorApi,
  mapPublicVendorToVendor,
  getVendorStoreHref,
} from '@/lib/api/modules/vendor.api';
import { PublicVendorProfile } from '@/types/vendor';
import { RatingStars } from '@/components/ui';
import {
  ShieldCheck,
  MapPin,
  ArrowRight,
  Search,
  Package,
  ThumbsUp,
  Truck,
  MessageSquare,
  UserCheck,
  UserPlus,
  Award,
  Store,
} from 'lucide-react';
import { useVendorStore } from '@/store/vendor-store';
import { cn } from '@/lib/utils';
import { useCmsPositionBanners } from '@/hooks/use-cms-banners';

const DEFAULT_BANNER = '/images/banner/banner_shop.jpg';
const DEFAULT_LOGO = '/images/brand/br1.png';

export default function VendorsDirectoryPage() {
  const [vendors, setVendors] = React.useState<PublicVendorProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [mounted, setMounted] = React.useState(false);
  const vendorCmsBanners = useCmsPositionBanners('vendor_banner');
  const cmsDefaultVendorBanner = vendorCmsBanners[0]?.image_url || DEFAULT_BANNER;

  const isFollowing = useVendorStore((state) => state.isFollowing);
  const toggleFollow = useVendorStore((state) => state.toggleFollow);
  const getScorecard = useVendorStore((state) => state.getScorecard);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    vendorApi
      .getVendors({ per_page: 48 })
      .then((res) => {
        if (!cancelled) {
          setVendors(Array.isArray(res?.data) ? res.data : []);
        }
      })
      .catch(() => {
        if (!cancelled) setVendors([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredVendors = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vendors;
    return vendors.filter(
      (v) =>
        v.shop_name.toLowerCase().includes(q) ||
        (v.description && v.description.toLowerCase().includes(q)) ||
        (v.location && v.location.toLowerCase().includes(q))
    );
  }, [vendors, search]);

  const formatFollowers = (count: number) => {
    if (count >= 1000) return (count / 1000).toFixed(1) + 'k';
    return count.toString();
  };

  return (
    <div className="bg-surface-gray pb-16">
      {/* Header Banner */}
      <div className="bg-dark text-white py-12 border-b border-surface-border">
        <div className="container mx-auto px-4 text-center max-w-2xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">
            Multi-Vendor Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
            Verified Marketplace Sellers
          </h1>
          <p className="text-xs sm:text-sm text-gray-300">
            Browse our authorized independent stores, compare customer satisfaction ratings, and shop directly with verified marketplace vendors.
          </p>

          {/* Search Box */}
          <div className="pt-4 max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search sellers by store name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 pl-10 pr-4 text-xs text-dark bg-white focus:outline-none"
              />
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-light"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-surface border border-surface-border h-80 animate-pulse"
              />
            ))}
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="bg-surface border border-surface-border p-12 text-center space-y-2">
            <Store size={36} className="mx-auto text-dark-light" />
            <h2 className="text-sm font-bold text-dark">No matching stores found</h2>
            <p className="text-xs text-dark-light">
              Try a different store name or location keyword.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVendors.map((rawVendor) => {
              const vendor = mapPublicVendorToVendor(rawVendor);
              const vendorProductsCount = rawVendor.products_count || 0;
              const scorecard = getScorecard(vendor);
              const userFollows = mounted && isFollowing(vendor.id);
              const storeHref = getVendorStoreHref(vendor);
              const bannerSrc = rawVendor.banner_url || cmsDefaultVendorBanner;
              const logoSrc = rawVendor.logo_url || DEFAULT_LOGO;

              return (
                <div
                  key={vendor.id}
                  className="bg-surface border border-surface-border shadow-sm overflow-hidden flex flex-col justify-between hover:border-primary transition-all group"
                >
                  <div>
                    {/* Banner */}
                    <div className="relative h-28 bg-surface-gray border-b border-surface-border">
                      <Image
                        src={bannerSrc}
                        alt={`${vendor.name} banner`}
                        fill
                        unoptimized={bannerSrc.startsWith('http')}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20" />

                      {scorecard.isMallStore && (
                        <div className="absolute top-2 right-2 bg-primary text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-2xs tracking-wider shadow-sm flex items-center gap-1">
                          <Award size={10} />
                          <span>MALL</span>
                        </div>
                      )}
                    </div>

                    {/* Logo & Store Header */}
                    <div className="p-6 pt-0 relative">
                      <div className="flex items-start justify-between gap-3 -mt-8 mb-3">
                        <Link
                          href={storeHref}
                          className="w-16 h-16 rounded-full border-2 border-white shadow-md bg-surface p-1 relative overflow-hidden shrink-0 block"
                        >
                          <Image
                            src={logoSrc}
                            alt={vendor.name}
                            fill
                            unoptimized={logoSrc.startsWith('http')}
                            sizes="64px"
                            className="object-contain"
                          />
                        </Link>

                        <button
                          type="button"
                          onClick={() => toggleFollow(vendor)}
                          className={cn(
                            'mt-9 text-[10px] font-bold px-3 py-1 rounded-2xs border transition-colors flex items-center gap-1 shrink-0 shadow-2xs',
                            userFollows
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-primary text-white border-primary hover:bg-primary-hover'
                          )}
                          title={userFollows ? 'Unfollow' : 'Follow Store'}
                        >
                          {userFollows ? (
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

                      <div className="flex items-center gap-1.5 mb-1">
                        <Link href={storeHref}>
                          <h3 className="text-base font-bold text-dark group-hover:text-primary transition-colors">
                            {vendor.name}
                          </h3>
                        </Link>
                        {vendor.verified && (
                          <span title="Verified Seller">
                            <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <RatingStars rating={vendor.rating} size={13} />
                        <span className="text-xs text-dark-light">
                          {vendor.rating} ★ ({vendor.reviewCount} reviews)
                        </span>
                        <span className="text-surface-border">•</span>
                        <span className="text-xs text-dark-light">
                          {formatFollowers(scorecard.followersCount)} followers
                        </span>
                      </div>

                      {vendor.description && (
                        <p className="text-xs text-dark-muted line-clamp-2 leading-relaxed mb-3">
                          {vendor.description}
                        </p>
                      )}

                      {/* 3-Pillar Scorecard Strip */}
                      <div className="grid grid-cols-3 gap-1.5 p-2 bg-surface-gray border border-surface-border text-center text-[10px] mb-3">
                        <div>
                          <span className="text-dark-light block flex items-center justify-center gap-0.5">
                            <ThumbsUp size={10} className="text-emerald-600" />
                            <span>Positive</span>
                          </span>
                          <strong className="text-emerald-700 font-bold">
                            {scorecard.positiveRatingPercentage}%
                          </strong>
                        </div>
                        <div className="border-x border-surface-border px-1">
                          <span className="text-dark-light block flex items-center justify-center gap-0.5">
                            <Truck size={10} className="text-blue-600" />
                            <span>Ship On Time</span>
                          </span>
                          <strong className="text-blue-700 font-bold">
                            {scorecard.shipOnTimePercentage}%
                          </strong>
                        </div>
                        <div>
                          <span className="text-dark-light block flex items-center justify-center gap-0.5">
                            <MessageSquare size={10} className="text-amber-600" />
                            <span>Chat Rate</span>
                          </span>
                          <strong className="text-amber-700 font-bold">
                            {scorecard.chatResponseRate}%
                          </strong>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-dark-light border-t border-surface-border pt-3">
                        {vendor.address && (
                          <div className="flex items-center gap-2">
                            <MapPin size={13} className="text-primary shrink-0" />
                            <span className="truncate">{vendor.address}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-dark font-medium pt-0.5">
                          <Package size={13} className="text-primary shrink-0" />
                          <span>{vendorProductsCount} Active Products in Store</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-surface-gray border-t border-surface-border">
                    <Link
                      href={storeHref}
                      className="sqr-btn w-full text-center flex items-center justify-center gap-1.5"
                    >
                      <span>Visit Seller Storefront</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
