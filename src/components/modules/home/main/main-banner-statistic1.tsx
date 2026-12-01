'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { CmsBanner } from '@/lib/api/modules/cms.api';
import { isExternalImageUrl, useCmsPositionBanners } from '@/hooks/use-cms-banners';

interface MainBannerStatistic1Props {
  banner?: CmsBanner;
}

export const MainBannerStatistic1: React.FC<MainBannerStatistic1Props> = ({ banner: provided }) => {
  const providedList = React.useMemo(
    () => (provided ? [provided] : undefined),
    [provided]
  );
  const fetched = useCmsPositionBanners('homepage_middle', providedList);
  const banner = provided ?? fetched[0];
  const src = banner?.image_url || '/images/banner/banner_static1.jpg';

  return (
    <div className="overflow-hidden border border-surface-border group shadow-sm bg-surface">
      <Link href={banner?.link || '/shop'} className="block relative w-full aspect-[870/197] overflow-hidden">
        <Image
          src={src}
          alt={banner?.title || 'Promotional Banner'}
          fill
          unoptimized={isExternalImageUrl(src)}
          sizes="(max-width: 1024px) 100vw, 870px"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>
    </div>
  );
};
