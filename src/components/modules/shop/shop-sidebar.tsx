'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Menu,
  ChevronDown,
  ShieldCheck,
  Search,
  Star,
  Sparkles,
  Check,
  Video,
  PackageCheck,
  Flame,
  Tag,
} from 'lucide-react';
import { DualRangeSlider } from '@/components/ui';
import { ShopFiltersData } from '@/lib/api/modules/product.api';
import { formatPrice, cn } from '@/lib/utils';
import { isExternalImageUrl, useCmsPositionBanners } from '@/hooks/use-cms-banners';

export interface ShopSidebarProps {
  filtersMeta: ShopFiltersData | null;
  filtersLoading?: boolean;
  selectedCategory?: string;
  selectedSubCategory?: string;
  selectedBrands: string[];
  selectedVendors: string[];
  ownerType?: 'all' | 'platform' | 'vendor';
  priceBounds: [number, number];
  priceRange: [number, number];
  minRating?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  featuredOnly?: boolean;
  newOnly?: boolean;
  bestsellerOnly?: boolean;
  hasVideoOnly?: boolean;
  productType?: 'simple' | 'variable';
  selectedTag?: string;
  onCategorySelect: (slug?: string) => void;
  onSubCategorySelect: (catSlug: string, subSlug?: string) => void;
  onToggleBrand: (slug: string) => void;
  onToggleVendor: (slug: string) => void;
  onOwnerTypeChange: (ownerType: 'all' | 'platform' | 'vendor') => void;
  onPriceChange: (range: [number, number]) => void;
  onApplyPrice: (range?: [number, number]) => void;
  onRatingChange: (rating?: number) => void;
  onToggleFlag: (
    key: 'in_stock' | 'on_sale' | 'featured' | 'new' | 'bestseller' | 'has_video',
    value: boolean
  ) => void;
  onTypeChange: (type?: 'simple' | 'variable') => void;
  onTagSelect: (tag?: string) => void;
}

export const ShopSidebar: React.FC<ShopSidebarProps> = ({
  filtersMeta,
  filtersLoading = false,
  selectedCategory,
  selectedSubCategory,
  selectedBrands,
  selectedVendors,
  ownerType = 'all',
  priceBounds,
  priceRange,
  minRating,
  inStockOnly = false,
  onSaleOnly = false,
  featuredOnly = false,
  newOnly = false,
  bestsellerOnly = false,
  hasVideoOnly = false,
  productType,
  selectedTag,
  onCategorySelect,
  onSubCategorySelect,
  onToggleBrand,
  onToggleVendor,
  onOwnerTypeChange,
  onPriceChange,
  onApplyPrice,
  onRatingChange,
  onToggleFlag,
  onTypeChange,
  onTagSelect,
}) => {
  const [expandedCategory, setExpandedCategory] = React.useState<string | null>(
    selectedCategory || null
  );
  const sidebarBanners = useCmsPositionBanners('shop_sidebar');
  const sidebarBanner = sidebarBanners[0];
  const sidebarBannerSrc = sidebarBanner?.image_url || '/images/banner/banner_shop.jpg';
  );
  const [brandSearch, setBrandSearch] = React.useState('');
  const [vendorSearch, setVendorSearch] = React.useState('');

  React.useEffect(() => {
    if (selectedCategory) {
      setExpandedCategory(selectedCategory);
    }
  }, [selectedCategory]);

  const categories = filtersMeta?.categories || [];
  const brands = React.useMemo(() => {
    const list = filtersMeta?.brands || [];
    const q = brandSearch.trim().toLowerCase();
    return q ? list.filter((b) => b.name.toLowerCase().includes(q)) : list;
  }, [filtersMeta?.brands, brandSearch]);

  const vendors = React.useMemo(() => {
    const list = filtersMeta?.vendors || [];
    const q = vendorSearch.trim().toLowerCase();
    return q ? list.filter((v) => v.name.toLowerCase().includes(q)) : list;
  }, [filtersMeta?.vendors, vendorSearch]);

  const tags = filtersMeta?.tags || [];
  const counts = filtersMeta?.counts;

  const sliderMin = priceBounds[0];
  const sliderMax = Math.max(priceBounds[1], sliderMin + 100);
  const step = Math.max(1, Math.round((sliderMax - sliderMin) / 60));

  const quickToggleOptions: Array<{
    key: 'in_stock' | 'on_sale' | 'featured' | 'new' | 'bestseller' | 'has_video';
    label: string;
    active: boolean;
    count?: number;
    icon: React.ReactNode;
  }> = [
    {
      key: 'in_stock',
      label: 'In Stock Only',
      active: inStockOnly,
      count: counts?.in_stock,
      icon: <PackageCheck size={13} className="text-emerald-600" />,
    },
    {
      key: 'on_sale',
      label: 'On Sale / Deals',
      active: onSaleOnly,
      count: counts?.on_sale,
      icon: <Tag size={13} className="text-rose-600" />,
    },
    {
      key: 'featured',
      label: 'Featured Picks',
      active: featuredOnly,
      count: counts?.featured,
      icon: <Sparkles size={13} className="text-amber-600" />,
    },
    {
      key: 'new',
      label: 'New Arrivals',
      active: newOnly,
      count: counts?.new,
      icon: <Flame size={13} className="text-primary" />,
    },
    {
      key: 'bestseller',
      label: 'Bestsellers',
      active: bestsellerOnly,
      icon: <Star size={13} className="text-amber-500" />,
    },
    {
      key: 'has_video',
      label: 'With Product Video',
      active: hasVideoOnly,
      count: counts?.has_video,
      icon: <Video size={13} className="text-blue-600" />,
    },
  ];

  return (
    <div className="space-y-5 text-xs">
      {/* 1. Category Tree Widget */}
      <div className="border border-surface-border bg-surface shadow-sm overflow-hidden">
        <div className="bg-primary text-white p-3 font-bold uppercase text-xs tracking-wider flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Menu size={16} />
            <span>Categories</span>
          </div>
          {counts?.total !== undefined && (
            <span className="text-[10px] font-semibold bg-white/20 px-1.5 py-0.5 rounded">
              {counts.total}
            </span>
          )}
        </div>

        {filtersLoading && categories.length === 0 ? (
          <div className="p-3 space-y-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-5 bg-surface-gray animate-pulse" />
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-surface-border/60 max-h-80 overflow-y-auto">
            <li className="px-3 py-2">
              <button
                type="button"
                onClick={() => onCategorySelect(undefined)}
                className={cn(
                  'w-full text-left font-semibold transition-colors flex items-center justify-between',
                  !selectedCategory ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                )}
              >
                <span>All Products</span>
                {counts?.total !== undefined && (
                  <span className="text-[10px] text-dark-light">({counts.total})</span>
                )}
              </button>
            </li>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              const hasSubs = cat.children && cat.children.length > 0;
              const isExpanded = expandedCategory === cat.slug || isSelected;

              return (
                <li key={cat.uuid} className="px-3 py-2">
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => onCategorySelect(isSelected && !selectedSubCategory ? undefined : cat.slug)}
                      className={cn(
                        'text-left font-medium transition-colors flex-1 flex items-center justify-between gap-2 min-w-0',
                        isSelected ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                      )}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-[10px] text-dark-light shrink-0">
                        ({cat.products_count})
                      </span>
                    </button>
                    {hasSubs && (
                      <button
                        type="button"
                        onClick={() => setExpandedCategory(isExpanded ? null : cat.slug)}
                        className="p-1 text-dark-light hover:text-primary shrink-0"
                        aria-label={`Toggle ${cat.name} subcategories`}
                      >
                        <ChevronDown
                          size={13}
                          className={cn('transition-transform', isExpanded && 'rotate-180')}
                        />
                      </button>
                    )}
                  </div>

                  {hasSubs && isExpanded && (
                    <ul className="pl-3 mt-1.5 space-y-1 border-l-2 border-primary/30">
                      {cat.children.map((sub) => (
                        <li key={sub.uuid}>
                          <button
                            type="button"
                            onClick={() =>
                              onSubCategorySelect(
                                cat.slug,
                                selectedSubCategory === sub.slug ? undefined : sub.slug
                              )
                            }
                            className={cn(
                              'w-full flex items-center justify-between gap-2 text-left text-[11px] py-0.5 transition-colors',
                              selectedSubCategory === sub.slug
                                ? 'text-primary font-bold'
                                : 'text-dark-light hover:text-primary'
                            )}
                          >
                            <span className="truncate">{sub.name}</span>
                            <span className="text-[10px] shrink-0">({sub.products_count})</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* 2. Quick Highlights & Deals */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Quick Highlights
        </h4>
        <div className="space-y-2">
          {quickToggleOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => onToggleFlag(opt.key, !opt.active)}
              className={cn(
                'w-full flex items-center justify-between gap-2 px-2.5 py-1.5 border text-left transition-colors',
                opt.active
                  ? 'border-primary bg-primary/5 text-primary font-bold'
                  : 'border-surface-border bg-surface hover:border-primary/50 text-dark'
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                {opt.icon}
                <span className="truncate">{opt.label}</span>
              </span>
              <span className="flex items-center gap-1.5 shrink-0">
                {opt.count !== undefined && (
                  <span className="text-[10px] text-dark-light">({opt.count})</span>
                )}
                {opt.active && <Check size={12} className="text-primary" />}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Dynamic Price Range Filter */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-4">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Filter by Price
        </h4>
        <div className="space-y-3 pt-1">
          <DualRangeSlider
            min={sliderMin}
            max={sliderMax}
            step={step}
            value={[
              Math.max(sliderMin, Math.min(priceRange[0], sliderMax)),
              Math.min(sliderMax, Math.max(priceRange[1], sliderMin)),
            ]}
            onValueChange={onPriceChange}
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-dark-light block mb-0.5 uppercase">Min</label>
              <input
                type="number"
                min={sliderMin}
                max={priceRange[1]}
                value={priceRange[0]}
                onChange={(e) => {
                  const val = Math.max(sliderMin, Number(e.target.value) || 0);
                  onPriceChange([val, Math.max(val, priceRange[1])]);
                }}
                className="w-full h-8 px-2 border border-surface-border text-xs focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-[10px] text-dark-light block mb-0.5 uppercase">Max</label>
              <input
                type="number"
                min={priceRange[0]}
                max={sliderMax}
                value={priceRange[1]}
                onChange={(e) => {
                  const val = Math.min(sliderMax, Number(e.target.value) || sliderMax);
                  onPriceChange([Math.min(priceRange[0], val), val]);
                }}
                className="w-full h-8 px-2 border border-surface-border text-xs focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-semibold text-dark">
              <span className="text-primary">{formatPrice(priceRange[0])}</span> —{' '}
              <span className="text-primary">{formatPrice(priceRange[1])}</span>
            </span>
            <button
              type="button"
              onClick={() => onApplyPrice(priceRange)}
              className="px-3 py-1.5 bg-dark text-white hover:bg-primary text-[10px] font-bold uppercase transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      </div>

      {/* 4. Multi-Select Brands */}
      {((filtersMeta?.brands?.length || 0) > 0 || filtersLoading) && (
        <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
          <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2 flex items-center justify-between">
            <span>Brands</span>
            {selectedBrands.length > 0 && (
              <span className="text-[10px] bg-primary text-white px-1.5 py-0.5 rounded-full">
                {selectedBrands.length}
              </span>
            )}
          </h4>

          {(filtersMeta?.brands?.length || 0) > 6 && (
            <div className="relative">
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                placeholder="Search brands..."
                className="w-full h-7 pl-7 pr-2 border border-surface-border text-[11px] focus:outline-none focus:border-primary"
              />
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-dark-light" />
            </div>
          )}

          <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const checked = selectedBrands.includes(brand.slug);
              return (
                <li key={brand.uuid}>
                  <button
                    type="button"
                    onClick={() => onToggleBrand(brand.slug)}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 text-left py-1 transition-colors',
                      checked ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn(
                          'w-3.5 h-3.5 border flex items-center justify-center shrink-0',
                          checked
                            ? 'bg-primary border-primary text-white'
                            : 'border-surface-border bg-surface'
                        )}
                      >
                        {checked && <Check size={10} />}
                      </span>
                      <span className="truncate">{brand.name}</span>
                    </span>
                    <span className="text-[10px] text-dark-light shrink-0">
                      ({brand.products_count})
                    </span>
                  </button>
                </li>
              );
            })}
            {brands.length === 0 && (
              <li className="text-[11px] text-dark-light py-1">No matching brands</li>
            )}
          </ul>
        </div>
      )}

      {/* 5. Seller Ownership & Verified Marketplace Sellers */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Marketplace Sellers
        </h4>

        {/* Store Type Toggle */}
        <div className="grid grid-cols-3 gap-1 text-[10px] font-bold uppercase">
          {[
            { value: 'all', label: 'All' },
            { value: 'platform', label: 'Official' },
            { value: 'vendor', label: 'Vendors' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onOwnerTypeChange(opt.value as 'all' | 'platform' | 'vendor')}
              className={cn(
                'py-1.5 border text-center transition-colors',
                ownerType === opt.value
                  ? 'border-primary bg-primary text-white'
                  : 'border-surface-border bg-surface-gray text-dark hover:border-primary/50'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {(filtersMeta?.vendors?.length || 0) > 6 && (
          <div className="relative">
            <input
              type="text"
              value={vendorSearch}
              onChange={(e) => setVendorSearch(e.target.value)}
              placeholder="Search sellers..."
              className="w-full h-7 pl-7 pr-2 border border-surface-border text-[11px] focus:outline-none focus:border-primary"
            />
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-dark-light" />
          </div>
        )}

        <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {vendors.map((v) => {
            const checked = selectedVendors.includes(v.slug);
            return (
              <li key={v.uuid}>
                <button
                  type="button"
                  onClick={() => onToggleVendor(v.slug)}
                  className={cn(
                    'w-full flex items-center justify-between gap-2 text-left py-1 transition-colors',
                    checked ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'w-3.5 h-3.5 border flex items-center justify-center shrink-0',
                        checked
                          ? 'bg-primary border-primary text-white'
                          : 'border-surface-border bg-surface'
                      )}
                    >
                      {checked && <Check size={10} />}
                    </span>
                    <span className="truncate">{v.name}</span>
                    <ShieldCheck size={12} className="text-emerald-600 shrink-0" />
                  </span>
                  <span className="text-[10px] text-dark-light shrink-0">
                    ({v.products_count})
                  </span>
                </button>
              </li>
            );
          })}
          {vendors.length === 0 && !filtersLoading && (
            <li className="text-[11px] text-dark-light py-1">No matching sellers</li>
          )}
        </ul>
      </div>

      {/* 6. Minimum Customer Rating */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-2.5">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Customer Rating
        </h4>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((stars) => {
            const active = minRating === stars;
            return (
              <button
                key={stars}
                type="button"
                onClick={() => onRatingChange(active ? undefined : stars)}
                className={cn(
                  'w-full flex items-center justify-between px-2 py-1 border text-left transition-colors',
                  active
                    ? 'border-primary bg-primary/5 text-primary font-bold'
                    : 'border-transparent hover:bg-surface-gray text-dark'
                )}
              >
                <span className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={12}
                      className={
                        idx < stars
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300'
                      }
                    />
                  ))}
                  <span className="ml-1 text-[11px]">&amp; Up</span>
                </span>
                {active && <Check size={12} className="text-primary" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7. Product Type */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-2.5">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Product Type
        </h4>
        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold uppercase">
          {[
            { value: undefined, label: 'All' },
            { value: 'simple', label: 'Single' },
            { value: 'variable', label: 'Variants' },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onTypeChange(opt.value as 'simple' | 'variable' | undefined)}
              className={cn(
                'py-1.5 border text-center transition-colors',
                productType === opt.value
                  ? 'border-primary bg-primary text-white'
                  : 'border-surface-border bg-surface-gray text-dark hover:border-primary/50'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 8. Popular Product Tags */}
      {tags.length > 0 && (
        <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
          <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
            Popular Tags
          </h4>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {tags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagSelect(active ? undefined : tag)}
                  className={cn(
                    'px-2.5 py-1 border text-[10px] font-medium uppercase transition-colors',
                    active
                      ? 'bg-primary border-primary text-white font-bold'
                      : 'bg-surface-gray border-surface-border text-dark hover:bg-primary hover:text-white'
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 9. Promotional Sidebar Banner */}
      <div className="border border-surface-border overflow-hidden group relative">
        <Link href={sidebarBanner?.link || '/flash-sale'} className="block relative aspect-[4/5] bg-surface-gray">
          <Image
            src={sidebarBannerSrc}
            alt={sidebarBanner?.title || 'Shop Sidebar Promo'}
            fill
            unoptimized={isExternalImageUrl(sidebarBannerSrc)}
            sizes="(max-width: 1024px) 100vw, 280px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
        </Link>
      </div>
    </div>
  );
};
