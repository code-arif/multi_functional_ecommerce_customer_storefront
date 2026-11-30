'use client';

import * as React from 'react';
import { cmsApi, CmsBanner, CmsHomepageData } from '@/lib/api/modules/cms.api';

const CACHE_TTL_MS = 30_000;
let cachedHomepage: CmsHomepageData | null = null;
let cachedAt = 0;
let pendingHomepagePromise: Promise<CmsHomepageData> | null = null;

async function fetchHomepageShared(): Promise<CmsHomepageData> {
  if (cachedHomepage && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedHomepage;
  }
  if (!pendingHomepagePromise) {
    pendingHomepagePromise = cmsApi
      .getHomepage()
      .then((data) => {
        cachedHomepage = data;
        cachedAt = Date.now();
        return data;
      })
      .finally(() => {
        pendingHomepagePromise = null;
      });
  }
  return pendingHomepagePromise;
}

export function isExternalImageUrl(src?: string | null): boolean {
  if (!src) return false;
  return src.startsWith('http://') || src.startsWith('https://');
}

export function resolveBannerImageSrc(banner?: CmsBanner | null, fallback = ''): string {
  return banner?.image_url || fallback;
}

export function useCmsHomepageBanners(enabled = true) {
  const [data, setData] = React.useState<CmsHomepageData | null>(cachedHomepage);
  const [loading, setLoading] = React.useState<boolean>(enabled && !cachedHomepage);

  React.useEffect(() => {
    if (!enabled) return;
    let active = true;

    fetchHomepageShared()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // Storefront cleanly keeps template fallback banners if API is unavailable
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  return {
    loading,
    heroBanners: data?.hero_banners ?? data?.banners?.hero_slider ?? [],
    bannersByPosition: data?.banners ?? {},
  };
}

export function useCmsPositionBanners(position: string, initialBanners?: CmsBanner[]) {
  const hasProvided = initialBanners !== undefined;
  const fromCache = cachedHomepage?.banners?.[position];
  const [banners, setBanners] = React.useState<CmsBanner[]>(
    initialBanners ?? fromCache ?? []
  );

  React.useEffect(() => {
    if (hasProvided) {
      setBanners(initialBanners ?? []);
      return;
    }

    let active = true;
    fetchHomepageShared()
      .then((res) => {
        if (!active) return;
        if (res.banners && typeof res.banners === 'object') {
          setBanners(Array.isArray(res.banners[position]) ? res.banners[position] : []);
          return;
        }
        return cmsApi.getBannersByPosition(position).then((items) => {
          if (active) setBanners(items);
        });
      })
      .catch(() => {
        // Preserve empty array so caller falls back cleanly
      });

    return () => {
      active = false;
    };
  }, [hasProvided, initialBanners, position]);

  return banners;
}
