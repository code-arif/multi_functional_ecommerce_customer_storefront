'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search, Tag, Calendar, FolderOpen, Mail } from 'lucide-react';
import { BlogPost } from '@/types';
import { MOCK_BLOG_CATEGORIES, MOCK_BLOG_TAGS } from '@/data/mock-data';

interface BlogSidebarProps {
  recentPosts: BlogPost[];
  selectedCategory?: string | null;
  selectedTag?: string | null;
  initialSearch?: string;
}

export function BlogSidebar({
  recentPosts,
  selectedCategory,
  selectedTag,
  initialSearch = '',
}: BlogSidebarProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState(initialSearch);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/blog?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push('/blog');
    }
  };

  return (
    <aside className="space-y-6">
      {/* Search Widget */}
      <div className="bg-surface p-5 border border-surface-border shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5 mb-4">
          Search Articles
        </h3>
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search blog topics..."
            className="w-full min-h-[44px] pl-3.5 pr-10 py-2 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-dark-light hover:text-primary transition-colors"
          >
            <Search size={16} />
          </button>
        </form>
      </div>

      {/* Categories Widget */}
      <div className="bg-surface p-5 border border-surface-border shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5 mb-4 flex items-center justify-between">
          <span>Categories</span>
          <FolderOpen size={14} className="text-primary" />
        </h3>
        <ul className="space-y-2 text-xs">
          <li>
            <Link
              href="/blog"
              className={`flex items-center justify-between py-1.5 hover:text-primary transition-colors ${
                !selectedCategory ? 'text-primary font-bold' : 'text-dark-muted'
              }`}
            >
              <span>All Articles</span>
            </Link>
          </li>
          {MOCK_BLOG_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory?.toLowerCase() === cat.name.toLowerCase();
            return (
              <li key={cat.slug}>
                <Link
                  href={`/blog?category=${encodeURIComponent(cat.name)}`}
                  className={`flex items-center justify-between py-1.5 hover:text-primary transition-colors ${
                    isSelected ? 'text-primary font-bold' : 'text-dark-muted'
                  }`}
                >
                  <span className="capitalize">{cat.name}</span>
                  <span className="text-[11px] text-dark-light bg-surface-gray px-1.5 py-0.5 rounded">
                    ({cat.count})
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Recent Posts Widget */}
      <div className="bg-surface p-5 border border-surface-border shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5 mb-4">
          Recent Articles
        </h3>
        <div className="space-y-3.5">
          {recentPosts.slice(0, 4).map((post) => (
            <div key={post.id} className="flex gap-3 group items-center">
              <div className="relative w-16 h-14 shrink-0 bg-surface-gray overflow-hidden">
                <Image
                  src={post.featuredImage}
                  alt={post.title}
                  fill
                  sizes="64px"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="space-y-1 min-w-0">
                <h4 className="text-xs font-semibold text-dark group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h4>
                <div className="flex items-center gap-1 text-[11px] text-dark-light">
                  <Calendar size={11} className="text-primary" />
                  <span>{post.publishedAt}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Tags Widget */}
      <div className="bg-surface p-5 border border-surface-border shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5 mb-4 flex items-center justify-between">
          <span>Popular Tags</span>
          <Tag size={14} className="text-primary" />
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {MOCK_BLOG_TAGS.map((tag) => {
            const isSelected = selectedTag?.toLowerCase() === tag.toLowerCase();
            return (
              <Link
                key={tag}
                href={`/blog?tag=${encodeURIComponent(tag)}`}
                className={`text-[11px] px-2.5 py-1 border transition-colors ${
                  isSelected
                    ? 'bg-primary text-surface border-primary font-bold'
                    : 'bg-surface-gray text-dark-muted border-surface-border hover:border-primary hover:text-primary'
                }`}
              >
                #{tag}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Newsletter Promo Card */}
      <div className="bg-dark p-5 text-surface text-center space-y-3">
        <div className="w-10 h-10 mx-auto rounded-full bg-primary/20 text-accent flex items-center justify-center">
          <Mail size={20} />
        </div>
        <h4 className="text-xs font-bold uppercase tracking-wider">
          Marketplace Dispatch
        </h4>
        <p className="text-[11px] text-surface-border leading-relaxed">
          Subscribe to receive monthly hardware teardowns, exclusive seller flash discounts, and tech trends.
        </p>
        <div className="pt-1">
          <Link
            href="/#newsletter"
            className="inline-block text-xs font-bold bg-primary hover:bg-primary-dark text-surface px-4 py-2 uppercase tracking-wider transition-colors w-full"
          >
            Subscribe Now
          </Link>
        </div>
      </div>
    </aside>
  );
}
