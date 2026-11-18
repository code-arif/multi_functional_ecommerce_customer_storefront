'use client';

import * as React from 'react';
import { Product } from '@/types';
import { SectionTitle2 } from '../section-title';
import { MiniProductItem } from '../mini-product-item';

export interface SidebarBestSellerProps {
  products: Product[];
}

export const SidebarBestSeller: React.FC<SidebarBestSellerProps> = ({ products }) => {
  const [page, setPage] = React.useState(0);
  const itemsPerPage = 4;

  const bestSellers = React.useMemo(() => {
    return [...products].sort((a, b) => b.reviewCount - a.reviewCount);
  }, [products]);

  const totalPages = Math.ceil(bestSellers.length / itemsPerPage) || 1;

  const handlePrev = () => {
    setPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNext = () => {
    setPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  const visibleProducts = bestSellers.slice(
    page * itemsPerPage,
    (page + 1) * itemsPerPage
  );

  return (
    <div className="bg-surface p-3.5 border border-surface-border shadow-sm">
      <SectionTitle2
        title="Best Seller"
        hasControls
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <div className="space-y-1">
        {visibleProducts.map((product) => (
          <MiniProductItem key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
