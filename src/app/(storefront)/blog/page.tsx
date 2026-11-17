'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  ChevronRight,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  FileQuestion,
  Search,
} from 'lucide-react';
import { MOCK_BLOG_POSTS } from '@/data/mock-data';
import { BlogPost } from '@/types';
import { BlogCard, BlogSidebar } from '@/components/modules/blog';
import { BrandSlider } from '@/components/modules/home/brand-slider';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';

function BlogCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoryParam = searchParams.get('category');
  const tagParam = searchParams.get('tag');
  const searchParam = searchParams.get('search');
  const sortParam = searchParams.get('sort') || 'newest';

  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [showMobileSidebar, setShowMobileSidebar] = React.useState(false);

  const postsPerPage = 6;

  // Filter posts
  const filteredPosts = React.useMemo(() => {
    return MOCK_BLOG_POSTS.filter((post) => {
      // Category filter
      if (
        categoryParam &&
        post.category.toLowerCase() !== categoryParam.toLowerCase()
      ) {
        return false;
      }
      // Tag filter
      if (
        tagParam &&
        !post.tags.some((t) => t.toLowerCase() === tagParam.toLowerCase())
      ) {
        return false;
      }
      // Search term filter
      if (searchParam) {
        const query = searchParam.toLowerCase();
        const matchesTitle = post.title.toLowerCase().includes(query);
        const matchesExcerpt = post.excerpt.toLowerCase().includes(query);
        const matchesContent = post.content.toLowerCase().includes(query);
        if (!matchesTitle && !matchesExcerpt && !matchesContent) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortParam === 'comments') {
        return b.commentsCount - a.commentsCount;
      }
      if (sortParam === 'oldest') {
        return a.id.localeCompare(b.id);
      }
      // default newest
      return b.id.localeCompare(a.id);
    });
  }, [categoryParam, tagParam, searchParam, sortParam]);

  // Pagination
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage) || 1;
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );

  const clearAllFilters = () => {
    router.push('/blog');
  };

  const breadcrumbItems = [
    { name: 'Home', url: 'https://z-shop.example.com' },
    { name: 'Blog', url: 'https://z-shop.example.com/blog' },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbItems} />

      {/* Breadcrumb Area */}
      <div className="bg-surface-gray border-b border-surface-border py-3">
        <div className="container mx-auto px-4">
          <nav aria-label="breadcrumb" className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight size={12} className="text-dark-muted" />
            <span className="text-dark font-semibold capitalize">Blog & Articles</span>
            {categoryParam && (
              <>
                <ChevronRight size={12} className="text-dark-muted" />
                <span className="text-primary font-semibold capitalize">{categoryParam}</span>
              </>
            )}
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:py-12 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-surface-border pb-4">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-primary">
              Marketplace Insights
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">
              Hardware Reviews & E-Commerce Trends
            </h1>
          </div>
          <p className="text-xs text-dark-muted max-w-md">
            Expert analysis, multi-vendor architectural insights, and hands-on reviews of the latest sound and display hardware.
          </p>
        </div>

        {/* Active Filter Pills (if any) */}
        {(categoryParam || tagParam || searchParam) && (
          <div className="flex flex-wrap items-center gap-2 p-3 bg-surface-gray border border-surface-border text-xs">
            <span className="font-bold text-dark uppercase tracking-wider text-[11px]">
              Active Filters:
            </span>
            {categoryParam && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark">
                <span>Category: {categoryParam}</span>
                <Link href="/blog" className="text-dark-muted hover:text-primary">
                  <X size={12} />
                </Link>
              </span>
            )}
            {tagParam && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark">
                <span>Tag: #{tagParam}</span>
                <Link href="/blog" className="text-dark-muted hover:text-primary">
                  <X size={12} />
                </Link>
              </span>
            )}
            {searchParam && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border text-dark">
                <span>Search: &ldquo;{searchParam}&rdquo;</span>
                <Link href="/blog" className="text-dark-muted hover:text-primary">
                  <X size={12} />
                </Link>
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="text-xs font-bold text-primary hover:underline ml-2"
            >
              Reset All
            </button>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar (Desktop) */}
          <div className="hidden lg:block lg:col-span-4 xl:col-span-3">
            <BlogSidebar
              recentPosts={MOCK_BLOG_POSTS}
              selectedCategory={categoryParam}
              selectedTag={tagParam}
              initialSearch={searchParam || ''}
            />
          </div>

          {/* Right Post Feed Area */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Toolbar */}
            <div className="bg-surface p-3 sm:p-4 border border-surface-border flex flex-wrap items-center justify-between gap-3 shadow-sm">
              {/* Mobile Filter Button */}
              <button
                type="button"
                onClick={() => setShowMobileSidebar(!showMobileSidebar)}
                className="lg:hidden inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-dark border border-surface-border px-3 py-2 hover:border-primary transition-colors"
              >
                <SlidersHorizontal size={14} className="text-primary" />
                <span>{showMobileSidebar ? 'Hide Sidebar' : 'Filter & Topics'}</span>
              </button>

              <div className="text-xs text-dark-muted">
                Showing <strong className="text-dark">{filteredPosts.length}</strong> articles
              </div>

              {/* View Switcher & Sorting */}
              <div className="flex items-center gap-4">
                {/* Sort dropdown */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-dark-light hidden sm:inline">Sort:</span>
                  <select
                    value={sortParam}
                    onChange={(e) => {
                      const params = new URLSearchParams(searchParams.toString());
                      params.set('sort', e.target.value);
                      router.push(`/blog?${params.toString()}`);
                    }}
                    className="text-xs bg-surface border border-surface-border px-2.5 py-1.5 text-dark focus:border-primary focus:outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="comments">Most Commented</option>
                    <option value="oldest">Oldest First</option>
                  </select>
                </div>

                {/* View toggles */}
                <div className="flex items-center border border-surface-border">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-2 transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-primary text-surface'
                        : 'bg-surface text-dark-light hover:text-dark'
                    }`}
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-2 transition-colors ${
                      viewMode === 'list'
                        ? 'bg-primary text-surface'
                        : 'bg-surface text-dark-light hover:text-dark'
                    }`}
                  >
                    <List size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Sidebar Dropdown */}
            {showMobileSidebar && (
              <div className="lg:hidden p-4 bg-surface-gray border border-surface-border">
                <BlogSidebar
                  recentPosts={MOCK_BLOG_POSTS}
                  selectedCategory={categoryParam}
                  selectedTag={tagParam}
                  initialSearch={searchParam || ''}
                />
              </div>
            )}

            {/* Post Feed */}
            {paginatedPosts.length > 0 ? (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                    : 'space-y-6'
                }
              >
                {paginatedPosts.map((post) => (
                  <BlogCard key={post.id} post={post} viewMode={viewMode} />
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-surface border border-surface-border space-y-4">
                <FileQuestion size={40} className="mx-auto text-dark-light" />
                <h3 className="text-base font-bold text-dark">No Articles Found</h3>
                <p className="text-xs text-dark-muted max-w-sm mx-auto">
                  We couldn&apos;t find any articles matching your search criteria. Try adjusting your search query or removing active filters.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 bg-primary text-surface font-bold text-xs uppercase tracking-wider hover:bg-primary-dark transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-6">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`min-h-[40px] min-w-[40px] text-xs font-bold border transition-colors ${
                        currentPage === pageNum
                          ? 'bg-primary text-surface border-primary'
                          : 'bg-surface text-dark border-surface-border hover:border-primary hover:text-primary'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Partner Brands */}
        <section className="space-y-4 pt-8 border-t border-surface-border">
          <div className="text-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-dark-muted">
              Marketplace Brand Partners
            </h3>
          </div>
          <BrandSlider />
        </section>
      </div>
    </>
  );
}

export default function BlogPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container mx-auto px-4 py-20 text-center text-xs text-dark-light">
          Loading blog articles...
        </div>
      }
    >
      <BlogCatalog />
    </React.Suspense>
  );
}
