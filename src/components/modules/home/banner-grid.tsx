'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { CmsBanner } from '@/lib/api/modules/cms.api';
import { isExternalImageUrl, useCmsHomepageBanners } from '@/hooks/use-cms-banners';

interface BannerGridProps {
  bannersByPosition?: Record<string, CmsBanner[]>;
}

const DEFAULTS = {
  left: {
    image: '/images/banner/banner_left.jpg',
    title: 'Sale Up to 20% Off - Selected Products',
    link: '/shop?category=computer-laptops',
  },
  midTop: {
    image: '/images/banner/banner_static_top1.jpg',
    title: 'Headphone Color - Save Up to 40% Off',
    link: '/shop?category=headphones-audio',
  },
  midBottom: {
    image: '/images/banner/banner_static_top2.jpg',
    title: 'Big Sale New Arrivals',
    link: '/shop?category=smartphones-tablets',
  },
  right: {
    image: '/images/banner/banner_static_top3.jpg',
    title: 'iPod Touch - Now Starting at $199',
    link: '/shop?category=smartwatches',
  },
};

export const BannerGrid: React.FC<BannerGridProps> = ({ bannersByPosition }) => {
  const { bannersByPosition: fetched } = useCmsHomepageBanners(!bannersByPosition);
  const map = bannersByPosition ?? fetched;
  const generalTop = map.homepage_top ?? [];

  const leftBanner = map.home_top_left?.[0] ?? generalTop[0];
  const midTopBanner = map.home_top_mid_1?.[0] ?? generalTop[1];
  const midBottomBanner = map.home_top_mid_2?.[0] ?? generalTop[2];
  const rightBanner = map.home_top_right?.[0] ?? generalTop[3];

  const leftSrc = leftBanner?.image_url || DEFAULTS.left.image;
  const midTopSrc = midTopBanner?.image_url || DEFAULTS.midTop.image;
  const midBottomSrc = midBottomBanner?.image_url || DEFAULTS.midBottom.image;
  const rightSrc = rightBanner?.image_url || DEFAULTS.right.image;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-stretch">
      {/* 1. Left Vertical Banner (col-span-3: 270x355) */}
      <div className="col-span-12 md:col-span-3">
        <Link
          href={leftBanner?.link || DEFAULTS.left.link}
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[280px] sm:h-[320px] md:h-[355px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src={leftSrc}
            alt={leftBanner?.title || DEFAULTS.left.title}
            fill
            unoptimized={isExternalImageUrl(leftSrc)}
            sizes="(max-width: 768px) 100vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>
      </div>

      {/* 2. Middle Stacked Banners (col-span-5: 2x 495x171) */}
      <div className="col-span-12 md:col-span-5 flex flex-col justify-between gap-4 md:gap-[15px] h-full">
        {/* Top Middle Banner */}
        <Link
          href={midTopBanner?.link || DEFAULTS.midTop.link}
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[140px] sm:h-[155px] md:h-[170px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src={midTopSrc}
            alt={midTopBanner?.title || DEFAULTS.midTop.title}
            fill
            unoptimized={isExternalImageUrl(midTopSrc)}
            sizes="(max-width: 768px) 100vw, 42vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>

        {/* Bottom Middle Banner */}
        <Link
          href={midBottomBanner?.link || DEFAULTS.midBottom.link}
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[140px] sm:h-[155px] md:h-[170px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src={midBottomSrc}
            alt={midBottomBanner?.title || DEFAULTS.midBottom.title}
            fill
            unoptimized={isExternalImageUrl(midBottomSrc)}
            sizes="(max-width: 768px) 100vw, 42vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>
      </div>

      {/* 3. Right Large Banner (col-span-4: 370x355) */}
      <div className="col-span-12 md:col-span-4">
        <Link
          href={rightBanner?.link || DEFAULTS.right.link}
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[280px] sm:h-[320px] md:h-[355px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src={rightSrc}
            alt={rightBanner?.title || DEFAULTS.right.title}
            fill
            unoptimized={isExternalImageUrl(rightSrc)}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>
      </div>
    </div>
  );
};
