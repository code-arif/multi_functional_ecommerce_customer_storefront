'use client';

import * as React from 'react';
import Image from 'next/image';
import { CustomerReview, ReviewMediaItem } from '@/types/review';
import { Modal } from '@/components/ui';
import { RatingStars } from '@/components/ui';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Calendar,
  Layers,
  Camera,
} from 'lucide-react';

interface ReviewMediaLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  currentItem: ReviewMediaItem | null;
  currentReview: CustomerReview | null;
  allMediaList?: { item: ReviewMediaItem; review: CustomerReview }[];
  onNavigate?: (item: ReviewMediaItem, review: CustomerReview) => void;
}

export const ReviewMediaLightbox: React.FC<ReviewMediaLightboxProps> = ({
  isOpen,
  onClose,
  currentItem,
  currentReview,
  allMediaList = [],
  onNavigate,
}) => {
  if (!currentItem || !currentReview) return null;

  const currentIndex = allMediaList.findIndex((m) => m.item.id === currentItem.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < allMediaList.length - 1;

  const handlePrev = () => {
    if (hasPrev && onNavigate) {
      const prev = allMediaList[currentIndex - 1];
      onNavigate(prev.item, prev.review);
    }
  };

  const handleNext = () => {
    if (hasNext && onNavigate) {
      const next = allMediaList[currentIndex + 1];
      onNavigate(next.item, next.review);
    }
  };

  return (
    <Modal
      open={isOpen}
      isOpen={isOpen}
      onClose={onClose}
      onOpenChange={(open) => !open && onClose()}
      title="Customer Photo & Verified Review"
      maxWidth="max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: Media Viewer */}
        <div className="md:col-span-7 relative bg-dark/95 flex items-center justify-center min-h-[300px] sm:min-h-[420px] max-h-[500px] rounded-xs overflow-hidden">
          <div className="relative w-full h-[360px] sm:h-[420px]">
            <Image
              src={currentItem.url}
              alt={currentItem.caption || 'Customer product photo'}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 550px"
              priority
            />
          </div>

          {/* Navigation Controls */}
          {hasPrev && (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-colors shadow-md focus:outline-none"
              title="Previous photo"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          {hasNext && (
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-colors shadow-md focus:outline-none"
              title="Next photo"
            >
              <ChevronRight size={20} />
            </button>
          )}

          {/* Media Count Badge */}
          {allMediaList.length > 1 && (
            <div className="absolute bottom-3 right-3 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {currentIndex + 1} of {allMediaList.length}
            </div>
          )}
        </div>

        {/* Right: Review Details Card */}
        <div className="md:col-span-5 space-y-4 text-xs">
          {/* User & Rating */}
          <div className="border-b border-surface-border pb-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-dark">{currentReview.userName}</span>
              {currentReview.isVerifiedPurchase && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-2xs">
                  <ShieldCheck size={11} className="text-emerald-600" />
                  <span>Verified Purchase</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1">
              <RatingStars rating={currentReview.rating} size={14} />
              <span className="text-[11px] text-dark-light">{currentReview.date}</span>
            </div>

            {currentReview.variantPurchased && (
              <div className="mt-2 text-[11px] text-dark-light flex items-center gap-1">
                <Layers size={11} className="text-primary" />
                <span>Variation: <strong>{currentReview.variantPurchased}</strong></span>
              </div>
            )}
          </div>

          {/* Review Text */}
          <div className="space-y-2">
            {currentReview.title && (
              <h5 className="font-bold text-xs text-dark">{currentReview.title}</h5>
            )}
            <p className="text-xs text-dark-muted leading-relaxed max-h-48 overflow-y-auto pr-1">
              {currentReview.comment}
            </p>
          </div>

          {currentItem.caption && (
            <div className="p-2.5 bg-surface-gray border border-surface-border text-[11px] text-dark-light italic flex items-center gap-1.5">
              <Camera size={13} className="text-primary shrink-0" />
              <span>&ldquo;{currentItem.caption}&rdquo;</span>
            </div>
          )}

          {/* Sub-ratings */}
          {currentReview.subRatings && (
            <div className="pt-2 border-t border-surface-border grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="p-1.5 bg-surface-gray border border-surface-border">
                <span className="text-dark-light block">Quality</span>
                <strong className="text-dark font-bold">{currentReview.subRatings.quality}/5</strong>
              </div>
              <div className="p-1.5 bg-surface-gray border border-surface-border">
                <span className="text-dark-light block">Service</span>
                <strong className="text-dark font-bold">{currentReview.subRatings.service}/5</strong>
              </div>
              <div className="p-1.5 bg-surface-gray border border-surface-border">
                <span className="text-dark-light block">Delivery</span>
                <strong className="text-dark font-bold">{currentReview.subRatings.delivery}/5</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
