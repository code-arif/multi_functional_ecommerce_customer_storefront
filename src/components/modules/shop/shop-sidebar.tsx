'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, ChevronDown, ChevronRight, ShieldCheck, Tag } from 'lucide-react';
import { DualRangeSlider } from '@/components/ui';
import { MOCK_CATEGORIES, MOCK_VENDORS } from '@/data/mock-data';
import { formatPrice, cn } from '@/lib/utils';

export interface ShopSidebarProps {
  selectedCategory?: string;
  selectedSubCategory?: string;
  selectedVendor?: string;
  priceRange: [number, number];
  onCategorySelect: (slug?: string) => void;
  onSubCategorySelect: (slug?: string) => void;
  onVendorSelect: (slug?: string) => void;
  onPriceChange: (range: [number, number]) => void;
  onApplyPrice: () => void;
  onTagSelect: (tag: string) => void;
}

const TAGS = ['4k-drone', 'headphones', 'gaming', 'smartwatch', 'dslr', 'powerbank', 'audio'];

export const ShopSidebar: React.FC<ShopSidebarProps> = ({
  selectedCategory,
  selectedSubCategory,
  selectedVendor,
  priceRange,
  onCategorySelect,
  onSubCategorySelect,
  onVendorSelect,
  onPriceChange,
  onApplyPrice,
  onTagSelect,
}) => {
  const [expandedCategory, setExpandedCategory] = React.useState<string | null>(
    selectedCategory || null
  );

  return (
    <div className="space-y-6 text-xs">
      {/* 1. Category Tree Widget (Z-SHOP signature title bar) */}
      <div className="border border-surface-border bg-surface shadow-sm overflow-hidden">
        <div className="bg-primary text-white p-3 font-bold uppercase text-xs tracking-wider flex items-center gap-2">
          <Menu size={16} />
          <span>Categories</span>
        </div>
        <ul className="divide-y divide-surface-border/60">
          <li className="px-3 py-2">
            <button
              onClick={() => onCategorySelect(undefined)}
              className={cn(
                'w-full text-left font-semibold transition-colors flex items-center justify-between',
                !selectedCategory ? 'text-primary font-bold' : 'text-dark hover:text-primary'
              )}
            >
              <span>All Products</span>
            </button>
          </li>
          {MOCK_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            const hasSubs = cat.subCategories && cat.subCategories.length > 0;
            const isExpanded = expandedCategory === cat.slug || isSelected;

            return (
              <li key={cat.id} className="px-3 py-2">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => onCategorySelect(cat.slug)}
                    className={cn(
                      'text-left font-medium transition-colors flex-1',
                      isSelected ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                    )}
                  >
                    {cat.name}
                  </button>
                  {hasSubs && (
                    <button
                      onClick={() => setExpandedCategory(isExpanded ? null : cat.slug)}
                      className="p-1 text-dark-light hover:text-primary"
                    >
                      <ChevronDown
                        size={13}
                        className={cn('transition-transform', isExpanded && 'rotate-180')}
                      />
                    </button>
                  )}
                </div>

                {/* Subcategories */}
                {hasSubs && isExpanded && (
                  <ul className="pl-3 mt-1.5 space-y-1 border-l-2 border-primary/30">
                    {cat.subCategories?.map((sub) => (
                      <li key={sub.id}>
                        <button
                          onClick={() => onSubCategorySelect(sub.slug)}
                          className={cn(
                            'block w-full text-left text-[11px] py-0.5 transition-colors',
                            selectedSubCategory === sub.slug
                              ? 'text-primary font-bold'
                              : 'text-dark-light hover:text-primary'
                          )}
                        >
                          {sub.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* 2. Filter by Price Widget */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-4">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Filter by Price
        </h4>
        <div className="space-y-3 pt-1">
          <DualRangeSlider
            min={0}
            max={1500}
            step={25}
            value={priceRange}
            onValueChange={onPriceChange}
          />
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-semibold text-dark">
              Price: <span className="text-primary">{formatPrice(priceRange[0])}</span> —{' '}
              <span className="text-primary">{formatPrice(priceRange[1])}</span>
            </span>
            <button
              onClick={onApplyPrice}
              className="px-3 py-1 bg-dark text-white hover:bg-primary text-[10px] font-bold uppercase transition-colors"
            >
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* 3. Multi-Vendor Filter Widget */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Marketplace Sellers
        </h4>
        <ul className="space-y-2">
          {MOCK_VENDORS.map((v) => {
            const isSelected = selectedVendor === v.slug;
            return (
              <li key={v.id}>
                <button
                  onClick={() => onVendorSelect(isSelected ? undefined : v.slug)}
                  className={cn(
                    'w-full flex items-center justify-between text-left transition-colors',
                    isSelected ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                  )}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <ChevronRight size={12} className={isSelected ? 'text-primary' : 'text-dark-light'} />
                    <span className="truncate">{v.name}</span>
                    {v.verified && (
                      <ShieldCheck size={12} className="text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] text-dark-light">({v.rating}★)</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 4. Product Tags Widget */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Product Tags
        </h4>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => onTagSelect(tag)}
              className="px-2.5 py-1 bg-surface-gray hover:bg-primary hover:text-white border border-surface-border text-dark text-[10px] font-medium uppercase transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Promotional Sidebar Banner */}
      <div className="border border-surface-border overflow-hidden group relative">
        <Link href="/shop" className="block relative aspect-[4/5] bg-surface-gray">
          <Image
            src="/images/banner/banner_shop.jpg"
            alt="Promotional Shop Banner"
            fill
            sizes="300px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>
    </div>
  );
};
