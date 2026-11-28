'use client';

import * as React from 'react';
import Link from 'next/link';
import { LayoutGrid, ArrowRight } from 'lucide-react';
import { SectionTitle } from './section-title';
import { useCategoryStore } from '@/store/category-store';

export const DarazCategorySection: React.FC = () => {
  const { popularCategories, isPopularLoading, fetchPopularCategories } = useCategoryStore();
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    fetchPopularCategories(16);
  }, [fetchPopularCategories]);

  return (
    <div id="hp-categories" className="bg-surface p-4 sm:p-6 border border-surface-border shadow-sm space-y-5">
      {/* Section Header */}
      <SectionTitle
        icon={<LayoutGrid size={18} />}
        title="Popular Categories"
      >
        <Link
          href="/categories"
          className="text-xs font-bold uppercase text-primary hover:underline flex items-center gap-1 -mb-[1px]"
        >
          <span>All Categories</span>
          <ArrowRight size={12} />
        </Link>
      </SectionTitle>

      {/* 16-Category Grid ordered by max orders (8 columns x 2 rows on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-3">
        {isPopularLoading && popularCategories.length === 0 ? (
          Array.from({ length: 16 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-surface p-3 border border-surface-border flex flex-col items-center justify-between h-[135px] sm:h-[145px] animate-pulse"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-surface-gray mb-1.5" />
              <div className="h-3 w-20 bg-surface-gray rounded" />
            </div>
          ))
        ) : popularCategories.length === 0 ? (
          <div className="col-span-full py-10 text-center text-xs text-dark-light">
            No categories available yet.
          </div>
        ) : (
          popularCategories.slice(0, 16).map((cat) => {
            const showImage = Boolean(cat.image_url) && !failedImages[cat.uuid];

            return (
              <Link
                key={cat.uuid}
                href={`/shop?category=${cat.slug}`}
                className="bg-surface p-3 border border-surface-border hover:border-primary hover:shadow-card transition-all duration-300 flex flex-col items-center justify-between text-center group rounded-none h-[135px] sm:h-[145px]"
              >
                {/* Category Image or Clean Fallback */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 relative mb-1.5 flex items-center justify-center overflow-hidden bg-surface-gray/50">
                  {showImage ? (
                    <img
                      src={cat.image_url!}
                      alt={cat.name}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [cat.uuid]: true }))
                      }
                      className="w-full h-full object-contain p-1 group-hover:scale-108 transition-transform duration-300"
                    />
                  ) : (
                    <LayoutGrid
                      size={26}
                      className="text-dark-light group-hover:text-primary transition-colors"
                    />
                  )}
                </div>

                {/* Category Name */}
                <div className="w-full">
                  <h4 className="text-xs sm:text-[13px] font-medium text-dark group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                    {cat.name}
                  </h4>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
};
