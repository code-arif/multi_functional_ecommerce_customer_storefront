'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  User,
  MessageSquare,
  Clock,
  ArrowRight,
  Image as ImageIcon,
  Volume2,
  Video,
  FileText,
} from 'lucide-react';
import { BlogPost } from '@/types';
import { BlogMediaPlayer } from './blog-media-player';

interface BlogCardProps {
  post: BlogPost;
  viewMode?: 'grid' | 'list';
}

export function BlogCard({ post, viewMode = 'grid' }: BlogCardProps) {
  const formatIcon = () => {
    switch (post.format) {
      case 'gallery':
        return <ImageIcon size={13} />;
      case 'audio':
        return <Volume2 size={13} />;
      case 'video':
        return <Video size={13} />;
      default:
        return <FileText size={13} />;
    }
  };

  if (viewMode === 'list') {
    return (
      <article className="bg-surface border border-surface-border overflow-hidden hover:border-primary transition-all duration-300 group shadow-sm hover:shadow-md grid grid-cols-1 md:grid-cols-12 gap-0">
        {/* Media Column */}
        <div className="md:col-span-5 relative">
          <BlogMediaPlayer post={post} isDetailedView={false} />
          {/* Format Badge */}
          <div className="absolute top-3 left-3 bg-dark/80 text-surface text-[10px] font-bold uppercase tracking-wider px-2 py-1 flex items-center gap-1">
            {formatIcon()}
            <span>{post.format}</span>
          </div>
        </div>

        {/* Content Column */}
        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            {/* Meta bar */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-dark-muted border-b border-surface-border pb-2.5">
              <span className="text-primary font-bold uppercase tracking-wider text-[11px]">
                {post.category}
              </span>
              <span className="inline-block w-1 h-1 rounded-full bg-dark-muted" />
              <span className="flex items-center gap-1">
                <Calendar size={13} className="text-primary" />
                {post.publishedAt}
              </span>
              <span className="inline-block w-1 h-1 rounded-full bg-dark-muted" />
              <span className="flex items-center gap-1">
                <MessageSquare size={13} className="text-primary" />
                {post.commentsCount} Comments
              </span>
            </div>

            {/* Title */}
            <h2 className="text-base sm:text-lg font-bold text-dark group-hover:text-primary transition-colors leading-snug">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>

            {/* Excerpt */}
            <p className="text-xs sm:text-sm text-dark-muted leading-relaxed line-clamp-3">
              {post.excerpt}
            </p>
          </div>

          {/* Footer actions */}
          <div className="pt-3 border-t border-surface-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User size={13} className="text-dark-light" />
              <span className="text-xs font-semibold text-dark">{post.author.name}</span>
            </div>

            <Link
              href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary hover:text-primary-dark transition-colors py-1.5"
            >
              <span>Read More</span>
              <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // Grid layout
  return (
    <article className="bg-surface border border-surface-border overflow-hidden hover:border-primary transition-all duration-300 group shadow-sm hover:shadow-md flex flex-col justify-between">
      <div>
        <div className="relative">
          <BlogMediaPlayer post={post} isDetailedView={false} />
          {/* Format Badge */}
          <div className="absolute top-3 left-3 bg-dark/80 text-surface text-[10px] font-bold uppercase tracking-wider px-2 py-1 flex items-center gap-1">
            {formatIcon()}
            <span>{post.format}</span>
          </div>
          {/* Category Tag */}
          <div className="absolute bottom-3 left-3 bg-primary text-surface text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
            {post.category}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          {/* Meta Info */}
          <div className="flex items-center gap-3 text-[11px] text-dark-muted">
            <span className="flex items-center gap-1">
              <Calendar size={12} className="text-primary" />
              {post.publishedAt}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock size={12} className="text-primary" />
              {post.readTime}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MessageSquare size={12} className="text-primary" />
              {post.commentsCount}
            </span>
          </div>

          {/* Title */}
          <h2 className="text-sm sm:text-base font-bold text-dark group-hover:text-primary transition-colors line-clamp-2 leading-snug">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>

          {/* Excerpt */}
          <p className="text-xs text-dark-muted line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-5 pt-0 border-t border-surface-border mt-3 flex items-center justify-between">
        <span className="text-xs text-dark-light font-medium truncate max-w-[140px]">
          By {post.author.name}
        </span>
        <Link
          href={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-primary hover:text-primary-dark transition-colors py-1"
        >
          <span>Read More</span>
          <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
