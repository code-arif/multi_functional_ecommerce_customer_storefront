'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CmsBanner } from '@/lib/api/modules/cms.api';
import { isExternalImageUrl, useCmsPositionBanners } from '@/hooks/use-cms-banners';

interface HeroSlide {
  id: string;
  badge?: string;
  title: string;
  subtitle?: string;
  priceNote?: string;
  image: string;
  link: string;
  buttonText: string;
}

const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 's1',
    badge: 'Exclusive Deal',
    title: 'Precision 4K Aerial Drones',
    subtitle: 'High-speed quadcopters with 3-axis gimbal stabilization & smart tracking.',
    priceNote: 'Starting at $275.00',
    image: '/images/hero/hero-drones.jpg',
    link: '/shop?category=cameras-photography',
    buttonText: 'Shop Drones',
  },
  {
    id: 's2',
    badge: 'Audio Perfection',
    title: 'Wireless Studio Headphones',
    subtitle: 'Immerse in pure acoustics with 40h playtime and active hybrid noise cancellation.',
    priceNote: 'Save 20% This Week',
    image: '/images/hero/hero-audio.jpg',
    link: '/shop?category=headphones-audio',
    buttonText: 'Discover Audio',
  },
  {
    id: 's3',
    badge: 'Trending Wearables',
    title: 'Next-Gen Smartwatches',
    subtitle: 'Always-on OLED display, comprehensive health analytics, and water resistance.',
    priceNote: 'Under $150.00',
    image: '/images/hero/hero-wearables.jpg',
    link: '/shop?category=smartwatches',
    buttonText: 'Explore Wearables',
  },
];

interface HeroSliderProps {
  banners?: CmsBanner[];
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ banners: providedBanners }) => {
  const cmsBanners = useCmsPositionBanners('hero_slider', providedBanners);
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({});

  const slides: HeroSlide[] = React.useMemo(() => {
    const valid = cmsBanners.filter((b) => Boolean(b.image_url));
    if (!valid.length) return DEFAULT_HERO_SLIDES;

    return valid.map((b) => ({
      id: b.uuid || String(b.id),
      badge: b.badge || undefined,
      title: b.title,
      subtitle: b.subtitle || undefined,
      priceNote: b.price_note || undefined,
      image: b.image_url as string,
      link: b.link || '/shop',
      buttonText: b.button_text || 'Shop Now',
    }));
  }, [cmsBanners]);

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
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  React.useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    onSelect();
  }, [emblaApi, onSelect, slides]);

  return (
    <div className="relative overflow-hidden bg-surface-gray group border border-surface-border shadow-sm">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {slides.map((slide, index) => (
            <div key={slide.id} className="relative flex-[0_0_100%] min-w-0">
              <div className="relative h-[280px] sm:h-[350px] lg:h-[424px] w-full flex items-center bg-gradient-to-br from-[#18181b] via-[#222222] to-[#3a1216]">
                {!failedImages[slide.id] && (
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    priority={index === 0}
                    unoptimized={isExternalImageUrl(slide.image)}
                    sizes="(max-width: 1024px) 100vw, 930px"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                    }
                    className="object-cover object-center"
                  />
                )}

                {/* Soft gradient overlay for text legibility */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-transparent" />

                {/* Slide Content */}
                <div className="relative z-10 px-6 sm:px-10 max-w-lg space-y-3 sm:space-y-4">
                  {slide.badge && (
                    <span className="inline-block px-3 py-1 bg-accent text-dark font-black uppercase text-[10px] sm:text-[11px] tracking-widest shadow-sm">
                      {slide.badge}
                    </span>
                  )}

                  <h2 className="text-xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-white leading-tight">
                    {slide.title}
                  </h2>

                  {slide.subtitle && (
                    <p className="text-xs sm:text-sm text-gray-200 line-clamp-2 max-w-md">
                      {slide.subtitle}
                    </p>
                  )}

                  {slide.priceNote && (
                    <div className="text-xs sm:text-sm font-bold text-accent uppercase tracking-wider">
                      {slide.priceNote}
                    </div>
                  )}

                  <div className="pt-1 sm:pt-2">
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
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-primary text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-20"
        aria-label="Previous slide"
      >
        <ChevronLeft size={18} />
      </button>

      <button
        onClick={scrollNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-primary text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-20"
        aria-label="Next slide"
      >
        <ChevronRight size={18} />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollTo(idx)}
            className={cn(
              'h-2 transition-all rounded-full focus:outline-none',
              selectedIndex === idx ? 'w-6 bg-primary' : 'w-2 bg-white/60 hover:bg-white'
            )}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
