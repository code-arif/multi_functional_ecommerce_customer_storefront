'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowRight } from 'lucide-react';
import { BlogPost } from '@/types';
import { SectionTitle2 } from '../section-title';

export interface SidebarLatestBlogProps {
  posts: BlogPost[];
}

export const SidebarLatestBlog: React.FC<SidebarLatestBlogProps> = ({ posts }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="bg-surface p-3.5 border border-surface-border shadow-sm">
      <SectionTitle2
        title="Latest Blog"
        hasControls
        onPrev={scrollPrev}
        onNext={scrollNext}
      />

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {posts.map((post) => (
            <div key={post.id} className="flex-[0_0_100%] min-w-0">
              <div className="space-y-2.5 group">
                {/* Blog Image */}
                <Link
                  href={`/blog/${post.slug}`}
                  className="relative aspect-[16/10] overflow-hidden bg-surface-gray border border-surface-border block"
                >
                  <Image
                    src={post.featuredImage}
                    alt={post.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 260px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                {/* Content */}
                <div>
                  <Link href={`/blog/${post.slug}`} className="block">
                    <h4 className="text-sm font-bold text-dark hover:text-primary transition-colors line-clamp-2 leading-snug mb-1">
                      {post.title}
                    </h4>
                  </Link>

                  <div className="flex items-center gap-2 text-[10px] text-dark-light mb-2">
                    <span>by: {post.author.name}</span>
                    <span>•</span>
                    <span>{post.publishedAt}</span>
                  </div>

                  <p className="text-xs text-dark-light line-clamp-2 leading-relaxed mb-3">
                    {post.excerpt}
                  </p>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-dark uppercase tracking-wider transition-colors"
                  >
                    <span>Read More</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
