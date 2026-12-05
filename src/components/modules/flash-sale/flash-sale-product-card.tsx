'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { useCartStore } from '@/store/cart-store';
import { useUIStore } from '@/store/ui-store';
import { useQuickViewStore } from '@/store/quickview-store';
import { formatPrice, cn } from '@/lib/utils';
import {
  Star,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Eye,
  Flame,
  Check,
} from 'lucide-react';
import { notifyAlert } from '@/lib/sweetalert';

export interface FlashSaleProductCardProps {
  product: Product;
  claimedPercentage?: number;
  totalStock?: number;
}

export const FlashSaleProductCard: React.FC<FlashSaleProductCardProps> = ({
  product,
  claimedPercentage = 75,
  totalStock = 20,
}) => {
  const addItem = useCartStore((state) => state.addItem);
  const openMiniCart = useUIStore((state) => state.setMiniCartOpen);
  const openQuickView = useQuickViewStore((state) => state.openQuickView);
  const [isAdding, setIsAdding] = React.useState(false);

  // Compute discount and old price if not explicitly set
  const oldPrice = product.oldPrice || Math.round(product.price * 1.35 * 100) / 100;
  const discountPercent = product.discountPercentage || Math.round(((oldPrice - product.price) / oldPrice) * 100);
  const claimedCount = Math.round((claimedPercentage / 100) * totalStock);
  const remainingCount = Math.max(1, totalStock - claimedCount);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsAdding(true);
    addItem(product, 1);

    notifyAlert({
      title: 'Added to Cart!',
      text: `${product.title} has been added to your shopping cart at flash sale price!`,
      icon: 'success',
      timer: 2000,
    });

    setTimeout(() => {
      setIsAdding(false);
      openMiniCart(true);
    }, 400);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  return (
    <div className="group bg-surface border border-surface-border hover:border-primary transition-all duration-300 shadow-2xs hover:shadow-md flex flex-col justify-between overflow-hidden relative">
      {/* Top Discount Tag */}
      <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1 items-start">
        <span className="bg-primary text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-2xs shadow-xs tracking-tight flex items-center gap-1">
          <Zap size={11} className="fill-amber-300 text-amber-300" />
          <span>-{discountPercent}% OFF</span>
        </span>

        {claimedPercentage >= 80 && (
          <span className="bg-dark text-white text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-2xs flex items-center gap-1">
            <Flame size={10} className="text-amber-400 fill-amber-400" />
            <span>Almost Gone</span>
          </span>
        )}
      </div>

      {/* Floating Quick View button */}
      <button
        type="button"
        onClick={handleQuickView}
        title="Quick View"
        className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-surface/90 backdrop-blur-xs border border-surface-border flex items-center justify-center text-dark-light hover:text-primary hover:bg-surface transition-all opacity-0 group-hover:opacity-100 shadow-sm cursor-pointer"
      >
        <Eye size={15} />
      </button>

      {/* Product Image Section */}
      <Link
        href={`/products/${product.slug}`}
        className="block relative w-full pt-[100%] bg-surface-gray overflow-hidden border-b border-surface-border/50"
      >
        <Image
          src={product.images[0] || '/images/product/1.jpg'}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>

      {/* Details Section */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Vendor info */}
          <div className="flex items-center justify-between text-[11px] text-dark-light">
            <Link
              href={`/vendors/${product.vendor.slug}`}
              className="hover:text-primary transition-colors flex items-center gap-1 truncate max-w-[140px]"
            >
              <span>{product.vendor.name}</span>
              {product.vendor.verified && (
                <ShieldCheck size={12} className="text-primary fill-primary/20 shrink-0" />
              )}
            </Link>

            {/* Ratings */}
            <div className="flex items-center gap-1 text-[11px] font-bold text-dark shrink-0">
              <Star size={11} className="text-accent fill-accent" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-dark-light font-normal">({product.reviewCount})</span>
            </div>
          </div>

          {/* Product Title */}
          <h3 className="font-bold text-xs text-dark group-hover:text-primary transition-colors line-clamp-2 min-h-[32px] leading-snug">
            <Link href={`/products/${product.slug}`}>{product.title}</Link>
          </h3>
        </div>

        {/* Price & Claim Progress */}
        <div className="space-y-2.5 pt-1 border-t border-surface-border/60">
          {/* Price Row */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black text-primary tracking-tight">
              {formatPrice(product.price)}
            </span>
            <span className="text-xs text-dark-light line-through font-medium">
              {formatPrice(oldPrice)}
            </span>
          </div>

          {/* AliExpress/Daraz Style Claimed Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold">
              <span className="text-dark-muted">
                {claimedPercentage >= 80 ? (
                  <span className="text-red-600 font-extrabold flex items-center gap-1">
                    <Flame size={11} className="fill-red-500 text-red-500" />
                    Only {remainingCount} left!
                  </span>
                ) : (
                  <span>{claimedPercentage}% Claimed</span>
                )}
              </span>
              <span className="text-dark-light">{claimedCount}/{totalStock} sold</span>
            </div>

            <div className="w-full h-2 bg-surface-gray rounded-full overflow-hidden border border-surface-border">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  claimedPercentage >= 80
                    ? 'bg-gradient-to-r from-orange-500 to-red-600'
                    : 'bg-primary'
                )}
                style={{ width: `${claimedPercentage}%` }}
              />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className="sqr-btn w-full !py-2 text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-2xs group-hover:shadow-xs transition-all cursor-pointer"
          >
            {isAdding ? (
              <>
                <Check size={14} className="animate-bounce" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <ShoppingBag size={14} />
                <span>Snatch Deal</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
