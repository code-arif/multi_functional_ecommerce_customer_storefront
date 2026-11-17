'use client';

import * as React from 'react';
import { Product } from '@/types';
import { ProductCard } from '@/components/modules/product';

export interface RelatedProductsProps {
  currentProductId: string;
  category: string;
  products: Product[];
}

export const RelatedProducts: React.FC<RelatedProductsProps> = ({
  currentProductId,
  category,
  products,
}) => {
  const related = products
    .filter((p) => p.id !== currentProductId)
    .slice(0, 4);

  if (related.length === 0) return null;

  return (
    <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
      <div className="section-title">
        <h3>Related Products</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {related.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
};
