'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const MainBannerStatistic2: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      {/* 7 Columns */}
      <div className="md:col-span-7 overflow-hidden border border-surface-border group shadow-sm bg-surface">
        <Link href="/shop" className="block relative w-full aspect-[495/171] overflow-hidden">
          <Image
            src="/images/banner/banner_static2.jpg"
            alt="Promotion Banner 1"
            fill
            sizes="(max-width: 768px) 100vw, 500px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>

      {/* 5 Columns */}
      <div className="md:col-span-5 overflow-hidden border border-surface-border group shadow-sm bg-surface">
        <Link href="/shop" className="block relative w-full aspect-[345/171] overflow-hidden">
          <Image
            src="/images/banner/banner_static3.jpg"
            alt="Promotion Banner 2"
            fill
            sizes="(max-width: 768px) 100vw, 360px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>
    </div>
  );
};
