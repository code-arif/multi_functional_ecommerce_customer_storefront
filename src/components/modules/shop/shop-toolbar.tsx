'use client';

import * as React from 'react';
import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ShopToolbarProps {
  totalResults: number;
  currentPage: number;
  pageSize: number;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  sortBy: string;
  onSortByChange: (sort: string) => void;
  onOpenMobileFilters: () => void;
}

export const ShopToolbar: React.FC<ShopToolbarProps> = ({
  totalResults,
  currentPage,
  pageSize,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortByChange,
  onOpenMobileFilters,
}) => {
  const startItem = totalResults === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalResults, currentPage * pageSize);

  return (
    <div className="bg-surface p-4 border border-surface-border mb-6 flex flex-wrap items-center justify-between gap-4 text-xs">
      {/* Left: View Mode Toggle & Results Count */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Mobile Filter Toggle Button */}
        <button
          onClick={onOpenMobileFilters}
          className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-surface-gray border border-surface-border text-dark font-bold uppercase hover:bg-primary hover:text-white transition-colors"
        >
          <SlidersHorizontal size={14} />
          <span>Filters</span>
        </button>

        {/* View Mode Buttons (Grid vs List) */}
        <div className="hidden sm:flex items-center border border-surface-border divide-x divide-surface-border">
          <button
            onClick={() => onViewModeChange('grid')}
            className={cn(
              'p-2 transition-colors focus:outline-none',
              viewMode === 'grid'
                ? 'bg-primary text-white'
                : 'bg-surface text-dark-muted hover:text-primary hover:bg-surface-gray'
            )}
            title="Grid View"
            aria-label="Grid View"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={cn(
              'p-2 transition-colors focus:outline-none',
              viewMode === 'list'
                ? 'bg-primary text-white'
                : 'bg-surface text-dark-muted hover:text-primary hover:bg-surface-gray'
            )}
            title="List View"
            aria-label="List View"
          >
            <List size={16} />
          </button>
        </div>

        {/* Amount */}
        <div className="text-dark-light">
          Showing <span className="font-bold text-dark">{startItem}–{endItem}</span> of{' '}
          <span className="font-bold text-dark">{totalResults}</span> results
        </div>
      </div>

      {/* Right: Sort By Dropdown */}
      <div className="flex items-center gap-2">
        <label htmlFor="sortby" className="text-dark font-semibold uppercase text-[11px] shrink-0">
          Sort By:
        </label>
        <div className="relative">
          <select
            id="sortby"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="h-9 pl-3 pr-8 text-xs font-medium text-dark bg-surface-gray border border-surface-border focus:outline-none cursor-pointer appearance-none uppercase"
          >
            <option value="relevance">Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-dark-muted">
            <span className="text-[9px]">▼</span>
          </div>
        </div>
      </div>
    </div>
  );
};
