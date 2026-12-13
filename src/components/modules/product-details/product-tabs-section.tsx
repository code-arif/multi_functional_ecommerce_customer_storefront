'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Product } from '@/types';
import { cn } from '@/lib/utils';
import { ProductReviewsWidget } from '@/components/modules/reviews';
import { useReviewsStore } from '@/store/reviews-store';
import { sanitizeHtml } from '@/lib/sanitize-html';

export interface ProductTabsSectionProps {
  product: Product;
}

type TabKey = 'description' | 'specifications' | 'reviews';

function normalizeTab(raw: string | null): TabKey {
  const val = (raw || '').toLowerCase();
  if (val === 'specifications' || val === 'specs') return 'specifications';
  if (val === 'reviews') return 'reviews';
  return 'description';
}

const ProductTabsContent: React.FC<ProductTabsSectionProps> = ({ product }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = React.useState<TabKey>(() =>
    normalizeTab(searchParams.get('tab'))
  );

  React.useEffect(() => {
    setActiveTab(normalizeTab(searchParams.get('tab')));
  }, [searchParams]);

  const handleSelectTab = (tab: TabKey) => {
    setActiveTab(tab);
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set('tab', tab);
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  };

  const getReviewsForProduct = useReviewsStore((state) => state.getReviewsForProduct);

  const reviewsCount = React.useMemo(() => {
    return getReviewsForProduct(product.id).length;
  }, [product.id, getReviewsForProduct]);

  const hasHtmlDescription = /<\/?[a-z][\s\S]*>/i.test(product.description || '');

  return (
    <div id="product-tabs" className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm scroll-mt-20">
      {/* Tab Navigation */}
      <div className="flex border-b border-surface-border gap-2 sm:gap-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => handleSelectTab('description')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'description'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Description
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('specifications')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'specifications'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Specifications
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('reviews')}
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
        {activeTab === 'description' && (
          <div className="space-y-4 animate-fadeIn">
            {!product.description?.trim() ? (
              <p className="text-dark-light italic">
                No detailed description provided for this product yet.
              </p>
            ) : hasHtmlDescription ? (
              <div
                className="space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description) }}
              />
            ) : (
              <p className="whitespace-pre-line">{product.description}</p>
            )}
          </div>
        )}

        {/* Specifications Tab */}
        {activeTab === 'specifications' && (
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
                  <tr>
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Seller Rating</td>
                    <td className="px-4 py-3 text-dark-muted">{product.vendor.rating} ★ (Verified Store)</td>
                  </tr>
                  {product.specifications &&
                    Object.entries(product.specifications).map(([key, val], idx) => (
                      <tr key={key} className={idx % 2 === 0 ? 'bg-surface-gray' : 'bg-surface'}>
                        <td className="px-4 py-3 font-bold text-dark w-1/3">{key}</td>
                        <td className="px-4 py-3 text-dark-muted">{val}</td>
                      </tr>
                    ))}
                  {product.tags && product.tags.length > 0 && (
                    <tr className="bg-surface-gray">
                      <td className="px-4 py-3 font-bold text-dark w-1/3">Tags</td>
                      <td className="px-4 py-3 text-dark-muted">{product.tags.join(', ')}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="animate-fadeIn">
            <ProductReviewsWidget product={product} />
          </div>
        )}
      </div>
    </div>
  );
};

export const ProductTabsSection: React.FC<ProductTabsSectionProps> = ({ product }) => {
  return (
    <React.Suspense
      fallback={
        <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm animate-pulse h-48" />
      }
    >
      <ProductTabsContent product={product} />
    </React.Suspense>
  );
};
