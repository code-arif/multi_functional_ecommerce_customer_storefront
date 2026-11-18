'use client';

import * as React from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Quote } from 'lucide-react';
import { RatingStars } from '@/components/ui';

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
    name: 'Sarah Jenkins',
    role: 'Verified Buyer',
    avatar: '/images/testimonial/team_member1.jpg',
    rating: 5,
    content:
      'The multi-vendor ordering experience on Z-SHOP is unparalleled. I purchased camera accessories and headphones from two separate verified sellers, and both orders arrived fast with great packaging.',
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
      'Seamless checkout, transparent shipping per vendor, and lightning-fast customer service. This has become my primary electronics marketplace.',
  },
];

export const TestimonialSlider: React.FC = () => {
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
    emblaApi.on('select', onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

  return (
    <div className="bg-surface p-4 sm:p-8 border border-surface-border shadow-sm">
      <div className="section-title">
        <h3>Customer Testimonials</h3>
      </div>

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {TESTIMONIALS.map((item) => (
            <div key={item.id} className="flex-[0_0_100%] min-w-0 text-center px-4 py-4">
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="w-20 h-20 mx-auto relative rounded-full overflow-hidden border-2 border-primary shadow-sm bg-surface-gray">
                  <Image
                    src={item.avatar}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>

                <div className="flex justify-center">
                  <RatingStars rating={item.rating} size={16} />
                </div>

                <p className="text-sm text-dark-muted italic leading-relaxed">
                  &ldquo;{item.content}&rdquo;
                </p>

                <div>
                  <h5 className="font-bold text-sm text-dark uppercase tracking-wide">
                    {item.name}
                  </h5>
                  <span className="text-xs text-primary font-semibold">{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-4">
        {TESTIMONIALS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => emblaApi?.scrollTo(idx)}
            className={`h-2 rounded-full transition-all focus:outline-none ${
              selectedIndex === idx ? 'w-6 bg-primary' : 'w-2 bg-surface-border hover:bg-dark-light'
            }`}
            aria-label={`Go to testimonial ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
