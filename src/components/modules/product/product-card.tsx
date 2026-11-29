'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, Heart, ShoppingBag, ShieldCheck } from 'lucide-react';
import { Product } from '@/types';
import { RatingStars } from '@/components/ui';
import { formatPrice, cn } from '@/lib/utils';
import { useCartStore } from '@/store/cart-store';
import { useQuickViewStore } from '@/store/quickview-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { getVendorStoreHref } from '@/lib/api/modules/vendor.api';

export interface ProductCardProps {
  product: Product;
  className?: string;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  className,
  layout = 'grid',
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const [notification, setNotification] = React.useState<string | null>(null);

  const addItem = useCartStore((state) => state.addItem);
  const openQuickView = useQuickViewStore((state) => state.openQuickView);
  const { toggleItem: toggleWishlist, isInWishlist } = useWishlistStore();

  const isWishlisted = isInWishlist(product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    const wasWishlisted = isWishlisted;
    if (toggleWishlist(product)) {
      showNotice(wasWishlisted ? 'Removed from Wishlist' : 'Added to Wishlist');
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product, 1);
    showNotice('Added to Cart');
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2000);
  };

  const primaryImage = product.images[0] || '/images/product/product-img1.jpg';
  const secondaryImage = product.images[1] || primaryImage;

  if (layout === 'list') {
    return (
      <div
        className={cn(
          'border border-surface-border p-4 bg-surface hover:shadow-card transition-all duration-300 flex flex-col sm:flex-row gap-5 group',
          className
        )}
      >
        {/* Thumbnail Image */}
        <div className="relative w-full sm:w-56 aspect-square shrink-0 overflow-hidden bg-surface-gray border border-surface-border">
          <Image
            src={primaryImage}
            alt={product.title}
            fill
            unoptimized={primaryImage.startsWith('http')}
            sizes="(max-width: 640px) 100vw, 224px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.hotDeal && (
              <span className="bg-accent text-dark text-[10px] font-bold uppercase px-2 py-0.5">
                Hot
              </span>
            )}
            {product.onSale && (
              <span className="bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5">
                Sale
              </span>
            )}
            {product.isNew && (
              <span className="bg-dark text-white text-[10px] font-bold uppercase px-2 py-0.5">
                New
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-between py-1">
          <div>
            <div className="text-[11px] text-dark-light uppercase font-semibold mb-1">
              {product.category}
            </div>

            <Link href={`/products/${product.slug}`}>
              <h4 className="text-base font-semibold text-dark hover:text-primary transition-colors mb-2">
                {product.title}
              </h4>
            </Link>

            {/* Vendor attribution */}
            <div className="text-xs text-dark-light mb-2 flex items-center gap-1.5">
              <span>Sold by:</span>
              <Link
                href={getVendorStoreHref(product.vendor)}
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

            <RatingStars rating={product.rating} showNumber className="mb-3" />

            <p className="text-xs text-dark-light line-clamp-2 leading-relaxed mb-4">
              {product.shortDescription || product.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-surface-border">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-primary">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && (
                <span className="text-xs text-dark-light line-through">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => openQuickView(product)}
                className="w-9 h-9 bg-surface-gray hover:bg-primary hover:text-white text-dark flex items-center justify-center transition-colors"
                title="Quick View"
              >
                <Eye size={15} />
              </button>
              <button
                onClick={() => addItem(product, 1)}
                className="px-4 h-9 bg-primary text-white hover:bg-dark text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5"
              >
                <ShoppingBag size={14} />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'border border-surface-border p-4 bg-surface hover:shadow-card transition-all duration-300 group flex flex-col justify-between relative',
        className
      )}
    >
      <div>
        {/* Image Box with secondary image swap on hover */}
        <div className="relative aspect-square overflow-hidden bg-surface-gray mb-3 border border-surface-border/50">
          <Link href={`/products/${product.slug}`} className="block w-full h-full relative">
            <Image
              src={isHovered ? secondaryImage : primaryImage}
              alt={product.title}
              fill
              unoptimized={(isHovered ? secondaryImage : primaryImage).startsWith('http')}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-all duration-500 group-hover:scale-105"
            />
          </Link>

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
            {product.hotDeal && (
              <span className="bg-accent text-dark text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                Hot
              </span>
            )}
            {product.onSale && (
              <span className="bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                Sale
              </span>
            )}
            {product.isNew && (
              <span className="bg-dark text-white text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                New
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
              {/* Tooltip */}
              <div className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 bg-dark text-white text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 pointer-events-none group-hover/btn:opacity-100 transition-opacity duration-200 z-30">
                Quick View
                <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-dark" />
              </div>
            </div>

            {/* 2. Wishlist (Heart) */}
            <div className="relative group/btn">
              <button
                type="button"
                onClick={handleWishlist}
                className={cn(
                  'w-8 h-8 bg-surface-gray hover:bg-primary text-dark hover:text-white border border-surface-border hover:border-primary flex items-center justify-center transition-colors shadow-sm focus:outline-none',
                  isWishlisted ? 'text-primary' : 'text-dark'
                )}
                aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
              >
                <Heart size={14} className={isWishlisted ? 'fill-primary text-primary' : ''} />
              </button>
              {/* Tooltip */}
              <div className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 bg-dark text-white text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 pointer-events-none group-hover/btn:opacity-100 transition-opacity duration-200 z-30">
                {isWishlisted ? 'Wishlisted' : 'Wishlist'}
                <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-dark" />
              </div>
            </div>

            {/* 3. Add to Cart (ShoppingBag) */}
            <div className="relative group/btn">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-8 h-8 bg-surface-gray hover:bg-primary text-dark hover:text-white border border-surface-border hover:border-primary flex items-center justify-center transition-colors shadow-sm focus:outline-none"
                aria-label="Add to Cart"
              >
                <ShoppingBag size={14} />
              </button>
              {/* Tooltip */}
              <div className="absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 bg-dark text-white text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 pointer-events-none group-hover/btn:opacity-100 transition-opacity duration-200 z-30">
                Add to Cart
                <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-dark" />
              </div>
            </div>
          </div>
        </div>

        {/* Temporary floating toast notification */}
        {notification && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 bg-dark text-white text-[10px] font-bold px-2.5 py-1 whitespace-nowrap shadow-lg animate-fadeIn pointer-events-none">
            {notification}
          </div>
        )}

        {/* Category Label */}
        <div className="text-[11px] text-dark-light uppercase font-semibold mb-1">
          {product.category}
        </div>

        {/* Product Title */}
        <Link href={`/products/${product.slug}`}>
          <h4 className="text-sm font-semibold text-dark line-clamp-2 hover:text-primary transition-colors cursor-pointer mb-2">
            {product.title}
          </h4>
        </Link>

        {/* Multi-Vendor Attribution */}
        <div className="text-xs text-dark-light mb-2 flex items-center gap-1.5">
          <span>Sold by:</span>
          <Link
            href={getVendorStoreHref(product.vendor)}
            className="font-semibold text-dark hover:text-primary transition-colors truncate"
          >
            {product.vendor.name}
          </Link>
          {product.vendor.verified && (
            <span title="Verified Seller">
              <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
            </span>
          )}
        </div>
      </div>

      <div>
        <RatingStars rating={product.rating} className="mb-2" />

        {/* Price & Add to Cart button */}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-border">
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

          <div className="relative group/btn">
            <button
              onClick={handleAddToCart}
              className="w-8 h-8 bg-surface-gray hover:bg-primary hover:text-white text-dark border border-surface-border hover:border-primary flex items-center justify-center transition-colors focus:outline-none"
              aria-label="Add to Cart"
            >
              <ShoppingBag size={14} />
            </button>
            <div className="absolute right-0 bottom-full mb-1.5 px-2 py-0.5 bg-dark text-white text-[10px] font-semibold whitespace-nowrap shadow-md opacity-0 pointer-events-none group-hover/btn:opacity-100 transition-opacity duration-200 z-30">
              Add to Cart
              <div className="absolute top-full right-2.5 border-4 border-transparent border-t-dark" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
