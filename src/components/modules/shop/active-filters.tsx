'use client';

import * as React from 'react';
import { X, RotateCcw } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export interface ActiveFiltersProps {
  selectedCategory?: string;
  selectedSubCategory?: string;
  selectedBrands: string[];
  selectedVendors: string[];
  ownerType?: 'all' | 'platform' | 'vendor';
  priceBounds: [number, number];
  priceRange: [number, number];
  searchQuery?: string;
  minRating?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  featuredOnly?: boolean;
  newOnly?: boolean;
  bestsellerOnly?: boolean;
  hasVideoOnly?: boolean;
  productType?: 'simple' | 'variable';
  selectedTag?: string;
  onRemoveCategory: () => void;
  onRemoveSubCategory: () => void;
  onRemoveBrand: (slug: string) => void;
  onRemoveVendor: (slug: string) => void;
  onResetOwnerType: () => void;
  onResetPrice: () => void;
  onRemoveSearch: () => void;
  onResetRating: () => void;
  onClearFlag: (
    key: 'in_stock' | 'on_sale' | 'featured' | 'new' | 'bestseller' | 'has_video'
  ) => void;
  onResetType: () => void;
  onRemoveTag: () => void;
  onClearAll: () => void;
}

export const ActiveFilters: React.FC<ActiveFiltersProps> = ({
  selectedCategory,
  selectedSubCategory,
  selectedBrands,
  selectedVendors,
  ownerType = 'all',
  priceBounds,
  priceRange,
  searchQuery,
  minRating,
  inStockOnly,
  onSaleOnly,
  featuredOnly,
  newOnly,
  bestsellerOnly,
  hasVideoOnly,
  productType,
  selectedTag,
  onRemoveCategory,
  onRemoveSubCategory,
  onRemoveBrand,
  onRemoveVendor,
  onResetOwnerType,
  onResetPrice,
  onRemoveSearch,
  onResetRating,
  onClearFlag,
  onResetType,
  onRemoveTag,
  onClearAll,
}) => {
  const isDefaultPrice =
    priceRange[0] <= priceBounds[0] && priceRange[1] >= priceBounds[1];

  const hasFilters =
    Boolean(selectedCategory) ||
    Boolean(selectedSubCategory) ||
    selectedBrands.length > 0 ||
    selectedVendors.length > 0 ||
    ownerType !== 'all' ||
    Boolean(searchQuery) ||
    Boolean(minRating) ||
    Boolean(inStockOnly) ||
    Boolean(onSaleOnly) ||
    Boolean(featuredOnly) ||
    Boolean(newOnly) ||
    Boolean(bestsellerOnly) ||
    Boolean(hasVideoOnly) ||
    Boolean(productType) ||
    Boolean(selectedTag) ||
    !isDefaultPrice;

  if (!hasFilters) return null;

  const pillClass =
    'inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark rounded-none';

  return (
    <div className="flex flex-wrap items-center gap-2 mb-5 p-3 bg-surface-gray border border-surface-border text-xs">
      <span className="font-bold text-dark uppercase text-[10px]">Active Filters:</span>

      {searchQuery && (
        <span className={pillClass}>
          <span>Search: &ldquo;{searchQuery}&rdquo;</span>
          <button type="button" onClick={onRemoveSearch} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedCategory && (
        <span className={pillClass}>
          <span className="capitalize">Category: {selectedCategory.replace(/-/g, ' ')}</span>
          <button type="button" onClick={onRemoveCategory} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedSubCategory && (
        <span className={pillClass}>
          <span className="capitalize">Sub: {selectedSubCategory.replace(/-/g, ' ')}</span>
          <button type="button" onClick={onRemoveSubCategory} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedBrands.map((brand) => (
        <span key={brand} className={pillClass}>
          <span className="capitalize">Brand: {brand.replace(/-/g, ' ')}</span>
          <button type="button" onClick={() => onRemoveBrand(brand)} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      ))}

      {ownerType !== 'all' && (
        <span className={pillClass}>
          <span className="capitalize">
            Store: {ownerType === 'platform' ? 'Official Store' : 'Verified Vendors'}
          </span>
          <button type="button" onClick={onResetOwnerType} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedVendors.map((vendor) => (
        <span key={vendor} className={pillClass}>
          <span className="capitalize">Seller: {vendor.replace(/-/g, ' ')}</span>
          <button type="button" onClick={() => onRemoveVendor(vendor)} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      ))}

      {!isDefaultPrice && (
        <span className={pillClass}>
          <span>
            Price: {formatPrice(priceRange[0])} – {formatPrice(priceRange[1])}
          </span>
          <button type="button" onClick={onResetPrice} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {minRating && (
        <span className={pillClass}>
          <span>Rating: {minRating}★ &amp; up</span>
          <button type="button" onClick={onResetRating} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {inStockOnly && (
        <span className={pillClass}>
          <span>In Stock</span>
          <button type="button" onClick={() => onClearFlag('in_stock')} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {onSaleOnly && (
        <span className={pillClass}>
          <span>On Sale</span>
          <button type="button" onClick={() => onClearFlag('on_sale')} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {featuredOnly && (
        <span className={pillClass}>
          <span>Featured</span>
          <button type="button" onClick={() => onClearFlag('featured')} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {newOnly && (
        <span className={pillClass}>
          <span>New Arrivals</span>
          <button type="button" onClick={() => onClearFlag('new')} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {bestsellerOnly && (
        <span className={pillClass}>
          <span>Bestsellers</span>
          <button type="button" onClick={() => onClearFlag('bestseller')} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {hasVideoOnly && (
        <span className={pillClass}>
          <span>With Video</span>
          <button type="button" onClick={() => onClearFlag('has_video')} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {productType && (
        <span className={pillClass}>
          <span className="capitalize">Type: {productType}</span>
          <button type="button" onClick={onResetType} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedTag && (
        <span className={pillClass}>
          <span>Tag: #{selectedTag}</span>
          <button type="button" onClick={onRemoveTag} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      <button
        type="button"
        onClick={onClearAll}
        className="ml-auto flex items-center gap-1 text-[11px] font-bold uppercase text-primary hover:underline focus:outline-none"
      >
        <RotateCcw size={11} />
        <span>Clear All</span>
      </button>
    </div>
  );
};
