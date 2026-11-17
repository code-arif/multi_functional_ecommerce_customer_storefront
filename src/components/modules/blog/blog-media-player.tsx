'use client';

import * as React from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Play, Volume2, Image as ImageIcon } from 'lucide-react';
import { BlogPost } from '@/types';

interface BlogMediaPlayerProps {
  post: BlogPost;
  isDetailedView?: boolean;
}

export function BlogMediaPlayer({ post, isDetailedView = false }: BlogMediaPlayerProps) {
  // Carousel for gallery post format
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(false);

  const onSelect = React.useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

  // Video format
  if (post.format === 'video' && post.videoEmbedUrl) {
    return (
      <div className="relative aspect-video w-full bg-dark overflow-hidden shadow-sm">
        <iframe
          src={post.videoEmbedUrl}
          title={post.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  // Audio format
  if (post.format === 'audio' && post.audioEmbedUrl) {
    return (
      <div className="space-y-3">
        <div className="relative h-60 sm:h-80 w-full overflow-hidden bg-surface-gray">
          <Image
            src={post.featuredImage}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 800px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-dark/40 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-primary text-surface flex items-center justify-center shadow-lg animate-pulse">
              <Volume2 size={32} />
            </div>
          </div>
        </div>
        <div className="w-full overflow-hidden rounded bg-surface border border-surface-border">
          <iframe
            width="100%"
            height="120"
            scrolling="no"
            frameBorder="no"
            allow="autoplay"
            src={post.audioEmbedUrl}
            title={post.title}
            className="border-0"
          />
        </div>
      </div>
    );
  }

  // Gallery format
  if (post.format === 'gallery' && post.galleryImages && post.galleryImages.length > 0) {
    return (
      <div className="relative overflow-hidden group shadow-sm bg-surface-gray">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex">
            {post.galleryImages.map((imgSrc, index) => (
              <div
                key={`${imgSrc}-${index}`}
                className="flex-[0_0_100%] min-w-0 relative h-64 sm:h-96"
              >
                <Image
                  src={imgSrc}
                  alt={`${post.title} gallery slide ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Prev / Next Controls */}
        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          disabled={!canScrollPrev}
          aria-label="Previous gallery image"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 text-dark hover:bg-primary hover:text-surface flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          disabled={!canScrollNext}
          aria-label="Next gallery image"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 text-dark hover:bg-primary hover:text-surface flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronRight size={18} />
        </button>

        <div className="absolute bottom-3 right-3 px-2 py-1 bg-dark/70 text-surface text-[10px] font-bold rounded flex items-center gap-1.5 backdrop-blur-xs">
          <ImageIcon size={12} />
          <span>Gallery ({post.galleryImages.length} Photos)</span>
        </div>
      </div>
    );
  }

  // Standard Image
  return (
    <div
      className={`relative w-full overflow-hidden bg-surface-gray ${
        isDetailedView ? 'h-72 sm:h-[440px]' : 'h-56 sm:h-72'
      }`}
    >
      <Image
        src={post.featuredImage}
        alt={post.title}
        fill
        sizes="(max-width: 768px) 100vw, 800px"
        className="object-cover group-hover:scale-105 transition-transform duration-500"
      />
    </div>
  );
}
