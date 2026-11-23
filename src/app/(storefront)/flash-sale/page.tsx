'use client';

import * as React from 'react';
import Link from 'next/link';
import { Home, ChevronRight, Zap, ShieldCheck, Truck, RotateCcw, Award } from 'lucide-react';
import { MOCK_PRODUCTS } from '@/data/mock-data';
import {
  FlashSaleHeader,
  FlashSaleVoucherStrip,
  FlashSaleProductCard,
  FlashSaleFilterBar,
} from '@/components/modules/flash-sale';
import { QuickViewModal } from '@/components/modules/product';

export default function FlashSalePage() {
  const [activeSession, setActiveSession] = React.useState('16-00');
  const [selectedCategory, setSelectedCategory] = React.useState('All Deals');
  const [selectedDiscount, setSelectedDiscount] = React.useState('all');
  const [sortBy, setSortBy] = React.useState('discount-desc');

  // Extract unique categories from products
  const categories = React.useMemo(() => {
    const list = Array.from(new Set(MOCK_PRODUCTS.map((p) => p.category)));
    return ['All Deals', ...list];
  }, []);

  // Filter & sort products for flash deals
  const filteredProducts = React.useMemo(() => {
    let result = [...MOCK_PRODUCTS];

    // Session variation (give different mix or stock claim)
    if (activeSession === '12-00') {
      result = result.slice(0, 4);
    }

    // Category filter
    if (selectedCategory !== 'All Deals') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Discount filter
    if (selectedDiscount !== 'all') {
      const minDisc = parseInt(selectedDiscount, 10);
      result = result.filter((p) => {
        const oldPrice = p.oldPrice || p.price * 1.35;
        const disc = p.discountPercentage || Math.round(((oldPrice - p.price) / oldPrice) * 100);
        return disc >= minDisc;
      });
    }

    // Sorting
    result.sort((a, b) => {
      const oldA = a.oldPrice || a.price * 1.35;
      const oldB = b.oldPrice || b.price * 1.35;
      const discA = a.discountPercentage || Math.round(((oldA - a.price) / oldA) * 100);
      const discB = b.discountPercentage || Math.round(((oldB - b.price) / oldB) * 100);

      switch (sortBy) {
        case 'discount-desc':
          return discB - discA;
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating-desc':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

    return result;
  }, [selectedCategory, selectedDiscount, sortBy, activeSession]);

  // Deterministic mock stock percentages per product ID for realistic variation
  const getMockStockClaim = (id: string, index: number) => {
    const presets = [88, 76, 92, 65, 84, 95, 70, 80];
    return presets[index % presets.length];
  };

  return (
    <div className="bg-surface-gray min-h-screen pb-16">
      {/* Breadcrumbs */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <span className="text-primary font-bold flex items-center gap-1">
              <Zap size={13} className="fill-primary" />
              <span>Flash Sale & Mega Deals</span>
            </span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-6 space-y-8">
        {/* Flash Sale Header with Live Countdown & Round Sessions */}
        <FlashSaleHeader
          activeSession={activeSession}
          onSelectSession={setActiveSession}
        />

        {/* Stackable Flash Coupons Claim Strip */}
        <FlashSaleVoucherStrip />

        {/* Multi-Vendor Trust Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-surface p-4 border border-surface-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark">100% Authentic</h4>
              <p className="text-[10px] text-dark-light">Direct from verified brands</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <Truck size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark">Express Dispatch</h4>
              <p className="text-[10px] text-dark-light">Prioritized courier handling</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <RotateCcw size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark">7-Day Free Return</h4>
              <p className="text-[10px] text-dark-light">Hassle-free dispute refunds</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Award size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark">Best Price Promise</h4>
              <p className="text-[10px] text-dark-light">Guaranteed lowest rate</p>
            </div>
          </div>
        </div>

        {/* Filter & Sort Bar */}
        <FlashSaleFilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedDiscount={selectedDiscount}
          onSelectDiscount={setSelectedDiscount}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalDeals={filteredProducts.length}
        />

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-surface p-12 text-center border border-surface-border space-y-3">
            <Zap size={36} className="mx-auto text-dark-light" />
            <h3 className="text-base font-bold text-dark">No Flash Deals Matched</h3>
            <p className="text-xs text-dark-light max-w-sm mx-auto">
              There are currently no flash deals under this discount filter. Try resetting your filter to view all active deals.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All Deals');
                setSelectedDiscount('all');
              }}
              className="sqr-btn text-xs !py-2 !px-4"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product, index) => (
              <FlashSaleProductCard
                key={product.id}
                product={product}
                claimedPercentage={getMockStockClaim(product.id, index)}
                totalStock={30}
              />
            ))}
          </div>
        )}
      </div>

      {/* Global Quick View Modal */}
      <QuickViewModal />
    </div>
  );
}
