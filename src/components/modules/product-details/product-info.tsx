'use client';

import * as React from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { RatingStars, QuantityInput, Badge, Button } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cart-store';
import { useChatStore } from '@/store/chat-store';
import { VoucherStrip } from '@/components/modules/voucher';
import { DeliveryOptionsWidget } from './delivery-options-widget';
import { VendorScorecardWidget } from '@/components/modules/vendor';
import {
  ShieldCheck,
  Heart,
  RefreshCw,
  ShoppingBag,
  Check,
  Facebook,
  Twitter,
  Share2,
  Store,
  MessageSquare,
} from 'lucide-react';

export interface ProductInfoProps {
  product: Product;
}

export const ProductInfo: React.FC<ProductInfoProps> = ({ product }) => {
  const [quantity, setQuantity] = React.useState(1);
  const [selectedColor, setSelectedColor] = React.useState('Black');
  const [selectedSize, setSelectedSize] = React.useState('Standard');
  const [addedNotice, setAddedNotice] = React.useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const openWidget = useChatStore((state) => state.openWidget);

  const handleStartChat = () => {
    openWidget(product.vendor.id, {
      id: product.id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      image: product.images[0] || '/images/product/1.jpg',
    });
  };

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  const colors = ['Black', 'Silver', 'Space Gray'];
  const sizes = ['Standard', 'Pro Edition', 'Enterprise'];

  return (
    <div className="space-y-6">
      {/* Title & Top Badges */}
      <div className="space-y-2 border-b border-surface-border pb-4">
        <div className="flex items-center gap-2">
          <Badge variant={product.inStock ? 'success' : 'dark'}>
            {product.inStock ? 'In Stock' : 'Out of Stock'}
          </Badge>
          <span className="text-xs text-dark-light">SKU: {product.sku}</span>
          <span className="text-surface-border">|</span>
          <span className="text-xs text-dark-light uppercase font-semibold">
            {product.category}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-dark leading-tight">
          {product.title}
        </h1>

        {/* Ratings, Reviews & Questions */}
        <div className="flex items-center gap-3 pt-1 flex-wrap">
          <RatingStars rating={product.rating} showNumber size={16} />
          <a
            href="#product-tabs"
            className="text-xs text-dark-light hover:text-primary transition-colors underline-offset-2 hover:underline"
          >
            ({product.reviewCount} customer reviews)
          </a>
          <span className="text-surface-border">|</span>
          <a
            href="#questions-answers"
            className="text-xs text-primary hover:underline font-semibold flex items-center gap-1"
          >
            <span>Questions & Answers</span>
          </a>
        </div>
      </div>

      {/* Price Section */}
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-extrabold text-primary">
          {formatPrice(product.price)}
        </span>
        {product.oldPrice && (
          <span className="text-base text-dark-light line-through font-normal">
            {formatPrice(product.oldPrice)}
          </span>
        )}
        {product.discountPercentage && (
          <span className="text-xs font-bold text-white bg-primary px-2 py-0.5 uppercase">
            Save {product.discountPercentage}%
          </span>
        )}
      </div>

      {/* Short Description */}
      <p className="text-xs sm:text-sm text-dark-muted leading-relaxed">
        {product.shortDescription || product.description}
      </p>

      {/* Store & Platform Vouchers Strip */}
      <VoucherStrip
        vendorId={product.vendor.id}
        vendorName={product.vendor.name}
      />

      {/* Multi-Vendor Seller Attribution & Performance Scorecard (Daraz Style) */}
      <VendorScorecardWidget vendor={product.vendor} />

      {/* Variation Selectors */}
      <div className="space-y-4 pt-2 border-t border-surface-border">
        {/* Color Swatch */}
        <div>
          <label className="text-xs font-bold uppercase text-dark block mb-2">
            Color: <span className="text-dark-light font-normal">{selectedColor}</span>
          </label>
          <div className="flex gap-2">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`px-3 py-1.5 text-xs border font-medium uppercase transition-all ${
                  selectedColor === color
                    ? 'border-primary text-primary bg-primary-light font-bold'
                    : 'border-surface-border text-dark hover:border-dark'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>

        {/* Edition / Size */}
        <div>
          <label className="text-xs font-bold uppercase text-dark block mb-2">
            Variant: <span className="text-dark-light font-normal">{selectedSize}</span>
          </label>
          <div className="flex gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`px-3 py-1.5 text-xs border font-medium uppercase transition-all ${
                  selectedSize === size
                    ? 'border-primary text-primary bg-primary-light font-bold'
                    : 'border-surface-border text-dark hover:border-dark'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quantity & Add to Cart Action */}
      <div className="pt-2 flex flex-wrap items-center gap-4">
        <QuantityInput value={quantity} onChange={setQuantity} />

        <Button
          variant="primary"
          onClick={handleAddToCart}
          disabled={!product.inStock}
          className="h-10 px-8 flex items-center gap-2"
        >
          {addedNotice ? (
            <>
              <Check size={16} />
              <span>Added to Cart!</span>
            </>
          ) : (
            <>
              <ShoppingBag size={16} />
              <span>Add to Cart</span>
            </>
          )}
        </Button>
      </div>

      {/* Delivery Destination, Live Shipping Options & Service Guarantees (Daraz Style) */}
      <DeliveryOptionsWidget product={product} />

      {/* Secondary Actions (Wishlist & Compare) */}
      <div className="flex items-center gap-6 pt-2 text-xs text-dark-muted border-t border-surface-border">
        <button className="flex items-center gap-1.5 hover:text-primary transition-colors focus:outline-none">
          <Heart size={14} />
          <span>Add to Wishlist</span>
        </button>
        <button className="flex items-center gap-1.5 hover:text-primary transition-colors focus:outline-none">
          <RefreshCw size={14} />
          <span>Compare Product</span>
        </button>
      </div>

      {/* Social Sharing */}
      <div className="flex items-center gap-3 pt-2 text-xs text-dark-light">
        <span className="font-semibold uppercase text-[10px] text-dark">Share:</span>
        <div className="flex items-center gap-2">
          <a
            href="#"
            className="w-7 h-7 rounded-full bg-surface-gray hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
          >
            <Facebook size={12} />
          </a>
          <a
            href="#"
            className="w-7 h-7 rounded-full bg-surface-gray hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
          >
            <Twitter size={12} />
          </a>
          <a
            href="#"
            className="w-7 h-7 rounded-full bg-surface-gray hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
          >
            <Share2 size={12} />
          </a>
        </div>
      </div>
    </div>
  );
};
