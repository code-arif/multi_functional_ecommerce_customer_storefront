'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  priceNote?: string;
  image: string;
  link: string;
  buttonText: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 's1',
    badge: 'Exclusive Deal',
    title: 'Precision 4K Aerial Drones',
    subtitle: 'High-speed quadcopters with 3-axis gimbal stabilization & smart tracking.',
    priceNote: 'Starting at $275.00',
    image: '/images/slider/slider11_bg.jpg',
    link: '/shop?category=cameras-photography',
    buttonText: 'Shop Drones',
  },
  {
    id: 's2',
    badge: 'Audio Perfection',
    title: 'Wireless Studio Headphones',
    subtitle: 'Immerse in pure acoustics with 40h playtime and active hybrid noise cancellation.',
    priceNote: 'Save 20% This Week',
    image: '/images/slider/slider12_bg.jpg',
    link: '/shop?category=headphones-audio',
    buttonText: 'Discover Audio',
  },
  {
    id: 's3',
    badge: 'Trending Wearables',
    title: 'Next-Gen Smartwatches',
    subtitle: 'Always-on OLED display, comprehensive health analytics, and water resistance.',
    priceNote: 'Under $150.00',
    image: '/images/slider/slider21_bg.jpg',
    link: '/shop?category=smartwatches',
    buttonText: 'Explore Wearables',
  },
];

export const HeroSlider: React.FC = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 6000, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = React.useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = React.useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

  return (
    <div className="relative overflow-hidden bg-surface-gray group">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {HERO_SLIDES.map((slide, index) => (
            <div key={slide.id} className="relative flex-[0_0_100%] min-w-0">
              <div className="relative h-[360px] sm:h-[420px] md:h-[480px] lg:h-[520px] w-full flex items-center">
                {/* Background Image with optimized Next.js Image */}
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />

                {/* Soft gradient overlay for text legibility */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />

                {/* Slide Content */}
                <div className="container mx-auto px-6 sm:px-12 relative z-10">
                  <div className="max-w-xl text-white space-y-4">
                    <span className="inline-block px-3 py-1 bg-accent text-dark font-black uppercase text-[11px] tracking-widest shadow-sm">
                      {slide.badge}
                    </span>

                    <h2 className="text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white leading-tight">
                      {slide.title}
                    </h2>

                    <p className="text-xs sm:text-sm text-gray-200 line-clamp-2 sm:line-clamp-none max-w-md">
                      {slide.subtitle}
                    </p>

                    {slide.priceNote && (
                      <div className="text-sm font-bold text-accent uppercase tracking-wider">
                        {slide.priceNote}
                      </div>
                    )}

                    <div className="pt-2">
                      <Link
                        href={slide.link}
                        className="sqr-btn flex items-center gap-2 hover:bg-white hover:text-dark transition-colors inline-flex"
                      >
                        <span>{slide.buttonText}</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-primary text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-20"
        aria-label="Previous slide"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        onClick={scrollNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-primary text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-20"
        aria-label="Next slide"
      >
        <ChevronRight size={20} />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {HERO_SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollTo(idx)}
            className={cn(
              'h-2.5 transition-all rounded-full focus:outline-none',
              selectedIndex === idx ? 'w-8 bg-primary' : 'w-2.5 bg-white/60 hover:bg-white'
            )}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
