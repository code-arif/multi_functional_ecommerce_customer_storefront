'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const MainBannerStatistic1: React.FC = () => {
  return (
    <div className="overflow-hidden border border-surface-border group shadow-sm bg-surface">
      <Link href="/shop" className="block relative w-full aspect-[870/197] overflow-hidden">
        <Image
          src="/images/banner/banner_static1.jpg"
          alt="Promotional Banner"
          fill
          sizes="(max-width: 1024px) 100vw, 870px"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>
    </div>
  );
};
