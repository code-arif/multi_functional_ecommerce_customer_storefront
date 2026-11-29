'use client';

import * as React from 'react';
import Link from 'next/link';
import { Product, ProductVariation } from '@/types';
import { RatingStars, QuantityInput, Badge, Button } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCompareStore } from '@/store/compare-store';
import { VoucherStrip } from '@/components/modules/voucher';
import { DeliveryOptionsWidget } from './delivery-options-widget';
import { VendorScorecardWidget } from '@/components/modules/vendor';
import {
  Heart,
  RefreshCw,
  ShoppingBag,
  Check,
  Facebook,
  Twitter,
  Share2,
} from 'lucide-react';

export interface ProductInfoProps {
  product: Product;
  onVariantChange?: (variation: ProductVariation | null) => void;
}

export const ProductInfo: React.FC<ProductInfoProps> = ({
  product,
  onVariantChange,
}) => {
  const attributeGroups = React.useMemo(
    () => product.attributes || [],
    [product.attributes]
  );
  const variations = React.useMemo(
    () => product.variations || [],
    [product.variations]
  );

  // Pick initial attribute selection from the first in-stock variation (or first variation)
  const initialSelections = React.useMemo(() => {
    const initial: Record<string, string> = {};
    if (attributeGroups.length === 0) return initial;

    const preferredVariant =
      variations.find((v) => v.stock > 0) || variations[0];

    attributeGroups.forEach((group) => {
      const fromVariant = preferredVariant?.attributes?.[group.name];
      initial[group.name] = fromVariant || group.values[0]?.value || '';
    });

    return initial;
  }, [attributeGroups, variations]);

  const [quantity, setQuantity] = React.useState(1);
  const [selectedAttributes, setSelectedAttributes] =
    React.useState<Record<string, string>>(initialSelections);
  const [addedNotice, setAddedNotice] = React.useState(false);
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    setSelectedAttributes(initialSelections);
    setQuantity(1);
  }, [product.id, initialSelections]);

  // Match active variant from selected attributes
  const selectedVariation = React.useMemo<ProductVariation | null>(() => {
    if (variations.length === 0) return null;

    const selectedEntries = Object.entries(selectedAttributes).filter(
      ([, val]) => Boolean(val)
    );
    if (selectedEntries.length === 0) {
      return variations[0] || null;
    }

    return (
      variations.find((variant) =>
        selectedEntries.every(([attrName, attrVal]) => {
          if (variant.attributes && variant.attributes[attrName]) {
            return variant.attributes[attrName] === attrVal;
          }
          const lower = attrName.toLowerCase();
          if (lower === 'color') return variant.color === attrVal;
          if (lower === 'size' || lower === 'edition') return variant.size === attrVal;
          return false;
        })
      ) || null
    );
  }, [variations, selectedAttributes]);

  React.useEffect(() => {
    onVariantChange?.(selectedVariation);
  }, [selectedVariation, onVariantChange]);

  const addItem = useCartStore((state) => state.addItem);
  const { isInWishlist, toggleItem: toggleWishlist } = useWishlistStore();
  const {
    addItem: addToCompare,
    isInCompare,
    removeItem: removeFromCompare,
  } = useCompareStore();

  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  const showTempNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2200);
  };

  // Active display fields (adapting dynamically when a variant is selected)
  const activePrice = selectedVariation ? selectedVariation.price : product.price;
  const activeOldPrice = selectedVariation
    ? selectedVariation.oldPrice
    : product.oldPrice;
  const activeDiscount =
    activeOldPrice && activeOldPrice > activePrice
      ? Math.round(((activeOldPrice - activePrice) / activeOldPrice) * 100)
      : product.discountPercentage || 0;
  const activeSku = selectedVariation?.sku || product.sku;
  const activeInStock = selectedVariation
    ? selectedVariation.stock > 0
    : product.inStock;
  const activeStockCount = selectedVariation
    ? selectedVariation.stock
    : product.stockQuantity;

  const showRangeOnly =
    !selectedVariation &&
    product.type === 'variable' &&
    product.priceRange?.min != null &&
    product.priceRange?.max != null &&
    product.priceRange.max > product.priceRange.min;

  const handleAddToCart = () => {
    addItem(product, quantity, selectedVariation || undefined);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  const handleWishlistClick = () => {
    const wasWishlisted = wishlisted;
    if (toggleWishlist(product)) {
      showTempNotice(wasWishlisted ? 'Removed from Wishlist' : 'Added to Wishlist!');
    }
  };

  const handleCompareClick = () => {
    if (compared) {
      removeFromCompare(product.id);
      showTempNotice('Removed from Compare list.');
      return;
    }
    const res = addToCompare(product);
    showTempNotice(res.message);
  };

  const handleCopyShareLink = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      showTempNotice('Product link copied to clipboard!');
    } catch {
      showTempNotice('Copy link from your browser address bar.');
    }
  };

  const categoryHref = product.categorySlug
    ? `/categories/${encodeURIComponent(product.categorySlug)}`
    : `/shop?category=${encodeURIComponent(
        product.category.toLowerCase().replace(/[^a-z0-9]/g, '-')
      )}`;

  return (
    <div className="space-y-6">
      {/* Title & Top Badges */}
      <div className="space-y-2 border-b border-surface-border pb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={activeInStock ? 'success' : 'dark'}>
            {activeInStock ? 'In Stock' : 'Out of Stock'}
          </Badge>
          {activeSku && (
            <span className="text-xs text-dark-light">SKU: {activeSku}</span>
          )}
          <span className="text-surface-border">|</span>
          <Link
            href={categoryHref}
            className="text-xs text-dark-light hover:text-primary uppercase font-semibold transition-colors"
          >
            {product.category}
          </Link>
          {product.brandName && (
            <>
              <span className="text-surface-border">|</span>
              <span className="text-xs text-primary uppercase font-semibold">
                {product.brandName}
              </span>
            </>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-dark leading-tight">
          {product.title}
        </h1>

        {/* Ratings, Reviews & Questions */}
        <div className="flex items-center gap-3 pt-1 flex-wrap">
          <RatingStars rating={product.rating} showNumber size={16} />
          <Link
            href="?tab=reviews#product-tabs"
            className="text-xs text-dark-light hover:text-primary transition-colors underline-offset-2 hover:underline"
          >
            ({product.reviewCount} customer reviews)
          </Link>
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
      <div className="flex items-baseline gap-3 flex-wrap">
        <span className="text-3xl font-extrabold text-primary">
          {showRangeOnly
            ? `${formatPrice(product.priceRange!.min!)} – ${formatPrice(
                product.priceRange!.max!
              )}`
            : formatPrice(activePrice)}
        </span>
        {activeOldPrice && activeOldPrice > activePrice && (
          <span className="text-base text-dark-light line-through font-normal">
            {formatPrice(activeOldPrice)}
          </span>
        )}
        {activeDiscount > 0 && (
          <span className="text-xs font-bold text-white bg-primary px-2 py-0.5 uppercase">
            Save {activeDiscount}%
          </span>
        )}
        {activeInStock && activeStockCount > 0 && activeStockCount <= 10 && (
          <span className="text-xs font-semibold text-amber-600">
            Only {activeStockCount} left in stock
          </span>
        )}
      </div>

      {/* Short Description */}
      {(product.shortDescription || product.description) && (
        <p className="text-xs sm:text-sm text-dark-muted leading-relaxed">
          {product.shortDescription ||
            product.description.replace(/<[^>]+>/g, ' ').trim()}
        </p>
      )}

      {/* Store & Platform Vouchers Strip */}
      <VoucherStrip
        vendorId={product.vendor.id}
        vendorName={product.vendor.name}
      />

      {/* Multi-Vendor Seller Attribution & Performance Scorecard (Daraz Style) */}
      <VendorScorecardWidget vendor={product.vendor} />

      {/* Dynamic Variation Selectors (when product has attributes) */}
      {attributeGroups.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-surface-border">
          {attributeGroups.map((group) => {
            const currentVal = selectedAttributes[group.name] || '';
            return (
              <div key={group.id}>
                <label className="text-xs font-bold uppercase text-dark block mb-2">
                  {group.name}:{' '}
                  <span className="text-dark-light font-normal">{currentVal}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((valObj) => {
                    const isSelected = currentVal === valObj.value;
                    return (
                      <button
                        key={valObj.id}
                        type="button"
                        onClick={() =>
                          setSelectedAttributes((prev) => ({
                            ...prev,
                            [group.name]: valObj.value,
                          }))
                        }
                        className={`px-3 py-1.5 text-xs border font-medium uppercase transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'border-primary text-primary bg-primary-light font-bold'
                            : 'border-surface-border text-dark hover:border-dark'
                        }`}
                      >
                        {valObj.colorCode && (
                          <span
                            className="w-3 h-3 rounded-full border border-black/15 inline-block shrink-0"
                            style={{ backgroundColor: valObj.colorCode }}
                          />
                        )}
                        <span>{valObj.value}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quantity & Add to Cart Action */}
      <div className="pt-2 flex flex-wrap items-center gap-4">
        <QuantityInput value={quantity} onChange={setQuantity} />

        <Button
          variant="primary"
          onClick={handleAddToCart}
          disabled={!activeInStock}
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
              <span>{activeInStock ? 'Add to Cart' : 'Out of Stock'}</span>
            </>
          )}
        </Button>
      </div>

      {/* Delivery Destination, Live Shipping Options & Service Guarantees (Daraz Style) */}
      <DeliveryOptionsWidget
        product={{
          ...product,
          price: activePrice,
        }}
      />

      {/* Secondary Actions (Wishlist & Compare) */}
      <div className="space-y-2 pt-2 border-t border-surface-border">
        <div className="flex items-center gap-6 text-xs text-dark-muted">
          <button
            type="button"
            onClick={handleWishlistClick}
            className={`flex items-center gap-1.5 transition-colors focus:outline-none ${
              wishlisted ? 'text-primary font-semibold' : 'hover:text-primary'
            }`}
          >
            <Heart size={14} className={wishlisted ? 'fill-primary text-primary' : ''} />
            <span>{wishlisted ? 'In Wishlist' : 'Add to Wishlist'}</span>
          </button>
          <button
            type="button"
            onClick={handleCompareClick}
            className={`flex items-center gap-1.5 transition-colors focus:outline-none ${
              compared ? 'text-primary font-semibold' : 'hover:text-primary'
            }`}
          >
            <RefreshCw size={14} />
            <span>{compared ? 'In Compare List' : 'Compare Product'}</span>
          </button>
        </div>
        {actionNotice && (
          <p className="text-[11px] font-semibold text-primary">{actionNotice}</p>
        )}
      </div>

      {/* Social Sharing */}
      <div className="flex items-center gap-3 pt-2 text-xs text-dark-light">
        <span className="font-semibold uppercase text-[10px] text-dark">Share:</span>
        <div className="flex items-center gap-2">
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
              typeof window !== 'undefined' ? window.location.href : ''
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on Facebook"
            className="w-7 h-7 rounded-full bg-surface-gray hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
          >
            <Facebook size={12} />
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
              product.title
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on Twitter"
            className="w-7 h-7 rounded-full bg-surface-gray hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
          >
            <Twitter size={12} />
          </a>
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label="Copy share link"
            className="w-7 h-7 rounded-full bg-surface-gray hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
          >
            <Share2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};
