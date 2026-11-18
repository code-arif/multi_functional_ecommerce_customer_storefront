'use client';

import * as React from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Award } from 'lucide-react';
import { SectionTitle } from './section-title';

const BRANDS = [
  { id: 'b1', name: 'Brand 1', logo: '/images/brand/br1.png' },
  { id: 'b2', name: 'Brand 2', logo: '/images/brand/br2.png' },
  { id: 'b3', name: 'Brand 3', logo: '/images/brand/br3.png' },
  { id: 'b4', name: 'Brand 4', logo: '/images/brand/br4.png' },
  { id: 'b5', name: 'Brand 5', logo: '/images/brand/br5.png' },
  { id: 'b6', name: 'Brand 6', logo: '/images/brand/br6.png' },
];

export const BrandSlider: React.FC = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' }, [
    Autoplay({ delay: 3000, stopOnInteraction: false }),
  ]);

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="bg-surface p-4 sm:p-6 border border-surface-border shadow-sm">
      <SectionTitle
        icon={<Award size={18} />}
        title="Popular Brand"
        hasControls
        onPrev={scrollPrev}
        onNext={scrollNext}
      />

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex items-center -ml-4">
          {BRANDS.concat(BRANDS).map((brand, idx) => (
            <div
              key={`${brand.id}-${idx}`}
              className="flex-[0_0_50%] sm:flex-[0_0_33.33%] md:flex-[0_0_20%] lg:flex-[0_0_16.66%] pl-4 min-w-0"
            >
              <div className="border border-surface-border p-3.5 bg-surface hover:border-primary transition-colors flex items-center justify-center group">
                <div className="h-12 w-full relative grayscale group-hover:grayscale-0 opacity-70 group-hover:opacity-100 transition-all flex items-center justify-center">
                  <Image
                    src={brand.logo}
                    alt={brand.name}
                    fill
                    sizes="120px"
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
