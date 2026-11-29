'use client';

import * as React from 'react';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import { Bookmark, ArrowRight } from 'lucide-react';
import { Product } from '@/types';
import { ProductCard } from '@/components/modules/product/product-card';
import {
  productApi,
  mapCategoryProductToCard,
} from '@/lib/api/modules/product.api';
import { SectionTitle } from '../section-title';

export interface MainFeaturedProductsProps {
  products?: Product[];
}

export const MainFeaturedProducts: React.FC<MainFeaturedProductsProps> = ({
  products: fallbackProducts,
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [items, setItems] = React.useState<Product[]>(fallbackProducts ?? []);
  const [loading, setLoading] = React.useState(!fallbackProducts);

  React.useEffect(() => {
    if (fallbackProducts && fallbackProducts.length > 0) return;

    let cancelled = false;
    setLoading(true);

    productApi
      .getFeaturedProducts(12)
      .then((res) => {
        if (!cancelled) {
          const mapped = (Array.isArray(res?.data) ? res.data : []).map((item) =>
            mapCategoryProductToCard(item)
          );
          setItems(mapped);
        }
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fallbackProducts]);

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="bg-surface p-4 sm:p-6 border border-surface-border shadow-sm">
      <SectionTitle
        icon={<Bookmark size={18} />}
        title="Featured"
        hasControls={!loading && items.length > 1}
        onPrev={scrollPrev}
        onNext={scrollNext}
      >
        <Link
          href="/shop?featured=1"
          className="text-[11px] font-bold uppercase text-primary hover:underline inline-flex items-center gap-1 mr-2"
        >
          <span>View All</span>
          <ArrowRight size={11} />
        </Link>
      </SectionTitle>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="border border-surface-border p-4 space-y-3 animate-pulse"
            >
              <div className="aspect-square bg-surface-gray" />
              <div className="h-4 bg-surface-gray w-3/4" />
              <div className="h-4 bg-surface-gray w-1/2" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-10 text-center text-xs text-dark-light">
          No featured products available right now.
        </div>
      ) : (
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex -ml-4">
            {items.map((product) => (
              <div
                key={product.id}
                className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-4 min-w-0"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
