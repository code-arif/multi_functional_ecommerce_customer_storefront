'use client';

import * as React from 'react';
import Image from 'next/image';
import { CustomerReview, ReviewMediaItem } from '@/types/review';
import { RatingStars } from '@/components/ui';
import {
  ShieldCheck,
  ThumbsUp,
  ThumbsDown,
  Store,
  Calendar,
  Layers,
  Sparkles,
  Play,
  Maximize2,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReviewsStore } from '@/store/reviews-store';
import { useAuthStore } from '@/store/auth-store';
import { reviewApi } from '@/lib/api/modules/review.api';

interface ReviewCardProps {
  review: CustomerReview;
  onOpenLightbox?: (item: ReviewMediaItem, review: CustomerReview) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review, onOpenLightbox }) => {
  const voteReview = useReviewsStore((state) => state.voteReview);
  const token = useAuthStore((state) => state.token);

  // Live reviews are API records, so keep the vote count local after the call.
  const [helpfulCount, setHelpfulCount] = React.useState<number>(review.helpfulVotes);
  const [hasVoted, setHasVoted] = React.useState<boolean>(review.userVoted === 'helpful');

  // Generate deterministic pastel color for user initials
  const initials = review.userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleVote = async (type: 'helpful' | 'unhelpful') => {
    if (!token) {
      voteReview(review.id, type);
      return;
    }

    try {
      const res = await reviewApi.vote(review.id, type === 'helpful', token);
      setHasVoted(type === 'helpful' && res.data.action !== 'unvoted');
      setHelpfulCount(Number(res.data.count ?? helpfulCount));
    } catch {
      /* a failed vote must not break the list */
    }
  };

  return (
    <div className="p-5 bg-surface border border-surface-border shadow-xs hover:border-surface-border/80 transition-all space-y-3.5">
      {/* 1. Header: User Info, Verified Badge, Rating & Date */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {/* Avatar / Initials */}
          <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs shrink-0">
            {initials}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-xs text-dark">{review.userName}</span>

              {review.isVerifiedPurchase && (
                <span
                  title="This customer bought this product and the order was delivered"
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-2xs"
                >
                  <ShieldCheck size={11} className="text-emerald-600" />
                  <span>Verified Purchase</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <RatingStars rating={review.rating} size={13} />
              <span className="text-[11px] text-dark-light">
                {review.date} {review.relativeTime && `• ${review.relativeTime}`}
              </span>
            </div>
          </div>
        </div>

        {/* Variant Info Pill */}
        {review.variantPurchased && (
          <div className="text-[11px] text-dark-light bg-surface-gray px-2.5 py-1 border border-surface-border rounded-2xs self-start shrink-0 flex items-center gap-1">
            <Layers size={11} className="text-primary" />
            <span>Variation: <strong>{review.variantPurchased}</strong></span>
          </div>
        )}
      </div>

      {/* 2. Sub-Ratings (Quality, Service, Delivery) */}
      {review.subRatings && (
        <div className="flex items-center gap-3 text-[10px] text-dark-light flex-wrap bg-surface-gray/50 px-2.5 py-1.5 border border-surface-border/50 rounded-2xs">
          <span>
            Quality: <strong className="text-dark">{review.subRatings.quality || review.rating}/5</strong>
          </span>
          <span>•</span>
          <span>
            Seller Service: <strong className="text-dark">{review.subRatings.service || review.rating}/5</strong>
          </span>
          <span>•</span>
          <span>
            Delivery: <strong className="text-dark">{review.subRatings.delivery || review.rating}/5</strong>
          </span>
        </div>
      )}

      {/* 3. Review Title & Content Body */}
      <div className="space-y-1.5 text-xs text-dark-muted leading-relaxed">
        {review.title && (
          <h5 className="font-bold text-xs text-dark text-balance">{review.title}</h5>
        )}
        <p className="whitespace-pre-line">{review.comment}</p>
      </div>

      {/* 4. Customer Uploaded Media (Photos & Videos) */}
      {review.media && review.media.length > 0 && (
        <div className="pt-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            {review.media.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => onOpenLightbox?.(item, review)}
                className="group relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xs overflow-hidden border border-surface-border bg-surface-gray focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
                title={item.caption || 'Click to view photo'}
              >
                <Image
                  src={item.url}
                  alt={item.caption || 'Review attachment'}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="96px"
                />

                {item.type === 'video' ? (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white">
                    <Play size={18} className="fill-white" />
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white">
                    <Maximize2 size={15} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 5. Official Seller Response Box (Daraz Style) */}
      {review.sellerReply && (
        <div className="mt-3 p-3.5 bg-primary-light/40 border-l-4 border-primary border-surface-border text-xs space-y-1 rounded-r-2xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-primary flex items-center gap-1.5">
              <Store size={13} />
              <span>Response from Seller — {review.sellerReply.vendorName}</span>
            </span>
            <span className="text-[10px] text-dark-light">
              {review.sellerReply.replyDate}
            </span>
          </div>
          <p className="text-[11px] text-dark-muted italic">
            &ldquo;{review.sellerReply.comment}&rdquo;
          </p>
        </div>
      )}

      {/* 6. Footer: Helpful Reactions */}
      <div className="pt-2 border-t border-surface-border flex items-center justify-between text-xs text-dark-light">
        <span className="text-[11px]">Was this review helpful?</span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleVote('helpful')}
            className={cn(
              'px-2.5 py-1 text-[11px] font-semibold border rounded-2xs flex items-center gap-1.5 transition-colors',
              hasVoted
                ? 'bg-primary text-white border-primary shadow-2xs'
                : 'hover:bg-surface-gray border-surface-border text-dark-muted'
            )}
            title="Mark as helpful"
          >
            <ThumbsUp size={12} className={cn(hasVoted && 'fill-white')} />
            <span>Helpful ({helpfulCount})</span>
          </button>

          <button
            type="button"
            onClick={() => handleVote('unhelpful')}
            className={cn(
              'px-2 py-1 text-[11px] font-semibold border rounded-2xs flex items-center gap-1 transition-colors',
              review.userVoted === 'unhelpful'
                ? 'bg-dark text-white border-dark'
                : 'hover:bg-surface-gray border-surface-border text-dark-muted'
            )}
            title="Mark as not helpful"
          >
            <ThumbsDown size={12} className={cn(review.userVoted === 'unhelpful' && 'fill-white')} />
            {review.unhelpfulVotes > 0 && <span>({review.unhelpfulVotes})</span>}
          </button>
        </div>
      </div>
    </div>
  );
};
