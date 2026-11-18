'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { RatingStars } from '@/components/ui';
import { formatPrice, cn } from '@/lib/utils';

export interface MiniProductItemProps {
  product: Product;
  className?: string;
}

export const MiniProductItem: React.FC<MiniProductItemProps> = ({
  product,
  className,
}) => {
  const image = product.images[0] || '/images/product/product-img1.jpg';

  return (
    <div
      className={cn(
        'flex items-center gap-3 pb-3.5 mb-3.5 border-b border-surface-border last:border-b-0 last:pb-0 last:mb-0 group',
        className
      )}
    >
      {/* Thumbnail */}
      <Link
        href={`/products/${product.slug}`}
        className="w-20 h-20 shrink-0 relative border border-surface-border bg-surface-gray overflow-hidden block"
      >
        <Image
          src={image}
          alt={product.title}
          fill
          sizes="80px"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <Link href={`/products/${product.slug}`} className="block">
          <h4 className="text-xs sm:text-[13px] font-semibold text-dark hover:text-primary transition-colors line-clamp-1 mb-1">
            {product.title}
          </h4>
        </Link>

        {/* Price Box */}
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-sm font-bold text-primary">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-xs text-dark-light line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Ratings & Reviews */}
        <div className="flex items-center gap-1.5 text-[10px] text-dark-light">
          <RatingStars rating={product.rating} size={11} />
          <span>({product.reviewCount})</span>
        </div>
      </div>
    </div>
  );
};
