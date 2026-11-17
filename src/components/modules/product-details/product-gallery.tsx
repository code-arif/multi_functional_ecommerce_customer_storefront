'use client';

import * as React from 'react';
import Image from 'next/image';
import { ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductGalleryProps {
  images: string[];
  title: string;
  isHot?: boolean;
  isOnSale?: boolean;
  isNew?: boolean;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({
  images,
  title,
  isHot,
  isOnSale,
  isNew,
}) => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isZoomed, setIsZoomed] = React.useState(false);
  const [mousePos, setMousePos] = React.useState({ x: 50, y: 50 });

  const galleryImages = images.length > 0 ? images : ['/images/product/product-img1.jpg'];
  const currentImage = galleryImages[activeIndex] || galleryImages[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Main Image with Interactive Lens Zoom */}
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
          sizes="(max-width: 768px) 100vw, 50vw"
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

      {/* Thumbnails Row */}
      {galleryImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {galleryImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'relative w-20 h-20 shrink-0 border-2 overflow-hidden bg-surface-gray transition-all focus:outline-none',
                activeIndex === idx
                  ? 'border-primary ring-1 ring-primary'
                  : 'border-surface-border opacity-70 hover:opacity-100 hover:border-dark-light'
              )}
            >
              <Image
                src={img}
                alt={`${title} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
