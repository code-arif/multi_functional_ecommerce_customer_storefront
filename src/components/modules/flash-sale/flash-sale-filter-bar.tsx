'use client';

import * as React from 'react';
import { SlidersHorizontal, ArrowUpDown, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FlashSaleFilterBarProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  selectedDiscount: string;
  onSelectDiscount: (discount: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  totalDeals: number;
}

export const FlashSaleFilterBar: React.FC<FlashSaleFilterBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedDiscount,
  onSelectDiscount,
  sortBy,
  onSortChange,
  totalDeals,
}) => {
  return (
    <div className="bg-surface p-4 border border-surface-border shadow-xs space-y-4">
      {/* Category Pills Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        <span className="text-[11px] font-bold uppercase text-dark-light shrink-0 mr-1 flex items-center gap-1">
          <Filter size={13} />
          <span>Category:</span>
        </span>

        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={cn(
                'px-3 py-1.5 text-xs font-semibold rounded-2xs whitespace-nowrap transition-colors shrink-0 cursor-pointer',
                isSelected
                  ? 'bg-primary text-white shadow-2xs'
                  : 'bg-surface-gray text-dark hover:bg-surface-border'
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Second Row: Discount Level & Sort Option */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-surface-border text-xs">
        {/* Discount filter tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-dark-light font-medium text-[11px]">Minimum Discount:</span>
          {[
            { id: 'all', label: 'All Discounts' },
            { id: '15', label: '15% Off+' },
            { id: '25', label: '25% Off+' },
            { id: '40', label: '40% Off+' },
          ].map((d) => (
            <button
              key={d.id}
              onClick={() => onSelectDiscount(d.id)}
              className={cn(
                'px-2.5 py-1 text-[11px] font-bold border transition-colors rounded-2xs cursor-pointer',
                selectedDiscount === d.id
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-surface-border text-dark-light hover:text-dark'
              )}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Sort and Count */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="text-dark-light text-[11px]">
            Showing <strong className="text-dark">{totalDeals}</strong> active deals
          </span>

          <div className="flex items-center gap-1.5 border border-surface-border px-2.5 py-1 bg-surface-gray rounded-2xs">
            <ArrowUpDown size={12} className="text-dark-light" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-transparent text-xs font-bold text-dark focus:outline-none cursor-pointer"
            >
              <option value="discount-desc">Biggest Discount %</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
