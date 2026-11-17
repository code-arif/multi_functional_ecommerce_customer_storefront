'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const BannerGrid: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-stretch">
      {/* 1. Left Vertical Banner (col-span-3: 270x355) */}
      <div className="col-span-12 md:col-span-3">
        <Link
          href="/shop?category=computer-laptops"
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[280px] sm:h-[320px] md:h-[355px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src="/images/banner/banner_left.jpg"
            alt="Sale Up to 20% Off - Selected Products"
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          {/* Subtle light sheen overlay on hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>
      </div>

      {/* 2. Middle Stacked Banners (col-span-5: 2x 495x171) */}
      <div className="col-span-12 md:col-span-5 flex flex-col justify-between gap-4 md:gap-[15px] h-full">
        {/* Top Middle Banner */}
        <Link
          href="/shop?category=headphones-audio"
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[140px] sm:h-[155px] md:h-[170px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src="/images/banner/banner_static_top1.jpg"
            alt="Headphone Color - Save Up to 40% Off"
            fill
            sizes="(max-width: 768px) 100vw, 42vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>

        {/* Bottom Middle Banner */}
        <Link
          href="/shop?category=smartphones-tablets"
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[140px] sm:h-[155px] md:h-[170px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src="/images/banner/banner_static_top2.jpg"
            alt="Big Sale New Arrivals"
            fill
            sizes="(max-width: 768px) 100vw, 42vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>
      </div>

      {/* 3. Right Large Banner (col-span-4: 370x355) */}
      <div className="col-span-12 md:col-span-4">
        <Link
          href="/shop?category=smartwatches"
          className="group relative block overflow-hidden border border-surface-border bg-surface w-full h-[280px] sm:h-[320px] md:h-[355px] shadow-sm hover:border-primary transition-colors"
        >
          <Image
            src="/images/banner/banner_static_top3.jpg"
            alt="iPod Touch - Now Starting at $199"
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
        </Link>
      </div>
    </div>
  );
};
