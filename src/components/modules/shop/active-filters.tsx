'use client';

import * as React from 'react';
import { X, RotateCcw } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export interface ActiveFiltersProps {
  selectedCategory?: string;
  selectedSubCategory?: string;
  selectedVendor?: string;
  priceRange: [number, number];
  searchQuery?: string;
  onRemoveCategory: () => void;
  onRemoveSubCategory: () => void;
  onRemoveVendor: () => void;
  onResetPrice: () => void;
  onRemoveSearch: () => void;
  onClearAll: () => void;
}

export const ActiveFilters: React.FC<ActiveFiltersProps> = ({
  selectedCategory,
  selectedSubCategory,
  selectedVendor,
  priceRange,
  searchQuery,
  onRemoveCategory,
  onRemoveSubCategory,
  onRemoveVendor,
  onResetPrice,
  onRemoveSearch,
  onClearAll,
}) => {
  const isDefaultPrice = priceRange[0] === 0 && priceRange[1] === 1500;
  const hasFilters =
    Boolean(selectedCategory) ||
    Boolean(selectedSubCategory) ||
    Boolean(selectedVendor) ||
    Boolean(searchQuery) ||
    !isDefaultPrice;

  if (!hasFilters) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-surface-gray border border-surface-border text-xs">
      <span className="font-bold text-dark uppercase text-[10px]">Active Filters:</span>

      {searchQuery && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark rounded-none">
          <span>Search: &ldquo;{searchQuery}&rdquo;</span>
          <button onClick={onRemoveSearch} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedCategory && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark rounded-none">
          <span className="capitalize">Category: {selectedCategory}</span>
          <button onClick={onRemoveCategory} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedSubCategory && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark rounded-none">
          <span className="capitalize">Sub: {selectedSubCategory}</span>
          <button onClick={onRemoveSubCategory} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {selectedVendor && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark rounded-none">
          <span className="capitalize">Vendor: {selectedVendor}</span>
          <button onClick={onRemoveVendor} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      {!isDefaultPrice && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark rounded-none">
          <span>
            Price: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
          </span>
          <button onClick={onResetPrice} className="hover:text-primary">
            <X size={12} />
          </button>
        </span>
      )}

      <button
        onClick={onClearAll}
        className="ml-auto flex items-center gap-1 text-[11px] font-bold uppercase text-primary hover:underline focus:outline-none"
      >
        <RotateCcw size={11} />
        <span>Clear All</span>
      </button>
    </div>
  );
};
