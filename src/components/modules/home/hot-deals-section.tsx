'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Flame, ShieldCheck, ShoppingBag, Eye } from 'lucide-react';
import { Product } from '@/types';
import { RatingStars } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cart-store';
import { useQuickViewStore } from '@/store/quickview-store';

export interface HotDealsSectionProps {
  products: Product[];
}

export const HotDealsSection: React.FC<HotDealsSectionProps> = ({ products }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: 'start' });
  const addItem = useCartStore((state) => state.addItem);
  const openQuickView = useQuickViewStore((state) => state.openQuickView);

  // Live countdown state (simulated countdown timer)
  const [timeLeft, setTimeLeft] = React.useState({
    days: 12,
    hours: 8,
    minutes: 45,
    seconds: 30,
  });

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const dealProducts = products.filter((p) => p.hotDeal || p.discountPercentage);

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
      {/* Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent text-dark flex items-center justify-center font-bold">
            <Flame size={18} className="fill-current text-primary" />
          </div>
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-dark leading-none">
              Hot Deals Of The Week
            </h3>
            <span className="text-[11px] text-dark-light">Limited quantity & time deals</span>
          </div>
        </div>

        {/* Live Countdown Timer Badges */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-center">
            <div className="bg-dark text-white px-2 py-1 min-w-[36px] text-xs font-bold">
              {String(timeLeft.days).padStart(2, '0')}
              <span className="block text-[8px] uppercase font-normal text-gray-300">Days</span>
            </div>
            <span className="font-bold text-dark">:</span>
            <div className="bg-dark text-white px-2 py-1 min-w-[36px] text-xs font-bold">
              {String(timeLeft.hours).padStart(2, '0')}
              <span className="block text-[8px] uppercase font-normal text-gray-300">Hrs</span>
            </div>
            <span className="font-bold text-dark">:</span>
            <div className="bg-dark text-white px-2 py-1 min-w-[36px] text-xs font-bold">
              {String(timeLeft.minutes).padStart(2, '0')}
              <span className="block text-[8px] uppercase font-normal text-gray-300">Min</span>
            </div>
            <span className="font-bold text-dark">:</span>
            <div className="bg-primary text-white px-2 py-1 min-w-[36px] text-xs font-bold">
              {String(timeLeft.seconds).padStart(2, '0')}
              <span className="block text-[8px] uppercase font-normal text-white">Sec</span>
            </div>
          </div>

          {/* Carousel Buttons */}
          <div className="flex items-center gap-1 ml-4">
            <button
              onClick={scrollPrev}
              className="w-8 h-8 border border-surface-border hover:bg-primary hover:text-white hover:border-primary flex items-center justify-center transition-colors focus:outline-none"
              aria-label="Previous deal"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={scrollNext}
              className="w-8 h-8 border border-surface-border hover:bg-primary hover:text-white hover:border-primary flex items-center justify-center transition-colors focus:outline-none"
              aria-label="Next deal"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Embla Carousel */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex -ml-6">
          {dealProducts.map((product) => (
            <div
              key={product.id}
              className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-6 min-w-0"
            >
              <div className="border border-surface-border p-4 bg-surface hover:shadow-card transition-all flex flex-col justify-between h-full group">
                <div>
                  {/* Deal Product Image */}
                  <div className="relative aspect-square overflow-hidden bg-surface-gray mb-3 border border-surface-border/50">
                    <Image
                      src={product.images[0]}
                      alt={product.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {product.discountPercentage && (
                      <span className="absolute top-2 left-2 bg-primary text-white text-[11px] font-bold uppercase px-2 py-0.5 shadow-sm">
                        -{product.discountPercentage}%
                      </span>
                    )}

                    <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={() => openQuickView(product)}
                        className="w-8 h-8 bg-surface hover:bg-primary hover:text-white text-dark flex items-center justify-center shadow-md transition-colors"
                        title="Quick View"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-dark-light uppercase font-semibold mb-1">
                    {product.category}
                  </div>

                  <Link href={`/products/${product.slug}`}>
                    <h4 className="text-sm font-semibold text-dark line-clamp-2 hover:text-primary transition-colors mb-2">
                      {product.title}
                    </h4>
                  </Link>

                  {/* Vendor Tag */}
                  <div className="text-xs text-dark-light mb-2 flex items-center gap-1.5">
                    <span>Sold by:</span>
                    <Link
                      href={`/vendors/${product.vendor.slug}`}
                      className="font-semibold text-dark hover:text-primary transition-colors"
                    >
                      {product.vendor.name}
                    </Link>
                    {product.vendor.verified && (
                      <span title="Verified Seller">
                        <ShieldCheck size={13} className="text-emerald-600" />
                      </span>
                    )}
                  </div>

                  <RatingStars rating={product.rating} showNumber className="mb-2" />

                  {/* Price */}
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-lg font-bold text-primary">
                      {formatPrice(product.price)}
                    </span>
                    {product.oldPrice && (
                      <span className="text-xs text-dark-light line-through">
                        {formatPrice(product.oldPrice)}
                      </span>
                    )}
                  </div>

                  {/* Stock Availability Progress Bar */}
                  <div className="space-y-1 mb-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-dark">Available: {product.stockQuantity}</span>
                      <span className="text-primary font-bold">In Stock</span>
                    </div>
                    <div className="w-full h-2 bg-surface-gray rounded-full overflow-hidden border border-surface-border">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${Math.min(100, (product.stockQuantity / 50) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => addItem(product, 1)}
                  className="sqr-btn w-full flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={14} />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
