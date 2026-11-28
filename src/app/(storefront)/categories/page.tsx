'use client';

import * as React from 'react';
import Link from 'next/link';
import { LayoutGrid, Search, ArrowRight, ChevronRight, Home } from 'lucide-react';
import { useCategoryStore } from '@/store/category-store';

export default function AllCategoriesPage() {
  const { allCategories, isAllLoading, fetchAllCategories } = useCategoryStore();
  const [search, setSearch] = React.useState('');
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    fetchAllCategories();
  }, [fetchAllCategories]);

  const filteredCategories = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allCategories;

    return allCategories.filter((cat) => {
      if (cat.name.toLowerCase().includes(q) || cat.description?.toLowerCase().includes(q)) {
        return true;
      }
      return (cat.children || []).some((sub) => sub.name.toLowerCase().includes(q));
    });
  }, [allCategories, search]);

  return (
    <div className="bg-surface-gray pb-16">
      {/* Header Banner */}
      <div className="bg-dark text-white py-12 border-b border-surface-border">
        <div className="container mx-auto px-4 text-center max-w-2xl space-y-3">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase tracking-wider text-gray-400">
            <Link href="/" className="hover:text-white inline-flex items-center gap-1">
              <Home size={12} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <span className="text-accent font-semibold">All Categories</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
            Browse All Categories
          </h1>
          <p className="text-xs sm:text-sm text-gray-300">
            Explore our complete marketplace taxonomy across every department and subcategory.
          </p>

          {/* Search Box */}
          <div className="pt-4 max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search categories or subcategories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 pl-10 pr-4 text-xs text-dark bg-white focus:outline-none"
              />
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-light"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="container mx-auto px-4 mt-8">
        {isAllLoading && allCategories.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-surface border border-surface-border p-5 h-52 animate-pulse space-y-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-surface-gray shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-surface-gray w-2/3" />
                    <div className="h-3 bg-surface-gray w-1/2" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="h-6 bg-surface-gray w-20" />
                  <div className="h-6 bg-surface-gray w-24" />
                  <div className="h-6 bg-surface-gray w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="bg-surface border border-surface-border p-12 text-center space-y-3">
            <LayoutGrid size={36} className="mx-auto text-dark-light" />
            <h2 className="text-base font-bold text-dark">
              {search ? 'No matching categories found' : 'No categories available yet'}
            </h2>
            <p className="text-xs text-dark-light">
              {search
                ? 'Try clearing your search keyword or browse the full shop catalog.'
                : 'Approved categories added to the catalog will appear here.'}
            </p>
            <div className="pt-2">
              <Link href="/shop" className="sqr-btn-primary text-xs">
                Visit Shop Catalog
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((cat) => {
              const catKey = String(cat.uuid || cat.id);
              const showImage = Boolean(cat.image_url) && !failedImages[catKey];
              const subCategories = cat.children || [];

              return (
                <div
                  key={catKey}
                  className="bg-surface border border-surface-border hover:border-primary hover:shadow-card transition-all p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    {/* Top Row */}
                    <div className="flex items-start gap-4">
                      <Link
                        href={`/shop?category=${cat.slug}`}
                        className="w-16 h-16 shrink-0 bg-surface-gray border border-surface-border flex items-center justify-center overflow-hidden"
                      >
                        {showImage ? (
                          <img
                            src={cat.image_url!}
                            alt={cat.name}
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [catKey]: true }))
                            }
                            className="w-full h-full object-contain p-1.5"
                          />
                        ) : (
                          <LayoutGrid size={24} className="text-dark-light" />
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/shop?category=${cat.slug}`}
                          className="text-base font-bold text-dark hover:text-primary transition-colors block truncate capitalize"
                        >
                          {cat.name}
                        </Link>
                        {typeof cat.products_count === 'number' && (
                          <span className="inline-block mt-1 text-[11px] font-medium text-dark-light">
                            {cat.products_count} {cat.products_count === 1 ? 'product' : 'products'}
                          </span>
                        )}
                        {cat.description && (
                          <p className="text-xs text-dark-light mt-1 line-clamp-2">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Subcategories */}
                    {subCategories.length > 0 && (
                      <div className="pt-3 border-t border-surface-border">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-dark-muted mb-2">
                          Subcategories ({subCategories.length})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {subCategories.map((sub) => (
                            <Link
                              key={String(sub.uuid || sub.id)}
                              href={`/shop?category=${cat.slug}&sub=${sub.slug}`}
                              className="text-[11px] px-2.5 py-1 bg-surface-gray border border-surface-border text-dark hover:border-primary hover:text-primary transition-colors"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-surface-border flex items-center justify-between">
                    <Link
                      href={`/shop?category=${cat.slug}`}
                      className="text-xs font-bold uppercase text-primary hover:underline inline-flex items-center gap-1"
                    >
                      <span>Explore {cat.name}</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
