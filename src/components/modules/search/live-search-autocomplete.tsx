'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Clock,
  Flame,
  ArrowRight,
  Store,
  Layers,
  ShieldCheck,
  Tag,
  Star,
  ChevronRight,
} from 'lucide-react';
import { DropdownSelect } from '@/components/ui';
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_VENDORS } from '@/data/mock-data';
import { useSearchStore } from '@/store/search-store';
import { formatPrice, cn } from '@/lib/utils';
import { Product, Category, Vendor } from '@/types';

interface LiveSearchAutocompleteProps {
  variant?: 'desktop' | 'mobile';
  className?: string;
  onSearchComplete?: () => void;
}

export const LiveSearchAutocomplete: React.FC<LiveSearchAutocompleteProps> = ({
  variant = 'desktop',
  className,
  onSearchComplete,
}) => {
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('all');
  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedIndex, setSelectedIndex] = React.useState<number>(-1);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const {
    recentSearches,
    trendingKeywords,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
  } = useSearchStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Category options for dropdown
  const categoryOptions = React.useMemo(
    () => [
      { label: 'All Categories', value: 'all' },
      ...MOCK_CATEGORIES.map((cat) => ({
        label: cat.name,
        value: cat.slug,
      })),
    ],
    []
  );

  // Close dropdown on outside click
  React.useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Real-time Search Results matching query
  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return { products: [], categories: [], vendors: [], totalMatches: 0 };
    }

    // 1. Filter Products
    let matchedProducts = MOCK_PRODUCTS.filter((product) => {
      const matchText =
        product.title.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.vendor.name.toLowerCase().includes(q) ||
        (product.tags && product.tags.some((t) => t.toLowerCase().includes(q)));

      if (selectedCategory && selectedCategory !== 'all') {
        const catSlug = product.category.toLowerCase().replace(/[^a-z0-9]/g, '-');
        return matchText && catSlug.includes(selectedCategory);
      }

      return matchText;
    });

    // 2. Filter Categories
    const matchedCategories = MOCK_CATEGORIES.filter((cat) =>
      cat.name.toLowerCase().includes(q)
    );

    // 3. Filter Vendors
    const matchedVendors = MOCK_VENDORS.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.description?.toLowerCase().includes(q)
    );

    const totalMatches = matchedProducts.length;

    return {
      products: matchedProducts.slice(0, 5),
      categories: matchedCategories.slice(0, 3),
      vendors: matchedVendors.slice(0, 2),
      totalMatches,
    };
  }, [searchQuery, selectedCategory]);

  // Combined flat list of navigable items for keyboard arrow selection
  const flatResultItems = React.useMemo(() => {
    const items: {
      type: 'product' | 'category' | 'vendor' | 'all';
      url: string;
      label: string;
    }[] = [];

    searchResults.products.forEach((p) => {
      items.push({
        type: 'product',
        url: `/products/${p.slug}`,
        label: p.title,
      });
    });

    searchResults.categories.forEach((c) => {
      items.push({
        type: 'category',
        url: `/shop?category=${encodeURIComponent(c.slug)}`,
        label: c.name,
      });
    });

    searchResults.vendors.forEach((v) => {
      items.push({
        type: 'vendor',
        url: `/vendors/${v.slug}`,
        label: v.name,
      });
    });

    return items;
  }, [searchResults]);

  const handleExecuteSearch = (queryToSearch: string, categoryVal?: string) => {
    const q = queryToSearch.trim();
    if (!q) return;

    addRecentSearch(q);
    setIsOpen(false);
    onSearchComplete?.();

    const cat = categoryVal !== undefined ? categoryVal : selectedCategory;
    let targetUrl = `/shop?q=${encodeURIComponent(q)}`;
    if (cat && cat !== 'all') {
      targetUrl += `&category=${encodeURIComponent(cat)}`;
    }

    router.push(targetUrl);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIndex >= 0 && selectedIndex < flatResultItems.length) {
      const selected = flatResultItems[selectedIndex];
      addRecentSearch(searchQuery);
      setIsOpen(false);
      onSearchComplete?.();
      router.push(selected.url);
      return;
    }

    handleExecuteSearch(searchQuery);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < flatResultItems.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev > 0 ? prev - 1 : flatResultItems.length - 1
      );
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleClearInput = () => {
    setSearchQuery('');
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  // Helper to highlight matching text in titles
  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <mark
              key={i}
              className="bg-accent/30 text-dark font-extrabold px-0.5 rounded-2xs"
            >
              {part}
            </mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  };

  const isDesktop = variant === 'desktop';

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full', className)}
    >
      {/* Search Input Bar */}
      <form
        onSubmit={handleFormSubmit}
        className={cn(
          'w-full flex items-center bg-surface transition-all',
          isDesktop
            ? 'border-2 border-primary'
            : 'border border-surface-border focus-within:border-primary'
        )}
      >
        {/* Desktop Category Select */}
        {isDesktop && (
          <DropdownSelect
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={categoryOptions}
            triggerClassName="w-32 sm:w-36 h-10 shrink-0 bg-surface-gray border-r border-surface-border text-xs font-semibold text-dark rounded-none"
            contentClassName="min-w-[210px]"
            ariaLabel="Select search category"
          />
        )}

        {/* Text Input */}
        <div className="relative flex-1 flex items-center">
          <input
            ref={inputRef}
            type="text"
            placeholder={
              isDesktop
                ? 'Search entire marketplace for products, brands, or categories...'
                : 'Search products...'
            }
            value={searchQuery}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsOpen(true);
              setSelectedIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              'w-full text-xs text-dark focus:outline-none bg-transparent',
              isDesktop ? 'h-10 px-4' : 'h-9 px-3',
              searchQuery ? 'pr-8' : ''
            )}
            autoComplete="off"
            spellCheck="false"
          />

          {/* Clear Button */}
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearInput}
              className="absolute right-2 text-dark-light hover:text-dark p-1 focus:outline-none"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Submit Search Button */}
        <button
          type="submit"
          className={cn(
            'bg-primary text-white hover:bg-dark transition-colors flex items-center justify-center shrink-0 focus:outline-none',
            isDesktop ? 'h-10 px-5' : 'h-9 px-4'
          )}
          aria-label="Search"
        >
          <Search size={isDesktop ? 16 : 14} />
        </button>
      </form>

      {/* Auto-Complete & Trending Suggestions Dropdown Panel */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-surface border border-surface-border shadow-modal z-50 animate-fadeIn max-h-[82vh] sm:max-h-[75vh] overflow-y-auto">
          {/* STATE 1: Empty Query - Show Trending & Recent Searches */}
          {!searchQuery.trim() ? (
            <div className="p-4 sm:p-5 space-y-5 text-xs">
              {/* Recent Searches */}
              {mounted && recentSearches.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-dark-light">
                    <span className="font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5 text-dark">
                      <Clock size={12} className="text-primary" />
                      <span>Recent Searches</span>
                    </span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-[11px] text-dark-light hover:text-red-600 transition-colors"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((item) => (
                      <div
                        key={item}
                        className="inline-flex items-center bg-surface-gray border border-surface-border hover:border-primary/60 text-dark text-xs rounded-2xs overflow-hidden transition-colors group"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery(item);
                            handleExecuteSearch(item);
                          }}
                          className="px-2.5 py-1 text-left flex items-center gap-1.5 group-hover:text-primary transition-colors"
                        >
                          <Clock size={11} className="text-dark-light" />
                          <span>{item}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeRecentSearch(item)}
                          className="px-1.5 py-1 text-dark-light hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Remove search"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Searches (Daraz Hot Searches 🔥) */}
              <div className="space-y-2">
                <span className="font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5 text-dark">
                  <Flame size={13} className="text-amber-500 fill-amber-500" />
                  <span>Trending Searches</span>
                </span>

                <div className="flex flex-wrap gap-1.5">
                  {trendingKeywords.map((keyword, index) => (
                    <button
                      type="button"
                      key={keyword}
                      onClick={() => {
                        setSearchQuery(keyword);
                        handleExecuteSearch(keyword);
                      }}
                      className={cn(
                        'px-2.5 py-1 text-xs border rounded-2xs transition-all flex items-center gap-1.5 group',
                        index < 3
                          ? 'bg-primary-light/40 border-primary/30 text-dark hover:border-primary hover:text-primary font-medium'
                          : 'bg-surface border-surface-border text-dark-muted hover:border-dark-muted hover:text-dark'
                      )}
                    >
                      {index < 3 && (
                        <span className="text-[10px] font-bold text-primary">
                          #{index + 1}
                        </span>
                      )}
                      <span>{keyword}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Categories Shortcut Strip */}
              <div className="pt-2 border-t border-surface-border space-y-2">
                <span className="font-bold uppercase tracking-wider text-[10px] text-dark-light block">
                  Popular Categories
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {MOCK_CATEGORIES.slice(0, 6).map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                      onClick={() => setIsOpen(false)}
                      className="p-2 bg-surface-gray/70 hover:bg-surface-gray border border-surface-border rounded-2xs flex items-center gap-2 transition-colors group"
                    >
                      <Layers size={13} className="text-primary shrink-0" />
                      <span className="text-xs text-dark group-hover:text-primary truncate">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* STATE 2: Active Query - Live Results */
            <div className="divide-y divide-surface-border text-xs">
              {/* No Results Fallback */}
              {searchResults.totalMatches === 0 &&
                searchResults.categories.length === 0 &&
                searchResults.vendors.length === 0 && (
                  <div className="p-8 text-center space-y-2">
                    <Search size={28} className="mx-auto text-dark-light" />
                    <h5 className="font-bold text-xs uppercase text-dark">
                      No matching products found
                    </h5>
                    <p className="text-[11px] text-dark-light">
                      No results for &ldquo;{searchQuery}&rdquo;. Try checking spelling or search a broader term like &ldquo;drone&rdquo; or &ldquo;headphone&rdquo;.
                    </p>
                  </div>
                )}

              {/* 1. Category Quick Matches */}
              {searchResults.categories.length > 0 && (
                <div className="p-3 bg-surface-gray/40">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-dark-light block mb-1.5">
                    Categories
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {searchResults.categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                        onClick={() => {
                          addRecentSearch(searchQuery);
                          setIsOpen(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-surface-border hover:border-primary text-xs text-dark hover:text-primary transition-colors rounded-2xs"
                      >
                        <Layers size={12} className="text-primary" />
                        <span>Search in <strong>{cat.name}</strong></span>
                        <ChevronRight size={12} className="text-dark-light" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Vendor / Store Matches */}
              {searchResults.vendors.length > 0 && (
                <div className="p-3 bg-primary-light/20">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-dark-light block mb-1.5">
                    Authorized Sellers
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {searchResults.vendors.map((vendor) => (
                      <Link
                        key={vendor.id}
                        href={`/vendors/${vendor.slug}`}
                        onClick={() => {
                          addRecentSearch(searchQuery);
                          setIsOpen(false);
                        }}
                        className="inline-flex items-center gap-2 p-1.5 bg-surface border border-surface-border hover:border-primary transition-colors rounded-2xs group"
                      >
                        <div className="relative w-6 h-6 rounded-full overflow-hidden border border-surface-border bg-surface shrink-0">
                          <Image
                            src={vendor.logo}
                            alt={vendor.name}
                            fill
                            sizes="24px"
                            className="object-contain"
                          />
                        </div>
                        <div className="text-left">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-xs text-dark group-hover:text-primary">
                              {vendor.name}
                            </span>
                            {vendor.verified && (
                              <ShieldCheck size={12} className="text-emerald-600" />
                            )}
                          </div>
                          <span className="text-[10px] text-dark-light block">
                            Visit Storefront
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Products List Matches */}
              {searchResults.products.length > 0 && (
                <div className="p-2 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-dark-light px-2 py-1 block">
                    Products ({searchResults.totalMatches})
                  </span>

                  {searchResults.products.map((product, idx) => {
                    const isSelected = selectedIndex === idx;

                    return (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={() => {
                          addRecentSearch(searchQuery);
                          setIsOpen(false);
                        }}
                        className={cn(
                          'flex items-center gap-3 p-2 rounded-2xs transition-colors group',
                          isSelected
                            ? 'bg-primary/10 border-l-4 border-primary pl-2'
                            : 'hover:bg-surface-gray'
                        )}
                      >
                        {/* Thumbnail */}
                        <div className="relative w-12 h-12 bg-surface-gray border border-surface-border rounded-2xs overflow-hidden shrink-0">
                          <Image
                            src={product.images[0] || '/images/product/1.jpg'}
                            alt={product.title}
                            fill
                            sizes="48px"
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <h6 className="font-bold text-xs text-dark group-hover:text-primary transition-colors truncate">
                            {highlightMatch(product.title, searchQuery)}
                          </h6>

                          <div className="flex items-center gap-2 text-[10px] text-dark-light mt-0.5 flex-wrap">
                            <span className="bg-surface-gray px-1.5 py-0.2 rounded-2xs">
                              {product.category}
                            </span>
                            <span>•</span>
                            <span className="truncate">Sold by {product.vendor.name}</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 text-accent font-semibold">
                              <Star size={10} className="fill-accent text-accent" />
                              <span>{product.rating}</span>
                            </span>
                          </div>
                        </div>

                        {/* Price & Discount */}
                        <div className="text-right shrink-0">
                          <span className="font-extrabold text-primary text-xs block">
                            {formatPrice(product.price)}
                          </span>
                          {product.oldPrice && (
                            <span className="text-[10px] text-dark-light line-through block">
                              {formatPrice(product.oldPrice)}
                            </span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* 4. Bottom View All Results Banner */}
              {searchResults.totalMatches > 0 && (
                <button
                  type="button"
                  onClick={() => handleExecuteSearch(searchQuery)}
                  className="w-full p-3 bg-surface-gray hover:bg-primary hover:text-white transition-colors text-xs font-bold flex items-center justify-between text-dark group"
                >
                  <span className="flex items-center gap-2">
                    <Search size={14} className="group-hover:text-white text-primary" />
                    <span>
                      View all <strong>{searchResults.totalMatches}</strong> results for &ldquo;{searchQuery}&rdquo;
                    </span>
                  </span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
