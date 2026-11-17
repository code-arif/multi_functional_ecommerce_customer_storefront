'use client';

import * as React from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

const BRANDS = [
  { id: 'b1', name: 'Brand 1', logo: '/images/brand/br1.png' },
  { id: 'b2', name: 'Brand 2', logo: '/images/brand/br2.png' },
  { id: 'b3', name: 'Brand 3', logo: '/images/brand/br3.png' },
  { id: 'b4', name: 'Brand 4', logo: '/images/brand/br4.png' },
  { id: 'b5', name: 'Brand 5', logo: '/images/brand/br5.png' },
  { id: 'b6', name: 'Brand 6', logo: '/images/brand/br6.png' },
];

export const BrandSlider: React.FC = () => {
  const [emblaRef] = useEmblaCarousel({ loop: true, align: 'start' }, [
    Autoplay({ delay: 3000, stopOnInteraction: false }),
  ]);

  return (
    <div className="bg-surface py-6 px-4 border border-surface-border shadow-sm">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex items-center -ml-4">
          {BRANDS.concat(BRANDS).map((brand, idx) => (
            <div
              key={`${brand.id}-${idx}`}
              className="flex-[0_0_50%] sm:flex-[0_0_33.33%] md:flex-[0_0_20%] lg:flex-[0_0_16.66%] pl-4 min-w-0"
            >
              <div className="h-16 relative grayscale hover:grayscale-0 opacity-70 hover:opacity-100 transition-all flex items-center justify-center p-2 cursor-pointer">
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  fill
                  sizes="120px"
                  className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
