'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { CmsBanner } from '@/lib/api/modules/cms.api';
import { isExternalImageUrl, useCmsHomepageBanners } from '@/hooks/use-cms-banners';

interface MainBannerStatistic2Props {
  leftBanner?: CmsBanner;
  rightBanner?: CmsBanner;
}

export const MainBannerStatistic2: React.FC<MainBannerStatistic2Props> = ({
  leftBanner: providedLeft,
  rightBanner: providedRight,
}) => {
  const { bannersByPosition } = useCmsHomepageBanners(!providedLeft && !providedRight);
  const promoList = bannersByPosition.promotional ?? [];

  const leftBanner = providedLeft ?? bannersByPosition.home_mid_left?.[0] ?? promoList[0];
  const rightBanner = providedRight ?? bannersByPosition.home_mid_right?.[0] ?? promoList[1];

  const leftSrc = leftBanner?.image_url || '/images/banner/banner_static2.jpg';
  const rightSrc = rightBanner?.image_url || '/images/banner/banner_static3.jpg';

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      {/* 7 Columns */}
      <div className="md:col-span-7 overflow-hidden border border-surface-border group shadow-sm bg-surface">
        <Link href={leftBanner?.link || '/shop'} className="block relative w-full aspect-[495/171] overflow-hidden">
          <Image
            src={leftSrc}
            alt={leftBanner?.title || 'Promotion Banner 1'}
            fill
            unoptimized={isExternalImageUrl(leftSrc)}
            sizes="(max-width: 768px) 100vw, 500px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>

      {/* 5 Columns */}
      <div className="md:col-span-5 overflow-hidden border border-surface-border group shadow-sm bg-surface">
        <Link href={rightBanner?.link || '/shop'} className="block relative w-full aspect-[345/171] overflow-hidden">
          <Image
            src={rightSrc}
            alt={rightBanner?.title || 'Promotion Banner 2'}
            fill
            unoptimized={isExternalImageUrl(rightSrc)}
            sizes="(max-width: 768px) 100vw, 360px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>
    </div>
  );
};
