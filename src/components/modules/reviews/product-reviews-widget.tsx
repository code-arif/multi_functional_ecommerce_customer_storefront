'use client';

import * as React from 'react';
import { Product } from '@/types';
import { CustomerReview, ReviewMediaItem, ReviewStats } from '@/types/review';
import { useReviewsStore } from '@/store/reviews-store';
import { useAuthStore } from '@/store/auth-store';
import { reviewApi, mapReviewDto, mapReviewStatsDto } from '@/lib/api/modules/review.api';
import { ordersApi } from '@/lib/api/modules/orders.api';
import { ReviewStatsSummary } from './review-stats-summary';
import { ReviewMediaGallery } from './review-media-gallery';
import { ReviewFilterBar, ReviewFilterType, ReviewSortType } from './review-filter-bar';
import { ReviewCard } from './review-card';
import { ReviewMediaLightbox } from './review-media-lightbox';
import { WriteReviewModal } from './write-review-modal';
import { MessageSquare, Inbox, ChevronDown } from 'lucide-react';

interface ProductReviewsWidgetProps {
  product: Product;
}

export const ProductReviewsWidget: React.FC<ProductReviewsWidgetProps> = ({ product }) => {
  const [mounted, setMounted] = React.useState(false);
  const [isWriteModalOpen, setIsWriteModalOpen] = React.useState(false);

  // Lightbox state
  const [lightboxItem, setLightboxItem] = React.useState<ReviewMediaItem | null>(null);
  const [lightboxReview, setLightboxReview] = React.useState<CustomerReview | null>(null);

  // Filtering & Sorting
  const [currentFilter, setCurrentFilter] = React.useState<ReviewFilterType>('all');
  const [currentSort, setCurrentSort] = React.useState<ReviewSortType>('helpful');
  const [visibleCount, setVisibleCount] = React.useState<number>(5);

  const getReviewsForProduct = useReviewsStore((state) => state.getReviewsForProduct);
  const getReviewStats = useReviewsStore((state) => state.getReviewStats);
  const token = useAuthStore((state) => state.token);

  // Live reviews from the API; the seeded store is only a fallback for previews
  // (e.g. no backend running), so real data always wins when it exists.
  const [apiReviews, setApiReviews] = React.useState<CustomerReview[] | null>(null);
  const [apiStats, setApiStats] = React.useState<ReviewStats | null>(null);

  // A review may only be written against a delivered order that contains this product.
  const [reviewableOrder, setReviewableOrder] = React.useState<{
    uuid: string;
    orderNumber: string;
  } | null>(null);
  const [eligibilityResolved, setEligibilityResolved] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!product.slug) return;
    let cancelled = false;

    reviewApi
      .list(product.slug, { per_page: 50 })
      .then((res) => {
        if (!cancelled) setApiReviews((res.data ?? []).map(mapReviewDto));
      })
      .catch(() => {
        /* fall back to the seeded store */
      });

    reviewApi
      .stats(product.slug)
      .then((res) => {
        if (!cancelled && res?.data) setApiStats(mapReviewStatsDto(res.data));
      })
      .catch(() => {
        /* fall back to the seeded store */
      });

    return () => {
      cancelled = true;
    };
  }, [product.slug]);

  React.useEffect(() => {
    if (!token) {
      setReviewableOrder(null);
      setEligibilityResolved(true);
      return;
    }

    let cancelled = false;
    setEligibilityResolved(false);

    ordersApi
      .list(token)
      .then((res) => {
        if (cancelled) return;

        const sku = product.sku?.trim().toLowerCase();
        const match = (res.data ?? []).find(
          (order) =>
            order.status === 'delivered' &&
            (order.items ?? []).some((item) => {
              const itemSku = (item.product_sku ?? '').trim().toLowerCase();
              return (
                (sku && itemSku === sku) ||
                String(item.product_id) === String(product.id) ||
                item.product_name === product.title
              );
            })
        );

        setReviewableOrder(match ? { uuid: match.uuid, orderNumber: match.order_number } : null);
      })
      .catch(() => {
        if (!cancelled) setReviewableOrder(null);
      })
      .finally(() => {
        if (!cancelled) setEligibilityResolved(true);
      });

    return () => {
      cancelled = true;
    };
  }, [token, product.slug, product.sku, product.id, product.title]);

  const storeReviews = React.useMemo(() => getReviewsForProduct(product.id), [product.id, getReviewsForProduct]);
  const storeStats = React.useMemo(() => getReviewStats(product.id), [product.id, getReviewStats]);

  const reviews = apiReviews ?? storeReviews;
  const stats = apiStats ?? storeStats;

  const canWriteReview = Boolean(token) && Boolean(reviewableOrder);
  const writeBlockedReason = !token
    ? 'Sign in to review products you have received.'
    : eligibilityResolved
      ? 'Only customers with a delivered order for this product can review it.'
      : undefined;

  // Flatten media list for lightbox previous/next navigation
  const allMediaList = React.useMemo(() => {
    const list: { item: ReviewMediaItem; review: CustomerReview }[] = [];
    reviews.forEach((r) => {
      if (r.media && r.media.length > 0) {
        r.media.forEach((m) => {
          list.push({ item: m, review: r });
        });
      }
    });
    return list;
  }, [reviews]);

  // Filter logic
  const filteredReviews = React.useMemo(() => {
    return reviews.filter((r) => {
      if (currentFilter === 'media') {
        return !!(r.media && r.media.length > 0);
      }
      if (currentFilter === 'verified') {
        return r.isVerifiedPurchase;
      }
      if (currentFilter === 'star-5') return Math.round(r.rating) === 5;
      if (currentFilter === 'star-4') return Math.round(r.rating) === 4;
      if (currentFilter === 'star-3') return Math.round(r.rating) === 3;
      if (currentFilter === 'star-2') return Math.round(r.rating) === 2;
      if (currentFilter === 'star-1') return Math.round(r.rating) === 1;
      return true; // 'all'
    });
  }, [reviews, currentFilter]);

  // Sort logic
  const sortedReviews = React.useMemo(() => {
    const copy = [...filteredReviews];
    if (currentSort === 'helpful') {
      copy.sort((a, b) => b.helpfulVotes - a.helpfulVotes);
    } else if (currentSort === 'newest') {
      // In a real app we'd compare timestamp; here created date or id desc
      copy.sort((a, b) => b.id.localeCompare(a.id));
    } else if (currentSort === 'highest') {
      copy.sort((a, b) => b.rating - a.rating);
    } else if (currentSort === 'lowest') {
      copy.sort((a, b) => a.rating - b.rating);
    }
    return copy;
  }, [filteredReviews, currentSort]);

  const displayedReviews = sortedReviews.slice(0, visibleCount);
  const hasMore = sortedReviews.length > visibleCount;

  const handleOpenLightbox = (item: ReviewMediaItem, review: CustomerReview) => {
    setLightboxItem(item);
    setLightboxReview(review);
  };

  const handleStarFilterFromSummary = (star: number | null) => {
    if (star === null) {
      setCurrentFilter('all');
    } else {
      setCurrentFilter(`star-${star}` as ReviewFilterType);
    }
  };

  const activeStarNumber = currentFilter.startsWith('star-')
    ? Number(currentFilter.replace('star-', ''))
    : null;

  return (
    <div className="space-y-6">
      {/* 1. Review Summary Scorecard */}
      <ReviewStatsSummary
        stats={stats}
        productTitle={product.title}
        onWriteReview={() => {
          if (canWriteReview) setIsWriteModalOpen(true);
        }}
        activeStarFilter={activeStarNumber}
        onFilterByStar={handleStarFilterFromSummary}
        canWriteReview={canWriteReview}
        writeBlockedReason={writeBlockedReason}
      />

      {/* 2. Customer Uploaded Photos & Videos Strip */}
      {stats.mediaCount > 0 && (
        <ReviewMediaGallery
          reviews={reviews}
          onOpenLightbox={handleOpenLightbox}
        />
      )}

      {/* 3. Filter Pills and Sort Bar */}
      <ReviewFilterBar
        currentFilter={currentFilter}
        onFilterChange={setCurrentFilter}
        currentSort={currentSort}
        onSortChange={setCurrentSort}
        totalCount={reviews.length}
        mediaCount={stats.mediaCount}
        starCounts={stats.ratingDistribution}
      />

      {/* 4. Review Cards List */}
      <div className="space-y-4">
        {displayedReviews.length === 0 ? (
          <div className="p-8 text-center bg-surface-gray border border-surface-border space-y-2">
            <Inbox size={32} className="mx-auto text-dark-light" />
            <h5 className="font-bold text-xs uppercase text-dark">No reviews found</h5>
            <p className="text-[11px] text-dark-light">
              No customer reviews match your selected filter criteria. Try clearing the filter.
            </p>
            <button
              type="button"
              onClick={() => setCurrentFilter('all')}
              className="sqr-btn-outline !py-1 !px-3 text-xs mt-2"
            >
              Show All Reviews
            </button>
          </div>
        ) : (
          displayedReviews.map((rev) => (
            <ReviewCard
              key={rev.id}
              review={rev}
              onOpenLightbox={handleOpenLightbox}
            />
          ))
        )}
      </div>

      {/* 5. Load More Button */}
      {hasMore && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 5)}
            className="sqr-btn-outline !py-2 !px-6 text-xs inline-flex items-center gap-1.5 font-bold shadow-2xs"
          >
            <span>Load More Reviews ({sortedReviews.length - visibleCount} remaining)</span>
            <ChevronDown size={14} />
          </button>
        </div>
      )}

      {/* 6. Write a Review Modal */}
      <WriteReviewModal
        isOpen={isWriteModalOpen}
        onClose={() => setIsWriteModalOpen(false)}
        product={product}
        orderUuid={reviewableOrder?.uuid ?? ''}
        orderNumber={reviewableOrder?.orderNumber}
        onSuccess={(created) => {
          setApiReviews((prev) => (prev ? [created, ...prev] : [created]));
          setCurrentFilter('all');
          setCurrentSort('newest');
        }}
      />

      {/* 7. Image / Video Lightbox */}
      <ReviewMediaLightbox
        isOpen={!!lightboxItem}
        onClose={() => {
          setLightboxItem(null);
          setLightboxReview(null);
        }}
        currentItem={lightboxItem}
        currentReview={lightboxReview}
        allMediaList={allMediaList}
        onNavigate={(item, review) => {
          setLightboxItem(item);
          setLightboxReview(review);
        }}
      />
    </div>
  );
};
