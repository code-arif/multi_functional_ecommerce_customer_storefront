'use client';

import * as React from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { Modal } from '@/components/ui';
import { CustomerReview, ReviewMediaItem } from '@/types/review';
import { useAuthStore } from '@/store/auth-store';
import { reviewApi, mapReviewDto } from '@/lib/api/modules/review.api';
import { ApiError } from '@/lib/api/client';
import { notifyAlert } from '@/lib/sweetalert';
import {
  Star,
  Upload,
  X,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  ShieldCheck,
  Store,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface WriteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  /** The delivered order this review belongs to; required by the backend. */
  orderUuid: string;
  orderNumber?: string;
  onSuccess?: (createdReview: CustomerReview) => void;
}

const PRESET_SAMPLE_PHOTOS = [
  { url: '/images/product/product-details-img1.jpg', label: 'Unboxing' },
  { url: '/images/product/product-details-img2.jpg', label: 'Testing' },
  { url: '/images/product/product-details-img3.jpg', label: 'In Use' },
];

export const WriteReviewModal: React.FC<WriteReviewModalProps> = ({
  isOpen,
  onClose,
  product,
  orderUuid,
  orderNumber,
  onSuccess,
}) => {
  const token = useAuthStore((state) => state.token);
  const authUser = useAuthStore((state) => state.user);

  // Form State
  const [rating, setRating] = React.useState<number>(5);
  const [hoverRating, setHoverRating] = React.useState<number>(0);
  const [qualityRating, setQualityRating] = React.useState<number>(5);
  const [serviceRating, setServiceRating] = React.useState<number>(5);
  const [deliveryRating, setDeliveryRating] = React.useState<number>(5);

  const [selectedVariant, setSelectedVariant] = React.useState<string>(
    product.variations && product.variations.length > 0
      ? `${product.variations[0].color || ''} ${product.variations[0].size || ''}`.trim()
      : 'Standard Bundle'
  );

  const [title, setTitle] = React.useState<string>('');
  const [comment, setComment] = React.useState<string>('');
  const [uploadedMedia, setUploadedMedia] = React.useState<ReviewMediaItem[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const ratingLabels: Record<number, string> = {
    1: 'Terrible — Very dissatisfied',
    2: 'Poor — Below expectations',
    3: 'Average — Acceptable quality',
    4: 'Good — Satisfied with purchase',
    5: 'Excellent — Highly recommended!',
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        if (url) {
          const isVideo = file.type.startsWith('video');
          setUploadedMedia((prev) => [
            ...prev,
            {
              id: `up-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              type: isVideo ? 'video' : 'image',
              url,
              caption: file.name,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddPresetPhoto = (url: string, label: string) => {
    if (uploadedMedia.some((m) => m.url === url)) return;
    setUploadedMedia((prev) => [
      ...prev,
      {
        id: `preset-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        type: 'image',
        url,
        caption: label,
      },
    ]);
  };

  const handleRemoveMedia = (id: string) => {
    setUploadedMedia((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!comment.trim()) {
      notifyAlert({
        title: 'Missing Fields',
        text: 'Please write a brief review message.',
        icon: 'warning',
      });
      return;
    }

    if (!token) {
      notifyAlert({
        title: 'Sign in required',
        text: 'Please sign in to review a product you have received.',
        icon: 'warning',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await reviewApi.create(token, {
        product_uuid: product.uuid ?? product.id,
        order_uuid: orderUuid,
        rating,
        title: title.trim() || undefined,
        body: comment.trim(),
      });

      const created = mapReviewDto(res.data);

      notifyAlert({
        title: 'Review Submitted',
        text: res.data.is_verified_purchase
          ? 'Thank you! Your verified purchase review is awaiting moderation.'
          : 'Thank you! Your review is awaiting moderation.',
        icon: 'success',
        timer: 3000,
      });

      onSuccess?.(created);
      onClose();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.errors
            ? Object.values(error.errors)[0]?.[0] ?? error.message
            : error.message
          : 'Something went wrong. Please try again.';

      notifyAlert({ title: 'Review not submitted', text: message, icon: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      isOpen={isOpen}
      onClose={onClose}
      onOpenChange={(open) => !open && onClose()}
      title="Write a Customer Review"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5 text-xs max-h-[78vh] overflow-y-auto pr-1">
        {/* Product Summary Header */}
        <div className="p-3 bg-surface-gray border border-surface-border flex items-center gap-3">
          <div className="relative w-14 h-14 bg-surface border border-surface-border shrink-0 overflow-hidden">
            <Image
              src={product.images[0] || '/images/product/1.jpg'}
              alt={product.title}
              fill
              className="object-cover"
              sizes="56px"
            />
          </div>
          <div>
            <span className="font-bold text-xs text-dark block line-clamp-1">
              {product.title}
            </span>
            <div className="flex items-center gap-2 text-[11px] text-dark-light mt-0.5">
              <span className="flex items-center gap-1">
                <Store size={12} className="text-primary" />
                <span>Sold by <strong>{product.vendor.name}</strong></span>
              </span>
              <span>•</span>
              <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                <ShieldCheck size={12} />
                <span>
                  Verified purchase{orderNumber ? ` · Order ${orderNumber}` : ''}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* 1. Overall Star Rating */}
        <div className="p-4 bg-surface border border-surface-border space-y-2">
          <label className="block font-bold uppercase text-[11px] text-dark">
            Overall Rating *
          </label>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const activeStar = hoverRating || rating;
                const isFilled = star <= activeStar;

                return (
                  <button
                    type="button"
                    key={star}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 focus:outline-none transition-transform hover:scale-110"
                    title={`${star} Star`}
                  >
                    <Star
                      size={24}
                      className={cn(
                        'transition-colors',
                        isFilled
                          ? 'fill-accent text-accent'
                          : 'fill-gray-100 text-gray-300'
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-semibold text-primary ml-2">
              {ratingLabels[hoverRating || rating]}
            </span>
          </div>
        </div>

        {/* 2. Sub-Category Ratings (Daraz 3-Pillar Ratings) */}
        <div className="p-4 bg-surface border border-surface-border space-y-3">
          <label className="block font-bold uppercase text-[11px] text-dark">
            Detailed Seller & Fulfillment Ratings
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Product Quality */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-dark-muted font-medium">Product Quality</span>
                <span className="font-bold text-dark">{qualityRating}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={qualityRating}
                onChange={(e) => setQualityRating(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-surface-border rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Seller Service */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-dark-muted font-medium">Seller Service</span>
                <span className="font-bold text-dark">{serviceRating}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={serviceRating}
                onChange={(e) => setServiceRating(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-surface-border rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Delivery Speed */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-dark-muted font-medium">Delivery Speed</span>
                <span className="font-bold text-dark">{deliveryRating}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={deliveryRating}
                onChange={(e) => setDeliveryRating(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-surface-border rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* 3. Variant Purchased */}
        {product.variations && product.variations.length > 0 && (
          <div>
            <label className="block font-bold uppercase text-[10px] text-dark-light mb-1">
              Select Purchased Variation:
            </label>
            <select
              value={selectedVariant}
              onChange={(e) => setSelectedVariant(e.target.value)}
              className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface text-xs"
            >
              {product.variations.map((v) => (
                <option key={v.id} value={`${v.color || ''} ${v.size || ''}`.trim()}>
                  {v.color ? `Color: ${v.color}` : ''} {v.size ? `• Size: ${v.size}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 4. Review Headline & Comment */}
        <div className="space-y-3">
          <div>
            <label className="block font-bold uppercase text-[10px] text-dark-light mb-1">
              Review Headline (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Excellent build quality, well worth the money!"
              className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface text-xs"
            />
          </div>

          <div>
            <label className="block font-bold uppercase text-[10px] text-dark-light mb-1">
              Your Review & Comments *
            </label>
            <textarea
              rows={4}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you like or dislike about this product? How was the packaging, performance, and seller service?"
              className="w-full p-3 border border-surface-border focus:border-primary focus:outline-none bg-surface text-xs"
            />
          </div>
        </div>

        {/* 5. Photo & Video Upload */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block font-bold uppercase text-[10px] text-dark-light">
              Add Customer Photos or Videos (Recommended)
            </label>
            <span className="text-[10px] text-dark-light">
              Max 5 files (JPG, PNG, WebP, MP4)
            </span>
          </div>

          {/* Upload Drop Area */}
          <div className="border border-dashed border-surface-border p-4 bg-surface-gray/50 text-center space-y-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              multiple
              accept="image/*,video/*"
              className="hidden"
              id="review-file-upload"
            />

            <div className="flex flex-col items-center justify-center gap-1.5 cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-surface border border-surface-border flex items-center justify-center text-primary shadow-2xs">
                <Camera size={20} />
              </div>
              <label
                htmlFor="review-file-upload"
                className="sqr-btn !py-1 !px-3 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload size={12} />
                <span>Upload From Device</span>
              </label>
              <p className="text-[10px] text-dark-light">
                Show others how the product looks in real life!
              </p>
            </div>

            {/* Quick Presets for Demo Testing */}
            <div className="pt-2 border-t border-surface-border/60 flex items-center justify-center gap-2 flex-wrap text-[11px]">
              <span className="text-dark-muted font-medium">Or attach quick samples:</span>
              {PRESET_SAMPLE_PHOTOS.map((preset) => (
                <button
                  type="button"
                  key={preset.url}
                  onClick={() => handleAddPresetPhoto(preset.url, preset.label)}
                  className="px-2 py-0.5 bg-surface border border-surface-border hover:border-primary text-dark hover:text-primary transition-colors rounded-2xs text-[10px]"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Uploaded Media Thumbnails */}
          {uploadedMedia.length > 0 && (
            <div className="flex items-center gap-2.5 flex-wrap pt-1">
              {uploadedMedia.map((media) => (
                <div
                  key={media.id}
                  className="relative w-16 h-16 rounded-2xs border border-surface-border overflow-hidden bg-surface group shrink-0"
                >
                  <Image
                    src={media.url}
                    alt={media.caption || 'Attachment'}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia(media.id)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center opacity-80 hover:opacity-100 shadow-sm"
                    title="Remove attachment"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 6. Published under the signed-in account, attached to the delivered order */}
        <div className="p-3 bg-emerald-50 border border-emerald-200 flex items-start gap-2">
          <ShieldCheck size={16} className="text-emerald-600 mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-bold text-[11px] text-emerald-800">
              This review will be marked as a Verified Purchase
            </p>
            <p className="text-[11px] text-emerald-700">
              {authUser?.name ? `Published as ${authUser.name}. ` : ''}
              It is linked to your delivered order, which is what earns the verified badge.
            </p>
          </div>
        </div>

        {/* 7. Action Buttons */}
        <div className="pt-3 border-t border-surface-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="sqr-btn-outline !py-2 !px-4 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="sqr-btn !py-2 !px-6 text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Sparkles size={14} />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Verified Review'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
