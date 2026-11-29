'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { Eye, Heart, ShoppingBag, ShieldCheck } from 'lucide-react';
import { Product } from '@/types';
import { RatingStars } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cart-store';
import { useQuickViewStore } from '@/store/quickview-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { SectionTitle2 } from '../section-title';

export interface SidebarHotDealsProps {
  products: Product[];
}

export const SidebarHotDeals: React.FC<SidebarHotDealsProps> = ({ products }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const addItem = useCartStore((state) => state.addItem);
  const openQuickView = useQuickViewStore((state) => state.openQuickView);
  const { toggleItem: toggleWishlist, isInWishlist } = useWishlistStore();

  const [notification, setNotification] = React.useState<string | null>(null);

  // Live countdown state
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

  const dealProducts = React.useMemo(() => {
    const deals = products.filter((p) => p.hotDeal || p.discountPercentage);
    return deals.length > 0 ? deals : products.slice(0, 4);
  }, [products]);

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2000);
  };

  return (
    <div className="border-2 border-dark p-3.5 bg-surface relative shadow-sm">
      {/* Toast notification */}
      {notification && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 bg-dark text-white text-xs px-3 py-1 shadow-md whitespace-nowrap animate-fade-in">
          {notification}
        </div>
      )}

      {/* Header */}
      <SectionTitle2
        title="Hot Deals"
        hasControls
        onPrev={scrollPrev}
        onNext={scrollNext}
        className="mb-3"
      />

      {/* Live Countdown Timer */}
      <div className="flex items-center justify-center gap-1.5 mb-4 py-1.5 px-2 bg-surface-gray border border-surface-border">
        <div className="text-center min-w-[34px] bg-dark text-white py-1 px-1">
          <span className="text-xs font-bold leading-none block">
            {String(timeLeft.days).padStart(2, '0')}
          </span>
          <span className="text-[7px] uppercase tracking-wider text-gray-300">Days</span>
        </div>
        <span className="font-bold text-dark text-xs">:</span>
        <div className="text-center min-w-[34px] bg-dark text-white py-1 px-1">
          <span className="text-xs font-bold leading-none block">
            {String(timeLeft.hours).padStart(2, '0')}
          </span>
          <span className="text-[7px] uppercase tracking-wider text-gray-300">Hrs</span>
        </div>
        <span className="font-bold text-dark text-xs">:</span>
        <div className="text-center min-w-[34px] bg-dark text-white py-1 px-1">
          <span className="text-xs font-bold leading-none block">
            {String(timeLeft.minutes).padStart(2, '0')}
          </span>
          <span className="text-[7px] uppercase tracking-wider text-gray-300">Mins</span>
        </div>
        <span className="font-bold text-dark text-xs">:</span>
        <div className="text-center min-w-[34px] bg-primary text-white py-1 px-1">
          <span className="text-xs font-bold leading-none block">
            {String(timeLeft.seconds).padStart(2, '0')}
          </span>
          <span className="text-[7px] uppercase tracking-wider text-white">Secs</span>
        </div>
      </div>

      {/* Carousel */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {dealProducts.map((product) => {
            const isWishlisted = isInWishlist(product.id);
            const primaryImage = product.images[0] || '/images/product/product-img1.jpg';
            const secondaryImage = product.images[1] || primaryImage;

            return (
              <div key={product.id} className="flex-[0_0_100%] min-w-0">
                <div className="group">
                  {/* Image Container */}
                  <div className="relative aspect-square overflow-hidden bg-surface-gray mb-3 border border-surface-border">
                    <Link href={`/products/${product.slug}`} className="block w-full h-full relative">
                      <Image
                        src={primaryImage}
                        alt={product.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 260px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>

                    {/* Label */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
                      <span className="bg-accent text-dark text-[10px] font-bold uppercase px-2 py-0.5">
                        Hot
                      </span>
                      {product.discountPercentage && (
                        <span className="bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5">
                          -{product.discountPercentage}%
                        </span>
                      )}
                    </div>

                    {/* Action Links Overlay (Slides in from the right on hover, initial gray bg, tooltips) */}
                    <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 ease-out z-20 pointer-events-auto">
                      {/* 1. Quick View (Eye) */}
                      <div className="relative group/btn">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            openQuickView(product);
                          }}
                          className="w-8 h-8 bg-surface-gray hover:bg-primary text-dark hover:text-white border border-surface-border hover:border-primary flex items-center justify-center transition-colors shadow-sm focus:outline-none"
                          aria-label="Quick View"
                        >
                          <Eye size={14} />
                        </button>
                        <div className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 bg-dark text-white text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 pointer-events-none group-hover/btn:opacity-100 transition-opacity duration-200 z-30">
                          Quick View
                          <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-dark" />
                        </div>
                      </div>

                      {/* 2. Wishlist (Heart) */}
                      <div className="relative group/btn">
                        <button
                          type="button"
                          onClick={() => {
                            const wasWishlisted = isWishlisted;
                            if (toggleWishlist(product)) {
                              showNotice(wasWishlisted ? 'Removed from Wishlist' : 'Added to Wishlist');
                            }
                          }}
                          className={`w-8 h-8 bg-surface-gray hover:bg-primary text-dark hover:text-white border border-surface-border hover:border-primary flex items-center justify-center transition-colors shadow-sm focus:outline-none ${
                            isWishlisted ? 'text-primary' : 'text-dark'
                          }`}
                          aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                        >
                          <Heart size={14} className={isWishlisted ? 'fill-primary text-primary' : ''} />
                        </button>
                        <div className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 bg-dark text-white text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 pointer-events-none group-hover/btn:opacity-100 transition-opacity duration-200 z-30">
                          {isWishlisted ? 'Wishlisted' : 'Wishlist'}
                          <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-dark" />
                        </div>
                      </div>

                      {/* 3. Add to Cart (ShoppingBag) */}
                      <div className="relative group/btn">
                        <button
                          type="button"
                          onClick={() => {
                            addItem(product, 1);
                            showNotice('Added to Cart');
                          }}
                          className="w-8 h-8 bg-surface-gray hover:bg-primary text-dark hover:text-white border border-surface-border hover:border-primary flex items-center justify-center transition-colors shadow-sm focus:outline-none"
                          aria-label="Add to Cart"
                        >
                          <ShoppingBag size={14} />
                        </button>
                        <div className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 bg-dark text-white text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 pointer-events-none group-hover/btn:opacity-100 transition-opacity duration-200 z-30">
                          Add to Cart
                          <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-dark" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-1.5 mb-3">
                    <div className="text-[10px] text-dark-light uppercase font-semibold">
                      {product.category}
                    </div>

                    <Link href={`/products/${product.slug}`} className="block">
                      <h4 className="text-sm font-semibold text-dark hover:text-primary transition-colors line-clamp-1">
                        {product.title}
                      </h4>
                    </Link>

                    {/* Price */}
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-primary">
                        {formatPrice(product.price)}
                      </span>
                      {product.oldPrice && (
                        <span className="text-xs text-dark-light line-through">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    {/* Ratings */}
                    <div className="flex items-center gap-1.5 text-xs text-dark-light">
                      <RatingStars rating={product.rating} size={11} />
                      <span className="text-[11px]">({product.reviewCount} reviews)</span>
                    </div>

                    {/* Stock Progress */}
                    <div className="pt-1.5 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-medium">
                        <span className="text-dark-light">Available: {product.stockQuantity}</span>
                        <span className="text-primary font-bold">In Stock</span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-gray overflow-hidden border border-surface-border">
                        <div
                          className="h-full bg-primary"
                          style={{
                            width: `${Math.min(100, (product.stockQuantity / 40) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Add to Cart button */}
                  <button
                    onClick={() => {
                      addItem(product, 1);
                      showNotice('Added to Cart');
                    }}
                    className="sqr-btn w-full flex items-center justify-center gap-2 py-2 text-[11px]"
                  >
                    <ShoppingBag size={13} />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
