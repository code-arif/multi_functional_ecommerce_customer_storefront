import { apiClient } from '../client';
import { CustomerReview, ReviewMediaItem, ReviewStats } from '@/types/review';

/**
 * Backend review record as returned by `ReviewResource`.
 */
export interface ReviewDto {
  uuid: string;
  user?: { uuid?: string; name?: string; avatar?: string | null } | null;
  product_uuid?: string | null;
  order_uuid?: string | null;
  rating: number;
  title?: string | null;
  body?: string | null;
  images?: string[] | null;
  image_urls?: string[] | null;
  is_verified_purchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
  vendor_response?: string | null;
  has_vendor_response?: boolean;
  vendor_responded_at?: string | null;
  helpful_count?: number;
  is_helpful?: boolean;
  created_at: string;
}

export interface ReviewDistributionBucket {
  count: number;
  percent: number;
}

export interface ReviewStatsDto {
  average_rating: number;
  total_reviews: number;
  total_pending: number;
  total_rejected: number;
  verified_count: number;
  with_images_count: number;
  distribution: Record<'1' | '2' | '3' | '4' | '5', ReviewDistributionBucket>;
}

interface PaginationDto {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

export interface ReviewListResponse {
  success: boolean;
  data: ReviewDto[];
  pagination?: PaginationDto;
}

export interface ReviewStatsResponse {
  success: boolean;
  data: ReviewStatsDto;
}

export interface ReviewCreateResponse {
  success: boolean;
  message?: string;
  data: ReviewDto;
}

export interface ReviewVoteResponse {
  success: boolean;
  message?: string;
  data: { action: 'voted' | 'unvoted' | 'already_voted'; helpful: boolean; count: number };
}

export interface ReviewListParams {
  rating?: number;
  sort?: 'newest' | 'oldest' | 'highest' | 'lowest' | 'most_helpful';
  has_images?: boolean;
  verified_only?: boolean;
  has_vendor_response?: boolean;
  per_page?: number;
}

const toMedia = (review: ReviewDto): ReviewMediaItem[] | undefined => {
  const urls = review.image_urls?.length ? review.image_urls : review.images ?? [];
  if (!urls.length) return undefined;

  return urls.map((url, index) => ({
    id: `${review.uuid}-img-${index}`,
    type: 'image' as const,
    url,
  }));
};

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/**
 * Map the API record onto the shape the review components already render.
 * `is_verified_purchase` is the field the backend now maintains, so the
 * "Verified Purchase" badge is driven by real data rather than a default.
 */
export function mapReviewDto(review: ReviewDto): CustomerReview {
  return {
    id: review.uuid,
    productId: review.product_uuid ?? '',
    userName: review.user?.name ?? 'Verified Customer',
    userAvatar: review.user?.avatar ?? undefined,
    isVerifiedPurchase: Boolean(review.is_verified_purchase),
    rating: Number(review.rating),
    date: formatDate(review.created_at),
    title: review.title ?? undefined,
    comment: review.body ?? '',
    media: toMedia(review),
    helpfulVotes: Number(review.helpful_count ?? 0),
    unhelpfulVotes: 0,
    userVoted: review.is_helpful ? 'helpful' : null,
    sellerReply: review.vendor_response
      ? {
          vendorName: 'Seller',
          replyDate: review.vendor_responded_at ? formatDate(review.vendor_responded_at) : '',
          comment: review.vendor_response,
        }
      : undefined,
  };
}

export function mapReviewStatsDto(stats: ReviewStatsDto): ReviewStats {
  const bucket = (star: 1 | 2 | 3 | 4 | 5) => Number(stats.distribution?.[String(star) as '1' | '2' | '3' | '4' | '5']?.count ?? 0);
  const average = Number(stats.average_rating ?? 0);

  return {
    averageRating: average,
    totalRatings: Number(stats.total_reviews ?? 0),
    totalReviews: Number(stats.total_reviews ?? 0),
    ratingDistribution: {
      5: bucket(5),
      4: bucket(4),
      3: bucket(3),
      2: bucket(2),
      1: bucket(1),
    },
    // The API does not store sub-ratings; show the overall score rather than a fake split.
    subRatings: { quality: average, service: average, delivery: average },
    mediaCount: Number(stats.with_images_count ?? 0),
  };
}

export const reviewApi = {
  /**
   * Approved reviews for a product by slug.
   * GET /api/v1/products/:slug/reviews
   */
  list(slug: string, params?: ReviewListParams): Promise<ReviewListResponse> {
    const query = new URLSearchParams();
    if (params?.rating) query.set('rating', String(params.rating));
    if (params?.sort) query.set('sort', params.sort);
    if (params?.has_images) query.set('has_images', '1');
    if (params?.verified_only) query.set('verified_only', '1');
    if (params?.has_vendor_response) query.set('has_vendor_response', '1');
    if (params?.per_page) query.set('per_page', String(params.per_page));
    const qs = query.toString();

    return apiClient<ReviewListResponse>(
      `products/${encodeURIComponent(slug)}/reviews${qs ? `?${qs}` : ''}`
    );
  },

  /**
   * Review statistics for a product by slug.
   * GET /api/v1/products/:slug/reviews/stats
   */
  stats(slug: string): Promise<ReviewStatsResponse> {
    return apiClient<ReviewStatsResponse>(
      `products/${encodeURIComponent(slug)}/reviews/stats`
    );
  },

  /**
   * The signed-in customer's own reviews.
   * GET /api/v1/reviews/mine
   */
  mine(token: string): Promise<ReviewListResponse> {
    return apiClient<ReviewListResponse>('reviews/mine', { method: 'GET', token });
  },

  /**
   * Submit a review. The backend requires a delivered order containing the product.
   * POST /api/v1/reviews
   */
  create(
    token: string,
    payload: {
      product_uuid: string;
      order_uuid: string;
      rating: number;
      title?: string;
      body: string;
    }
  ): Promise<ReviewCreateResponse> {
    return apiClient<ReviewCreateResponse>('reviews', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  /**
   * Mark a review helpful / remove the vote.
   */
  vote(uuid: string, helpful: boolean, token?: string | null): Promise<ReviewVoteResponse> {
    return apiClient<ReviewVoteResponse>(`reviews/${encodeURIComponent(uuid)}/helpful`, {
      method: helpful ? 'POST' : 'DELETE',
      ...(token ? { token } : {}),
    });
  },
};
