'use client';

import * as React from 'react';
import Image from 'next/image';
import { CustomerReview, ReviewMediaItem } from '@/types/review';
import { Camera, Play, Maximize2 } from 'lucide-react';

interface ReviewMediaGalleryProps {
  reviews: CustomerReview[];
  onOpenLightbox: (item: ReviewMediaItem, review: CustomerReview) => void;
}

export const ReviewMediaGallery: React.FC<ReviewMediaGalleryProps> = ({
  reviews,
  onOpenLightbox,
}) => {
  // Collect all media items with their associated review
  const allMediaItems = React.useMemo(() => {
    const list: { item: ReviewMediaItem; review: CustomerReview }[] = [];
    reviews.forEach((rev) => {
      if (rev.media && rev.media.length > 0) {
        rev.media.forEach((m) => {
          list.push({ item: m, review: rev });
        });
      }
    });
    return list;
  }, [reviews]);

  if (allMediaItems.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
          <Camera size={15} className="text-primary" />
          <span>Photos & Videos from Customers ({allMediaItems.length})</span>
        </h4>
        <span className="text-[11px] text-dark-light">
          Click to inspect real buyer uploads
        </span>
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
        {allMediaItems.map(({ item, review }) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onOpenLightbox(item, review)}
            className="group relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xs border border-surface-border overflow-hidden bg-surface-gray focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
            title={item.caption || `Uploaded by ${review.userName}`}
          >
            <Image
              src={item.url}
              alt={item.caption || 'Customer product photo'}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="96px"
            />

            {item.type === 'video' ? (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white">
                <Play size={20} className="fill-white" />
              </div>
            ) : (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white">
                <Maximize2 size={16} />
              </div>
            )}

            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-1">
              <span className="text-[9px] text-white/90 truncate block text-left">
                {review.userName}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
