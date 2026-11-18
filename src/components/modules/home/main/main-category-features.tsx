'use client';

import * as React from 'react';
import { Product } from '@/types';
import { SectionTitle2 } from '../section-title';
import { MiniProductItem } from '../mini-product-item';

export interface MainCategoryFeaturesProps {
  products: Product[];
}

interface CategoryColumnProps {
  title: string;
  items: Product[];
}

const CategoryColumn: React.FC<CategoryColumnProps> = ({ title, items }) => {
  const [page, setPage] = React.useState(0);
  const itemsPerPage = 4;
  const totalPages = Math.ceil(items.length / itemsPerPage) || 1;

  const handlePrev = () => {
    setPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNext = () => {
    setPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  const visibleItems = items.slice(
    page * itemsPerPage,
    (page + 1) * itemsPerPage
  );

  return (
    <div className="bg-surface p-4 border border-surface-border shadow-sm">
      <SectionTitle2
        title={title}
        hasControls
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <div className="space-y-1">
        {visibleItems.map((product) => (
          <MiniProductItem key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export const MainCategoryFeatures: React.FC<MainCategoryFeaturesProps> = ({ products }) => {
  // 1. New Products
  const newProducts = React.useMemo(() => {
    const list = products.filter((p) => p.isNew);
    return list.length >= 4 ? list : products.slice(0, 8);
  }, [products]);

  // 2. Most Viewed (high review count)
  const mostViewed = React.useMemo(() => {
    return [...products].sort((a, b) => b.reviewCount - a.reviewCount);
  }, [products]);

  // 3. Hot Sale (discount or onSale)
  const hotSale = React.useMemo(() => {
    const list = products.filter((p) => p.onSale || p.discountPercentage);
    return list.length >= 4 ? list : products.slice(4, 12);
  }, [products]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <CategoryColumn title="New Products" items={newProducts} />
      <CategoryColumn title="Most Viewed" items={mostViewed} />
      <CategoryColumn title="Hot Sale" items={hotSale} />
    </div>
  );
};
