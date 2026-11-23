'use client';

import * as React from 'react';
import { Product } from '@/types';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductReviewsWidget } from '@/components/modules/reviews';
import { useReviewsStore } from '@/store/reviews-store';

export interface ProductTabsSectionProps {
  product: Product;
}

export const ProductTabsSection: React.FC<ProductTabsSectionProps> = ({ product }) => {
  const [activeTab, setActiveTab] = React.useState<'desc' | 'specs' | 'reviews'>('desc');
  const getReviewsForProduct = useReviewsStore((state) => state.getReviewsForProduct);

  const reviewsCount = React.useMemo(() => {
    return getReviewsForProduct(product.id).length;
  }, [product.id, getReviewsForProduct]);

  return (
    <div id="product-tabs" className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm scroll-mt-20">
      {/* Tab Navigation */}
      <div className="flex border-b border-surface-border gap-2 sm:gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('desc')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'desc'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Description
        </button>

        <button
          onClick={() => setActiveTab('specs')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'specs'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Specifications
        </button>

        <button
          onClick={() => setActiveTab('reviews')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'reviews'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Customer Reviews ({reviewsCount || product.reviewCount})
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-6 text-xs sm:text-sm text-dark-muted leading-relaxed">
        {/* Description Tab */}
        {activeTab === 'desc' && (
          <div className="space-y-4 animate-fadeIn">
            <p>{product.description}</p>
            <p>
              Designed and verified by <strong className="text-dark">{product.vendor.name}</strong>, this product meets the highest standards for performance, reliability, and everyday durability. It includes an official 1-year manufacturer warranty and 30-day money-back guarantee.
            </p>

            <div className="pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-dark mb-2">
                Key Features & Highlights:
              </h4>
              <ul className="space-y-1.5 text-xs text-dark-light">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Precision crafted with industrial-grade composite materials.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Factory calibrated for immediate plug-and-play operation.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Full compatibility with modern smart devices and companion software.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Direct customer warranty support backed by authorized vendor team.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Specifications Tab */}
        {activeTab === 'specs' && (
          <div className="animate-fadeIn">
            <div className="border border-surface-border overflow-hidden">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-surface-border">
                  <tr className="bg-surface-gray">
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Category</td>
                    <td className="px-4 py-3 text-dark-muted">{product.category}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-dark w-1/3">SKU Code</td>
                    <td className="px-4 py-3 text-dark-muted">{product.sku}</td>
                  </tr>
                  <tr className="bg-surface-gray">
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Sold By</td>
                    <td className="px-4 py-3 text-dark-muted">{product.vendor.name}</td>
                  </tr>
                  <tr className="bg-surface-gray">
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Seller Rating</td>
                    <td className="px-4 py-3 text-dark-muted">{product.vendor.rating} ★ (Verified Store)</td>
                  </tr>
                  {product.specifications &&
                    Object.entries(product.specifications).map(([key, val], idx) => (
                      <tr key={key} className={idx % 2 === 0 ? 'bg-surface' : 'bg-surface-gray'}>
                        <td className="px-4 py-3 font-bold text-dark w-1/3">{key}</td>
                        <td className="px-4 py-3 text-dark-muted">{val}</td>
                      </tr>
                    ))}
                  <tr>
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Warranty</td>
                    <td className="px-4 py-3 text-dark-muted">12 Months Manufacturer Warranty</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reviews Tab (Daraz & Amazon Style Customer Reviews) */}
        {activeTab === 'reviews' && (
          <div className="animate-fadeIn">
            <ProductReviewsWidget product={product} />
          </div>
        )}
      </div>
    </div>
  );
};
