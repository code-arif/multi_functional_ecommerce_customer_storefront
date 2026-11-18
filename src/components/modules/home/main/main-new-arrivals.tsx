'use client';

import * as React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Sparkles } from 'lucide-react';
import { Product } from '@/types';
import { ProductCard } from '@/components/modules/product/product-card';
import { SectionTitle } from '../section-title';

export interface MainNewArrivalsProps {
  products: Product[];
}

export const MainNewArrivals: React.FC<MainNewArrivalsProps> = ({ products }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });

  const newProducts = React.useMemo(() => {
    const list = products.filter((p) => p.isNew);
    return list.length > 0 ? list : products.slice(2, 8);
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
        icon={<Sparkles size={18} />}
        title="New Arrivals"
        hasControls
        onPrev={scrollPrev}
        onNext={scrollNext}
      />

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex -ml-4">
          {newProducts.map((product) => (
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
