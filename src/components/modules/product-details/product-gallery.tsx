'use client';

import * as React from 'react';
import Image from 'next/image';
import { ZoomIn, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductVideoMedia } from '@/types';

const FALLBACK_IMAGE = '/images/product/product-img1.jpg';

export interface ProductGalleryProps {
  images: string[];
  videos?: ProductVideoMedia[];
  activeImageOverride?: string | null;
  title: string;
  isHot?: boolean;
  isOnSale?: boolean;
  isNew?: boolean;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({
  images,
  videos = [],
  activeImageOverride,
  title,
  isHot,
  isOnSale,
  isNew,
}) => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [activeVideoIndex, setActiveVideoIndex] = React.useState<number | null>(null);
  const [isZoomed, setIsZoomed] = React.useState(false);
  const [mousePos, setMousePos] = React.useState({ x: 50, y: 50 });
  const [brokenUrls, setBrokenUrls] = React.useState<Record<string, boolean>>({});

  const galleryImages = images.length > 0 ? images : [FALLBACK_IMAGE];

  React.useEffect(() => {
    setActiveIndex(0);
    setActiveVideoIndex(null);
  }, [images]);

  React.useEffect(() => {
    if (!activeImageOverride) return;
    const matchIdx = galleryImages.findIndex((url) => url === activeImageOverride);
    if (matchIdx >= 0) {
      setActiveVideoIndex(null);
      setActiveIndex(matchIdx);
    }
  }, [activeImageOverride, galleryImages]);

  const resolveSrc = (src: string) =>
    !src || brokenUrls[src] ? FALLBACK_IMAGE : src;

  const markBroken = (src: string) => {
    if (!src || src === FALLBACK_IMAGE) return;
    setBrokenUrls((prev) => ({ ...prev, [src]: true }));
  };

  const currentImage = resolveSrc(galleryImages[activeIndex] || galleryImages[0]);
  const activeVideo =
    activeVideoIndex !== null ? videos[activeVideoIndex] || null : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Main Media Stage: Image with Interactive Lens Zoom or Product Video */}
      {activeVideo ? (
        <div className="relative aspect-square w-full bg-black border border-surface-border overflow-hidden">
          {activeVideo.embedUrl ? (
            <iframe
              src={activeVideo.embedUrl}
              title={activeVideo.title || title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : activeVideo.videoUrl ? (
            <video
              src={activeVideo.videoUrl}
              poster={activeVideo.posterUrl || undefined}
              controls
              className="w-full h-full object-contain bg-black"
            />
          ) : null}
        </div>
      ) : (
        <div
          className="relative aspect-square w-full bg-surface-gray border border-surface-border overflow-hidden cursor-crosshair group"
          onMouseEnter={() => setIsZoomed(true)}
          onMouseLeave={() => setIsZoomed(false)}
          onMouseMove={handleMouseMove}
        >
          <Image
            src={currentImage}
            alt={title}
            fill
            priority
            unoptimized={currentImage.startsWith('http')}
            sizes="(max-width: 768px) 100vw, 50vw"
            onError={() => markBroken(galleryImages[activeIndex] || galleryImages[0])}
            className={cn(
              'object-cover transition-transform duration-200',
              isZoomed ? 'scale-150 origin-center' : 'scale-100'
            )}
            style={
              isZoomed
                ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` }
                : undefined
            }
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none z-10">
            {isHot && (
              <span className="bg-accent text-dark text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                Hot Deal
              </span>
            )}
            {isOnSale && (
              <span className="bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                Sale
              </span>
            )}
            {isNew && (
              <span className="bg-dark text-white text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                New
              </span>
            )}
          </div>

          {/* Zoom Hint Icon */}
          <div className="absolute bottom-3 right-3 p-2 bg-surface/80 text-dark-muted backdrop-blur-sm pointer-events-none group-hover:opacity-0 transition-opacity">
            <ZoomIn size={16} />
          </div>
        </div>
      )}

      {/* Thumbnails Row (Images + Videos) */}
      {(galleryImages.length > 1 || videos.length > 0) && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {galleryImages.map((img, idx) => {
            const thumbSrc = resolveSrc(img);
            const isSelected = activeVideoIndex === null && activeIndex === idx;
            return (
              <button
                key={`img-${idx}`}
                type="button"
                onClick={() => {
                  setActiveVideoIndex(null);
                  setActiveIndex(idx);
                }}
                className={cn(
                  'relative w-20 h-20 shrink-0 border-2 overflow-hidden bg-surface-gray transition-all focus:outline-none',
                  isSelected
                    ? 'border-primary ring-1 ring-primary'
                    : 'border-surface-border opacity-70 hover:opacity-100 hover:border-dark-light'
                )}
              >
                <Image
                  src={thumbSrc}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  unoptimized={thumbSrc.startsWith('http')}
                  sizes="80px"
                  onError={() => markBroken(img)}
                  className="object-cover"
                />
              </button>
            );
          })}

          {videos.map((video, vIdx) => {
            const isSelected = activeVideoIndex === vIdx;
            const poster = video.posterUrl || FALLBACK_IMAGE;
            return (
              <button
                key={`vid-${video.id}`}
                type="button"
                onClick={() => setActiveVideoIndex(vIdx)}
                title={video.title || `Watch product video ${vIdx + 1}`}
                className={cn(
                  'relative w-20 h-20 shrink-0 border-2 overflow-hidden bg-dark transition-all focus:outline-none',
                  isSelected
                    ? 'border-primary ring-1 ring-primary'
                    : 'border-surface-border opacity-80 hover:opacity-100 hover:border-dark-light'
                )}
              >
                <Image
                  src={poster}
                  alt={video.title || `${title} video`}
                  fill
                  unoptimized={poster.startsWith('http')}
                  sizes="80px"
                  className="object-cover opacity-70"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                  <PlayCircle size={24} />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
