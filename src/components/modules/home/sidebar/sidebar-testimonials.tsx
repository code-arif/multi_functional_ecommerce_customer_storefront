'use client';

import * as React from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { RatingStars } from '@/components/ui';
import { SectionTitle2 } from '../section-title';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  content: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Elizabeth Taylor',
    role: 'Verified Buyer',
    avatar: '/images/testimonial/team_member1.jpg',
    rating: 5,
    content:
      'Etiam rhoncus congue arcu sed interdum. Cras dolor diam, accumsan eu aliquam eu, luctus vehicula velit. Nam eget tortor ut felis fermentum sodales ac eu lacus.',
  },
  {
    id: 't2',
    name: 'David Reynolds',
    role: 'Tech Enthusiast',
    avatar: '/images/testimonial/team_member2.jpg',
    rating: 5,
    content:
      'Finding authorized sellers for 4K drones with genuine warranty used to be stressful. Z-SHOP makes vendor verification crystal clear with detailed seller profiles and direct customer support.',
  },
  {
    id: 't3',
    name: 'Emily Watson',
    role: 'Creative Director',
    avatar: '/images/testimonial/team_member3.jpg',
    rating: 5,
    content:
      'Seamless multi-vendor checkout, fast parcel delivery, and authentic customer service. This has quickly become my go-to electronics marketplace.',
  },
];

export const SidebarTestimonials: React.FC = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5000, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const onSelect = React.useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollTo = (index: number) => {
    if (emblaApi) emblaApi.scrollTo(index);
  };

  return (
    <div className="bg-surface p-3.5 border border-surface-border shadow-sm">
      <SectionTitle2 title="Clients Say" />

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {TESTIMONIALS.map((item) => (
            <div key={item.id} className="flex-[0_0_100%] min-w-0">
              <div className="text-center px-2 py-1">
                {/* Avatar */}
                <div className="w-16 h-16 mx-auto mb-2.5 relative rounded-full overflow-hidden border-2 border-surface-border shadow-sm">
                  <Image
                    src={item.avatar}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>

                {/* Name */}
                <h4 className="text-sm font-bold text-dark hover:text-primary transition-colors">
                  {item.name}
                </h4>

                <div className="flex justify-center my-1.5">
                  <RatingStars rating={item.rating} size={11} />
                </div>

                {/* Content */}
                <p className="text-xs text-dark-light italic line-clamp-4 leading-relaxed mb-3">
                  &ldquo;{item.content}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dots pagination */}
      <div className="flex items-center justify-center gap-1.5 pt-1">
        {TESTIMONIALS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollTo(idx)}
            className={`w-2 h-2 rounded-full transition-all ${
              idx === selectedIndex
                ? 'bg-primary w-4'
                : 'bg-surface-border hover:bg-dark-light'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
