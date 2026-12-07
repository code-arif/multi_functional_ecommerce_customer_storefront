'use client';

import * as React from 'react';
import { RatingStars } from '@/components/ui';
import { ReviewStats } from '@/types/review';
import { Edit3, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReviewStatsSummaryProps {
  stats: ReviewStats;
  productTitle: string;
  onWriteReview: () => void;
  activeStarFilter?: number | null;
  onFilterByStar?: (star: number | null) => void;
  /** Only customers who received the product may review it. */
  canWriteReview?: boolean;
  writeBlockedReason?: string;
}

export const ReviewStatsSummary: React.FC<ReviewStatsSummaryProps> = ({
  stats,
  productTitle,
  onWriteReview,
  activeStarFilter,
  onFilterByStar,
  canWriteReview = true,
  writeBlockedReason,
}) => {
  const starsList: (1 | 2 | 3 | 4 | 5)[] = [5, 4, 3, 2, 1];

  return (
    <div className="p-5 sm:p-6 bg-surface-gray border border-surface-border">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Column: Big Score & Sub-ratings */}
        <div className="md:col-span-4 flex flex-col items-start sm:border-r sm:border-surface-border sm:pr-6 space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-black text-dark tracking-tight">
              {stats.averageRating.toFixed(1)}
            </span>
            <span className="text-sm font-semibold text-dark-light">/ 5.0</span>
          </div>

          <div className="space-y-1">
            <RatingStars rating={stats.averageRating} size={18} />
            <p className="text-xs text-dark-light">
              Based on <strong className="text-dark">{stats.totalRatings}</strong> ratings &{' '}
              <strong className="text-dark">{stats.totalReviews}</strong> verified reviews
            </p>
          </div>

          {/* Sub-ratings Breakdown (Daraz Standard) */}
          <div className="w-full pt-2 border-t border-surface-border space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-dark-muted">
              <span>Product Quality</span>
              <span className="font-bold text-dark">{stats.subRatings.quality.toFixed(1)} / 5</span>
            </div>
            <div className="flex items-center justify-between text-dark-muted">
              <span>Seller Service</span>
              <span className="font-bold text-dark">{stats.subRatings.service.toFixed(1)} / 5</span>
            </div>
            <div className="flex items-center justify-between text-dark-muted">
              <span>Delivery Speed</span>
              <span className="font-bold text-dark">{stats.subRatings.delivery.toFixed(1)} / 5</span>
            </div>
          </div>
        </div>

        {/* Middle Column: Star Breakdown Bars */}
        <div className="md:col-span-5 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-dark">
              Rating Breakdown
            </span>
            {activeStarFilter && (
              <button
                type="button"
                onClick={() => onFilterByStar?.(null)}
                className="text-[11px] text-primary hover:underline font-semibold"
              >
                Clear filter
              </button>
            )}
          </div>

          {starsList.map((star) => {
            const count = stats.ratingDistribution[star] || 0;
            const percentage = stats.totalReviews > 0 ? Math.round((count / stats.totalReviews) * 100) : 0;
            const isSelected = activeStarFilter === star;

            return (
              <button
                type="button"
                key={star}
                onClick={() => onFilterByStar?.(isSelected ? null : star)}
                className={cn(
                  'w-full flex items-center gap-2.5 text-xs py-1 px-1.5 transition-colors rounded text-left group',
                  isSelected
                    ? 'bg-primary/10 text-primary font-bold'
                    : 'hover:bg-surface text-dark-muted hover:text-dark'
                )}
                title={`Filter by ${star} Stars`}
              >
                <span className="w-10 text-[11px] font-semibold shrink-0 group-hover:text-primary">
                  {star} Star
                </span>

                <div className="flex-1 h-2 bg-surface-border rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full transition-all duration-500 rounded-full',
                      isSelected ? 'bg-primary' : 'bg-accent'
                    )}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="w-14 text-right text-[11px] text-dark-light shrink-0 font-medium">
                  {count} ({percentage}%)
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Write a Review CTA */}
        <div className="md:col-span-3 flex flex-col items-center sm:items-start md:items-center text-center sm:text-left md:text-center justify-center p-4 bg-surface border border-surface-border shadow-2xs space-y-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <Sparkles size={18} />
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase text-dark">Review This Product</h4>
            <p className="text-[11px] text-dark-light mt-0.5">
              Share real photos & feedback with thousands of buyers.
            </p>
          </div>

          <button
            type="button"
            onClick={onWriteReview}
            disabled={!canWriteReview}
            title={!canWriteReview ? writeBlockedReason : undefined}
            className="sqr-btn !py-2 !px-4 text-xs flex items-center gap-1.5 w-full justify-center shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Edit3 size={14} />
            <span>Write a Review</span>
          </button>

          {!canWriteReview && writeBlockedReason && (
            <p className="text-[10px] text-dark-light text-center leading-snug">
              {writeBlockedReason}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
