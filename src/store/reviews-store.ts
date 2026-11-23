'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CustomerReview, ReviewStats } from '@/types/review';

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-101',
    productId: '1',
    vendorId: 'v1',
    userName: 'Alex Thorne',
    userAvatar: '',
    isVerifiedPurchase: true,
    rating: 5,
    subRatings: { quality: 5, service: 5, delivery: 5 },
    date: 'Nov 14, 2026',
    relativeTime: '3 days ago',
    variantPurchased: 'Space Gray | 4K Pro Bundle',
    title: 'Outstanding flight stability and crisp 4K recording!',
    comment:
      'I was genuinely impressed by the gimbal stabilization and obstacle avoidance sensors. Flew it in moderate wind conditions and footage was silky smooth. Battery lasts around 28 minutes per charge. Packaging from TechGalaxy was pristine and arrived via Steadfast within 24 hours!',
    media: [
      {
        id: 'm1',
        type: 'image',
        url: '/images/product/product-details-img1.jpg',
        caption: 'Unboxing the 4K Drone bundle',
      },
      {
        id: 'm2',
        type: 'image',
        url: '/images/product/product-details-img2.jpg',
        caption: 'First flight test outdoors',
      },
      {
        id: 'm3',
        type: 'image',
        url: '/images/product/product-details-img3.jpg',
        caption: 'Remote controller setup',
      },
    ],
    helpfulVotes: 24,
    unhelpfulVotes: 1,
    userVoted: null,
    sellerReply: {
      vendorName: 'TechGalaxy Direct',
      replyDate: 'Nov 15, 2026',
      comment:
        'Thank you so much Alex! We take pride in delivering top-tier drone gear. Feel free to reach out via store chat if you ever need extra propellers or firmware tuning assistance!',
    },
  },
  {
    id: 'rev-102',
    productId: '1',
    vendorId: 'v1',
    userName: 'Fahim Rahman',
    userAvatar: '',
    isVerifiedPurchase: true,
    rating: 5,
    subRatings: { quality: 5, service: 4, delivery: 5 },
    date: 'Nov 11, 2026',
    relativeTime: '6 days ago',
    variantPurchased: 'Space Gray | Standard',
    title: 'Authentic product with official warranty',
    comment:
      'Checked the serial number on manufacturer site and it was fully verified with valid 1-year warranty. The camera sensor captures vivid colors even in low evening light. Great seller communication when I asked about SD card compatibility.',
    media: [
      {
        id: 'm4',
        type: 'image',
        url: '/images/product/product-details-img4.jpg',
        caption: 'Camera lens closeup',
      },
    ],
    helpfulVotes: 15,
    unhelpfulVotes: 0,
    userVoted: null,
  },
  {
    id: 'rev-103',
    productId: '1',
    vendorId: 'v1',
    userName: 'Sarah Jenkins',
    userAvatar: '',
    isVerifiedPurchase: true,
    rating: 4,
    subRatings: { quality: 5, service: 4, delivery: 4 },
    date: 'Nov 07, 2026',
    relativeTime: '10 days ago',
    variantPurchased: 'White Edition | Standard',
    title: 'Great drone, manual could be more detailed',
    comment:
      'The build quality is very solid and flight performance is top notch. Only minor drawback was that beginner calibration takes some trial and error since the quick start guide is minimal. Otherwise, totally worth the price!',
    media: [
      {
        id: 'm5',
        type: 'image',
        url: '/images/product/product-details-img5.jpg',
        caption: 'Propeller and battery module',
      },
    ],
    helpfulVotes: 8,
    unhelpfulVotes: 1,
    userVoted: null,
    sellerReply: {
      vendorName: 'TechGalaxy Direct',
      replyDate: 'Nov 08, 2026',
      comment:
        'Hi Sarah, thanks for the feedback! We have shared an updated step-by-step PDF calibration guide via your account messages.',
    },
  },
  {
    id: 'rev-104',
    productId: '1',
    vendorId: 'v1',
    userName: 'David Miller',
    userAvatar: '',
    isVerifiedPurchase: true,
    rating: 5,
    subRatings: { quality: 5, service: 5, delivery: 5 },
    date: 'Oct 29, 2026',
    relativeTime: '3 weeks ago',
    variantPurchased: 'Space Gray | 4K Pro Bundle',
    title: 'Best purchase of the year for content creation',
    comment:
      'The 4K 60fps video capability is flawless. Compact folding design fits easily into my travel backpack. Zero latency with the smartphone live feed.',
    helpfulVotes: 12,
    unhelpfulVotes: 0,
    userVoted: null,
  },
  {
    id: 'rev-105',
    productId: '1',
    vendorId: 'v1',
    userName: 'Nusrat Jahan',
    userAvatar: '',
    isVerifiedPurchase: true,
    rating: 4,
    subRatings: { quality: 4, service: 4, delivery: 3 },
    date: 'Oct 22, 2026',
    relativeTime: '1 month ago',
    variantPurchased: 'Space Gray | Standard',
    title: 'Good product, delivery took 3 days',
    comment:
      'Drone is 100% genuine and performs exactly as advertised. The courier took one day longer than estimated to reach Chittagong, but customer support was attentive and kept me posted.',
    helpfulVotes: 5,
    unhelpfulVotes: 2,
    userVoted: null,
  },
  // Generic Reviews for other products (2, 3, etc.)
  {
    id: 'rev-201',
    productId: '2',
    vendorId: 'v2',
    userName: 'Tanvir Hossain',
    userAvatar: '',
    isVerifiedPurchase: true,
    rating: 5,
    subRatings: { quality: 5, service: 5, delivery: 5 },
    date: 'Nov 12, 2026',
    relativeTime: '5 days ago',
    variantPurchased: 'Midnight Black',
    title: 'Superb sound isolation and punchy bass',
    comment:
      'Active noise cancellation works wonders during daily commute. Ear cushions are extremely comfortable for prolonged listening sessions. Highs and mids are crisp with deep controlled bass.',
    media: [
      {
        id: 'm6',
        type: 'image',
        url: '/images/product/product-details-img2.jpg',
        caption: 'Headphones on desk',
      },
    ],
    helpfulVotes: 19,
    unhelpfulVotes: 0,
    userVoted: null,
    sellerReply: {
      vendorName: 'SoundWave Official',
      replyDate: 'Nov 13, 2026',
      comment:
        'Thank you Tanvir! Glad you are enjoying the ANC audio immersion. Dont forget to download our companion app for custom EQ profiles!',
    },
  },
  {
    id: 'rev-202',
    productId: '2',
    vendorId: 'v2',
    userName: 'Emily Watson',
    userAvatar: '',
    isVerifiedPurchase: true,
    rating: 4,
    subRatings: { quality: 5, service: 4, delivery: 4 },
    date: 'Nov 02, 2026',
    relativeTime: '2 weeks ago',
    variantPurchased: 'Silver Gray',
    title: 'Great battery life and premium build',
    comment:
      'Been using it for over a week on a single charge. Bluetooth multipoint works seamlessly between my laptop and smartphone.',
    helpfulVotes: 7,
    unhelpfulVotes: 0,
    userVoted: null,
  },
];

interface ReviewsState {
  reviews: CustomerReview[];
  addReview: (
    newRev: Omit<
      CustomerReview,
      'id' | 'date' | 'relativeTime' | 'helpfulVotes' | 'unhelpfulVotes' | 'userVoted'
    >
  ) => CustomerReview;
  voteReview: (reviewId: string, type: 'helpful' | 'unhelpful') => void;
  getReviewsForProduct: (productId: string) => CustomerReview[];
  getReviewStats: (productId: string) => ReviewStats;
}

export const useReviewsStore = create<ReviewsState>()(
  persist(
    (set, get) => ({
      reviews: INITIAL_REVIEWS,

      addReview: (newRev) => {
        const id = `rev-${Date.now()}`;
        const today = new Date();
        const dateStr = today.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        const createdReview: CustomerReview = {
          ...newRev,
          id,
          date: dateStr,
          relativeTime: 'Just now',
          helpfulVotes: 0,
          unhelpfulVotes: 0,
          userVoted: null,
        };

        set((state) => ({
          reviews: [createdReview, ...state.reviews],
        }));

        return createdReview;
      },

      voteReview: (reviewId, type) => {
        set((state) => ({
          reviews: state.reviews.map((rev) => {
            if (rev.id !== reviewId) return rev;

            // If user clicked the same vote, undo it
            if (rev.userVoted === type) {
              return {
                ...rev,
                userVoted: null,
                helpfulVotes:
                  type === 'helpful' ? Math.max(0, rev.helpfulVotes - 1) : rev.helpfulVotes,
                unhelpfulVotes:
                  type === 'unhelpful'
                    ? Math.max(0, rev.unhelpfulVotes - 1)
                    : rev.unhelpfulVotes,
              };
            }

            // If switching or first time
            const prevVoted = rev.userVoted;
            let newHelpful = rev.helpfulVotes;
            let newUnhelpful = rev.unhelpfulVotes;

            if (prevVoted === 'helpful') newHelpful = Math.max(0, newHelpful - 1);
            if (prevVoted === 'unhelpful') newUnhelpful = Math.max(0, newUnhelpful - 1);

            if (type === 'helpful') newHelpful += 1;
            if (type === 'unhelpful') newUnhelpful += 1;

            return {
              ...rev,
              userVoted: type,
              helpfulVotes: newHelpful,
              unhelpfulVotes: newUnhelpful,
            };
          }),
        }));
      },

      getReviewsForProduct: (productId) => {
        const all = get().reviews;
        const matching = all.filter((r) => r.productId === productId);
        // Fallback for demo products without specific reviews: return sample reviews mapped to this productId
        if (matching.length === 0) {
          return [
            {
              id: `rev-gen-1-${productId}`,
              productId,
              userName: 'Verified Customer',
              isVerifiedPurchase: true,
              rating: 5,
              subRatings: { quality: 5, service: 5, delivery: 5 },
              date: 'Nov 10, 2026',
              relativeTime: '1 week ago',
              variantPurchased: 'Standard Edition',
              title: 'Great product and prompt delivery',
              comment:
                'Product matches the description perfectly. Verified quality and well-packaged. Highly satisfied with this purchase!',
              helpfulVotes: 6,
              unhelpfulVotes: 0,
              userVoted: null,
            },
          ];
        }
        return matching;
      },

      getReviewStats: (productId) => {
        const reviews = get().getReviewsForProduct(productId);
        const totalReviews = reviews.length;

        if (totalReviews === 0) {
          return {
            averageRating: 5.0,
            totalRatings: 1,
            totalReviews: 1,
            ratingDistribution: { 5: 1, 4: 0, 3: 0, 2: 0, 1: 0 },
            subRatings: { quality: 5.0, service: 5.0, delivery: 5.0 },
            mediaCount: 0,
          };
        }

        const sumRating = reviews.reduce((acc, r) => acc + r.rating, 0);
        const avg = Number((sumRating / totalReviews).toFixed(1));

        const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        let sumQ = 0;
        let sumS = 0;
        let sumD = 0;
        let subCount = 0;
        let mediaCount = 0;

        reviews.forEach((r) => {
          const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
          dist[star] = (dist[star] || 0) + 1;

          if (r.subRatings) {
            sumQ += r.subRatings.quality || r.rating;
            sumS += r.subRatings.service || r.rating;
            sumD += r.subRatings.delivery || r.rating;
            subCount += 1;
          }

          if (r.media && r.media.length > 0) {
            mediaCount += r.media.length;
          }
        });

        const qualityAvg = subCount > 0 ? Number((sumQ / subCount).toFixed(1)) : avg;
        const serviceAvg = subCount > 0 ? Number((sumS / subCount).toFixed(1)) : avg;
        const deliveryAvg = subCount > 0 ? Number((sumD / subCount).toFixed(1)) : avg;

        return {
          averageRating: avg,
          totalRatings: totalReviews * 3 + 12, // Realistic simulated verified rating count
          totalReviews,
          ratingDistribution: dist,
          subRatings: {
            quality: qualityAvg,
            service: serviceAvg,
            delivery: deliveryAvg,
          },
          mediaCount,
        };
      },
    }),
    {
      name: 'zshop-customer-reviews',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
