'use client';

import * as React from 'react';
import { Product } from '@/types';
import { ProductCard } from '@/components/modules/product/product-card';
import { cn } from '@/lib/utils';

export interface ProductTabsProps {
  products: Product[];
}

export const ProductTabs: React.FC<ProductTabsProps> = ({ products }) => {
  const [activeTab, setActiveTab] = React.useState<'featured' | 'new' | 'sale' | 'rated'>('featured');

  const filteredProducts = React.useMemo(() => {
    switch (activeTab) {
      case 'featured':
        return products.filter((p) => p.featured);
      case 'new':
        return products.filter((p) => p.isNew || p.featured);
      case 'sale':
        return products.filter((p) => p.onSale || p.oldPrice);
      case 'rated':
        return products.filter((p) => p.rating >= 4.7);
      default:
        return products;
    }
  }, [products, activeTab]);

  return (
    <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
      {/* Header with Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-3">
        <div className="section-title mb-0 border-b-0 pb-0">
          <h3>Marketplace Products</h3>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          {[
            { id: 'featured', label: 'Featured' },
            { id: 'new', label: 'New Arrivals' },
            { id: 'sale', label: 'On Sale' },
            { id: 'rated', label: 'Top Rated' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all focus:outline-none border-b-2',
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-dark-light hover:text-dark'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.slice(0, 8).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
