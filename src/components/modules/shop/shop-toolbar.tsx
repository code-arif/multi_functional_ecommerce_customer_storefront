'use client';

import * as React from 'react';
import { LayoutGrid, List, SlidersHorizontal, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DropdownSelect } from '@/components/ui';

export interface ShopToolbarProps {
  loadedCount?: number;
  totalResults?: number | null;
  currentPage?: number;
  pageSize?: number;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  sortBy: string;
  onSortByChange: (sort: string) => void;
  sortOptions?: Array<{ label: string; value: string }>;
  searchInput?: string;
  onSearchInputChange?: (val: string) => void;
  onSearchSubmit?: (e: React.FormEvent) => void;
  onClearSearch?: () => void;
  activeFilterCount?: number;
  onOpenMobileFilters: () => void;
}

const DEFAULT_SORT_OPTIONS = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Newest Arrivals', value: 'newest' },
];

export const ShopToolbar: React.FC<ShopToolbarProps> = ({
  loadedCount = 0,
  totalResults,
  currentPage,
  pageSize,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortByChange,
  sortOptions = DEFAULT_SORT_OPTIONS,
  searchInput = '',
  onSearchInputChange,
  onSearchSubmit,
  onClearSearch,
  activeFilterCount = 0,
  onOpenMobileFilters,
}) => {
  const isLegacyPageMode =
    typeof currentPage === 'number' && typeof pageSize === 'number' && typeof totalResults === 'number';
  const startItem = isLegacyPageMode && totalResults > 0 ? (currentPage - 1) * pageSize + 1 : loadedCount > 0 ? 1 : 0;
  const endItem = isLegacyPageMode ? Math.min(totalResults, currentPage * pageSize) : loadedCount;

  return (
    <div className="bg-surface p-4 border border-surface-border mb-5 flex flex-wrap items-center justify-between gap-3 text-xs">
      {/* Left: Mobile Filter Toggle, View Mode & Count */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-surface-gray border border-surface-border text-dark font-bold uppercase hover:bg-primary hover:text-white transition-colors"
        >
          <SlidersHorizontal size={14} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 bg-primary text-white rounded-full text-[10px]">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Grid / List View Switcher */}
        <div className="hidden sm:flex items-center border border-surface-border divide-x divide-surface-border">
          <button
            type="button"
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
            type="button"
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

        {/* Dynamic Loaded Count */}
        <div className="text-dark-light">
          {typeof totalResults === 'number' ? (
            <>
              Showing <span className="font-bold text-dark">{startItem}–{endItem}</span> of{' '}
              <span className="font-bold text-dark">{totalResults.toLocaleString()}</span> products
            </>
          ) : (
            <>
              Loaded <span className="font-bold text-dark">{loadedCount}</span> products
            </>
          )}
        </div>
      </div>

      {/* Right: Quick Search (when enabled) + Sort */}
      <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
        {onSearchSubmit && onSearchInputChange && (
          <form onSubmit={onSearchSubmit} className="relative flex-1 sm:flex-initial">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              placeholder="Filter catalog by keyword or SKU..."
              className="h-9 pl-8 pr-7 w-full sm:w-56 bg-surface-gray border border-surface-border text-xs text-dark focus:outline-none focus:border-primary"
            />
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-dark-light"
            />
            {searchInput && onClearSearch && (
              <button
                type="button"
                onClick={onClearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-dark-light hover:text-primary"
                aria-label="Clear keyword filter"
              >
                <X size={13} />
              </button>
            )}
          </form>
        )}

        <div className="flex items-center gap-2">
          <label className="text-dark font-semibold uppercase text-[11px] shrink-0 hidden md:inline">
            Sort:
          </label>
          <DropdownSelect
            value={sortBy}
            onChange={onSortByChange}
            options={sortOptions}
            triggerClassName="h-9 px-3 w-44 bg-surface-gray border border-surface-border text-xs font-medium text-dark rounded-none"
            contentClassName="min-w-[190px]"
            ariaLabel="Sort products"
          />
        </div>
      </div>
    </div>
  );
};
