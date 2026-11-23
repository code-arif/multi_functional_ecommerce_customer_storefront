'use client';

import * as React from 'react';
import { Camera, Check, Filter, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ReviewFilterType =
  | 'all'
  | 'media'
  | 'verified'
  | 'star-5'
  | 'star-4'
  | 'star-3'
  | 'star-2'
  | 'star-1';

export type ReviewSortType = 'helpful' | 'newest' | 'highest' | 'lowest';

interface ReviewFilterBarProps {
  currentFilter: ReviewFilterType;
  onFilterChange: (filter: ReviewFilterType) => void;
  currentSort: ReviewSortType;
  onSortChange: (sort: ReviewSortType) => void;
  totalCount: number;
  mediaCount: number;
  starCounts: Record<number, number>;
}

export const ReviewFilterBar: React.FC<ReviewFilterBarProps> = ({
  currentFilter,
  onFilterChange,
  currentSort,
  onSortChange,
  totalCount,
  mediaCount,
  starCounts,
}) => {
  const filterPills: { id: ReviewFilterType; label: string; count?: number; icon?: React.ReactNode }[] = [
    { id: 'all', label: 'All Reviews', count: totalCount },
    {
      id: 'media',
      label: 'With Photos/Videos',
      count: mediaCount,
      icon: <Camera size={12} className="inline mr-1" />,
    },
    { id: 'verified', label: 'Verified Buyers Only' },
    { id: 'star-5', label: '5 Stars ★', count: starCounts[5] || 0 },
    { id: 'star-4', label: '4 Stars ★', count: starCounts[4] || 0 },
    { id: 'star-3', label: '3 Stars ★', count: starCounts[3] || 0 },
    { id: 'star-2', label: '2 Stars ★', count: starCounts[2] || 0 },
    { id: 'star-1', label: '1 Star ★', count: starCounts[1] || 0 },
  ];

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-3 border-y border-surface-border">
      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-bold uppercase tracking-wider text-dark-muted flex items-center gap-1 mr-1">
          <Filter size={12} />
          <span>Filter:</span>
        </span>

        {filterPills.map((pill) => {
          const isActive = currentFilter === pill.id;

          return (
            <button
              type="button"
              key={pill.id}
              onClick={() => onFilterChange(pill.id)}
              className={cn(
                'px-2.5 py-1 text-xs font-semibold rounded-xs border transition-colors flex items-center gap-1',
                isActive
                  ? 'bg-primary text-white border-primary shadow-2xs'
                  : 'bg-surface border-surface-border text-dark-muted hover:text-dark hover:border-dark-muted'
              )}
            >
              {pill.icon}
              <span>{pill.label}</span>
              {pill.count !== undefined && (
                <span
                  className={cn(
                    'text-[10px] px-1 rounded-full ml-0.5',
                    isActive ? 'bg-white/20 text-white' : 'bg-surface-gray text-dark-light'
                  )}
                >
                  {pill.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sort Dropdown */}
      <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
        <span className="text-xs text-dark-light flex items-center gap-1 whitespace-nowrap">
          <ArrowUpDown size={12} />
          <span>Sort by:</span>
        </span>
        <select
          value={currentSort}
          onChange={(e) => onSortChange(e.target.value as ReviewSortType)}
          className="h-8 px-2.5 text-xs bg-surface border border-surface-border text-dark font-medium focus:border-primary focus:outline-none"
        >
          <option value="helpful">Most Helpful</option>
          <option value="newest">Recent / Newest First</option>
          <option value="highest">Highest Rating (5★ to 1★)</option>
          <option value="lowest">Lowest Rating (1★ to 5★)</option>
        </select>
      </div>
    </div>
  );
};
