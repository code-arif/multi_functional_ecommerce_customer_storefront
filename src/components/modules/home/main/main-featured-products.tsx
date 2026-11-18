'use client';

import * as React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Bookmark } from 'lucide-react';
import { Product } from '@/types';
import { ProductCard } from '@/components/modules/product/product-card';
import { SectionTitle } from '../section-title';

export interface MainFeaturedProductsProps {
  products: Product[];
}

export const MainFeaturedProducts: React.FC<MainFeaturedProductsProps> = ({ products }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });

  const featuredProducts = React.useMemo(() => {
    const list = products.filter((p) => p.featured);
    return list.length > 0 ? list : products.slice(0, 6);
  }, [products]);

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
        hasControls
        onPrev={scrollPrev}
        onNext={scrollNext}
      />

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex -ml-4">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-4 min-w-0"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
