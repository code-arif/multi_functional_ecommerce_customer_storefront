'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronRight,
  Home,
  LayoutGrid,
  PackageX,
  Search,
  Star,
  Tag,
  X,
} from 'lucide-react';
import {
  categoryApi,
  CategoryDetailData,
  mapCategoryProductToCard,
} from '@/lib/api/modules/category.api';
import { Product } from '@/types';
import { ProductCard, QuickViewModal } from '@/components/modules/product';
import { ShopToolbar, ShopPagination } from '@/components/modules/shop';
import { cn, formatPrice } from '@/lib/utils';
import { useCmsPositionBanners } from '@/hooks/use-cms-banners';

function mapUiSortToApiSort(uiSort: string): string {
  switch (uiSort) {
    case 'price-asc':
      return 'price_asc';
    case 'price-desc':
      return 'price_desc';
    case 'rating':
      return 'rating';
    case 'newest':
      return 'newest';
    default:
      return 'popular';
  }
}

function CategoryDetailContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params?.slug || '';

  const subParam = searchParams.get('sub') || undefined;
  const brandParam = searchParams.get('brand') || undefined;
  const minPriceParam = searchParams.get('min_price') || undefined;
  const maxPriceParam = searchParams.get('max_price') || undefined;
  const ratingParam = searchParams.get('rating') || undefined;
  const searchParam = searchParams.get('q') || undefined;
  const inStockParam = searchParams.get('in_stock') === '1';
  const sortParam = searchParams.get('sort') || 'relevance';
  const pageParam = Math.max(1, Number(searchParams.get('page') || 1));

  const [category, setCategory] = React.useState<CategoryDetailData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const [minInput, setMinInput] = React.useState(minPriceParam || '');
  const [maxInput, setMaxInput] = React.useState(maxPriceParam || '');
  const [searchInput, setSearchInput] = React.useState(searchParam || '');
  const [bannerFailed, setBannerFailed] = React.useState(false);
  const categoryCmsBanners = useCmsPositionBanners('category_banner');
  const fallbackCategoryBanner = categoryCmsBanners[0]?.image_url || null;

  React.useEffect(() => {
    setMinInput(minPriceParam || '');
    setMaxInput(maxPriceParam || '');
    setSearchInput(searchParam || '');
  }, [minPriceParam, maxPriceParam, searchParam]);

  React.useEffect(() => {
    if (!slug) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setBannerFailed(false);

    categoryApi
      .getCategoryBySlug(slug, {
        sub: subParam,
        brand: brandParam,
        min_price: minPriceParam ? Number(minPriceParam) : undefined,
        max_price: maxPriceParam ? Number(maxPriceParam) : undefined,
        rating: ratingParam ? Number(ratingParam) : undefined,
        search: searchParam,
        in_stock: inStockParam ? true : undefined,
        sort: mapUiSortToApiSort(sortParam),
        page: pageParam,
        per_page: 20,
      })
      .then((res) => {
        if (!cancelled) {
          setCategory(res.data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Category not found.');
          setCategory(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    slug,
    subParam,
    brandParam,
    minPriceParam,
    maxPriceParam,
    ratingParam,
    searchParam,
    inStockParam,
    sortParam,
    pageParam,
  ]);

  const updateQuery = (
    updates: Record<string, string | undefined>,
    resetPage = true
  ) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined || v === '') {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    if (resetPage) {
      next.delete('page');
    }
    const qs = next.toString();
    router.push(`/categories/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`);
  };

  const products: Product[] = React.useMemo(() => {
    if (!category?.products?.items) return [];
    return category.products.items.map((item) =>
      mapCategoryProductToCard(item, category.name)
    );
  }, [category]);

  const pagination = category?.products?.pagination;
  const activeSubCategory = category?.children?.find((c) => c.slug === subParam);

  const hasActiveFilters = Boolean(
    subParam ||
      brandParam ||
      minPriceParam ||
      maxPriceParam ||
      ratingParam ||
      searchParam ||
      inStockParam
  );

  const applyPriceFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateQuery({
      min_price: minInput.trim() || undefined,
      max_price: maxInput.trim() || undefined,
    });
    setMobileFiltersOpen(false);
  };

  const applySearchFilter = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ q: searchInput.trim() || undefined });
  };

  const renderFiltersSidebar = () => (
    <div className="space-y-6 text-xs">
      {/* Search within category */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Search in {category?.name || 'Category'}
        </h4>
        <form onSubmit={applySearchFilter} className="flex gap-1.5">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Keyword or SKU..."
              className="w-full h-9 pl-8 pr-2.5 bg-surface-gray border border-surface-border text-xs text-dark focus:outline-none focus:border-primary"
            />
            <Search
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-dark-light"
            />
          </div>
          <button
            type="submit"
            className="px-3 h-9 bg-dark text-white hover:bg-primary text-[10px] font-bold uppercase transition-colors"
          >
            Go
          </button>
        </form>
      </div>

      {/* Subcategories Tree */}
      {category && category.children.length > 0 && (
        <div className="border border-surface-border bg-surface shadow-sm overflow-hidden">
          <div className="bg-primary text-white p-3 font-bold uppercase text-xs tracking-wider flex items-center gap-2">
            <LayoutGrid size={15} />
            <span>Subcategories</span>
          </div>
          <ul className="divide-y divide-surface-border/60">
            <li className="px-3 py-2">
              <button
                onClick={() => {
                  updateQuery({ sub: undefined });
                  setMobileFiltersOpen(false);
                }}
                className={cn(
                  'w-full text-left font-medium transition-colors flex items-center justify-between',
                  !subParam ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                )}
              >
                <span>All {category.name}</span>
              </button>
            </li>
            {category.children.map((sub) => {
              const isSelected = subParam === sub.slug;
              return (
                <li key={sub.uuid} className="px-3 py-2">
                  <button
                    onClick={() => {
                      updateQuery({ sub: isSelected ? undefined : sub.slug });
                      setMobileFiltersOpen(false);
                    }}
                    className={cn(
                      'w-full text-left font-medium transition-colors flex items-center justify-between gap-2',
                      isSelected ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                    )}
                  >
                    <span className="truncate">{sub.name}</span>
                    <span className="text-[10px] text-dark-light shrink-0">
                      ({sub.products_count})
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Brands Filter */}
      {category && category.filters.brands.length > 0 && (
        <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
          <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2 flex items-center gap-1.5">
            <Tag size={13} className="text-primary" />
            <span>Brands</span>
          </h4>
          <ul className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {category.filters.brands.map((b) => {
              const isSelected = brandParam === b.slug;
              return (
                <li key={b.uuid}>
                  <button
                    onClick={() => {
                      updateQuery({ brand: isSelected ? undefined : b.slug });
                      setMobileFiltersOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center justify-between text-left transition-colors py-0.5',
                      isSelected ? 'text-primary font-bold' : 'text-dark hover:text-primary'
                    )}
                  >
                    <span className="truncate">{b.name}</span>
                    {isSelected && <span className="text-[10px] uppercase">Selected</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Price Filter */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-surface-border pb-2">
          <h4 className="font-bold text-xs uppercase tracking-wider text-dark">
            Price Range
          </h4>
          {category?.filters.price_range &&
            category.filters.price_range.max > 0 && (
              <span className="text-[10px] text-dark-light">
                {formatPrice(category.filters.price_range.min)} –{' '}
                {formatPrice(category.filters.price_range.max)}
              </span>
            )}
        </div>
        <form onSubmit={applyPriceFilter} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              placeholder="Min"
              className="w-full h-9 px-2.5 bg-surface-gray border border-surface-border text-xs text-dark focus:outline-none focus:border-primary"
            />
            <input
              type="number"
              min={0}
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              placeholder="Max"
              className="w-full h-9 px-2.5 bg-surface-gray border border-surface-border text-xs text-dark focus:outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-dark text-white hover:bg-primary text-[10px] font-bold uppercase tracking-wider transition-colors"
          >
            Apply Price Filter
          </button>
        </form>
      </div>

      {/* Customer Rating Filter */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm space-y-2.5">
        <h4 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
          Customer Rating
        </h4>
        {[4, 3, 2].map((stars) => {
          const isSelected = ratingParam === String(stars);
          return (
            <button
              key={stars}
              onClick={() => {
                updateQuery({ rating: isSelected ? undefined : String(stars) });
                setMobileFiltersOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-2 py-1 text-left transition-colors',
                isSelected ? 'text-primary font-bold' : 'text-dark hover:text-primary'
              )}
            >
              <span className="inline-flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={12}
                    className={idx < stars ? 'fill-amber-500' : 'text-gray-300'}
                  />
                ))}
              </span>
              <span>&amp; Up</span>
            </button>
          );
        })}
      </div>

      {/* Availability */}
      <div className="border border-surface-border bg-surface p-4 shadow-sm">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-bold text-xs uppercase tracking-wider text-dark">
            In Stock Only
          </span>
          <input
            type="checkbox"
            checked={inStockParam}
            onChange={(e) => {
              updateQuery({ in_stock: e.target.checked ? '1' : undefined });
              setMobileFiltersOpen(false);
            }}
            className="w-4 h-4 accent-primary cursor-pointer"
          />
        </label>
      </div>

      {hasActiveFilters && (
        <button
          onClick={() => {
            router.push(`/categories/${encodeURIComponent(slug)}`);
            setMobileFiltersOpen(false);
          }}
          className="w-full py-2.5 border border-surface-border bg-surface text-dark hover:border-primary hover:text-primary text-xs font-bold uppercase transition-colors"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  if (error && !loading) {
    return (
      <div className="bg-surface-gray py-16">
        <div className="container mx-auto px-4">
          <div className="bg-surface border border-surface-border p-12 text-center max-w-lg mx-auto space-y-4">
            <LayoutGrid size={40} className="mx-auto text-dark-light" />
            <h1 className="text-xl font-bold text-dark">Category Not Available</h1>
            <p className="text-xs text-dark-light">{error}</p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link href="/categories" className="sqr-btn">
                Browse All Categories
              </Link>
              <Link href="/shop" className="sqr-btn-outline">
                Visit Shop
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-gray pb-16">
      {/* Breadcrumb Area */}
      <div className="bg-surface border-b border-surface-border py-3.5">
        <div className="container mx-auto px-4">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <Link href="/categories" className="hover:text-primary transition-colors">
              All Categories
            </Link>
            {category?.parent && (
              <>
                <ChevronRight size={12} />
                <Link
                  href={`/categories/${category.parent.slug}`}
                  className="hover:text-primary transition-colors"
                >
                  {category.parent.name}
                </Link>
              </>
            )}
            <ChevronRight size={12} />
            <span
              className={cn(
                'capitalize',
                activeSubCategory ? 'text-dark' : 'text-primary font-semibold'
              )}
            >
              {category?.name || slug.replace(/-/g, ' ')}
            </span>
            {activeSubCategory && (
              <>
                <ChevronRight size={12} />
                <span className="text-primary font-semibold capitalize">
                  {activeSubCategory.name}
                </span>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Category Hero Banner */}
      <div className="container mx-auto px-4 pt-6">
        <div className="relative w-full h-40 sm:h-52 overflow-hidden border border-surface-border bg-dark">
          {(category?.banner_url || fallbackCategoryBanner) && !bannerFailed && (
            <img
              src={(category?.banner_url || fallbackCategoryBanner) as string}
              alt={category?.name || 'Category Banner'}
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover opacity-55"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent flex items-center p-6 sm:p-10">
            <div className="text-white space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-accent tracking-widest">
                  Department Showcase
                </span>
                {category && (
                  <span className="text-[10px] px-2 py-0.5 bg-white/15 text-white font-semibold">
                    {category.products_count}{' '}
                    {category.products_count === 1 ? 'Product' : 'Products'}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                {activeSubCategory ? activeSubCategory.name : category?.name || 'Loading...'}
              </h1>
              {category?.description && (
                <p className="text-xs sm:text-sm text-gray-200 line-clamp-2">
                  {category.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Subcategory Horizontal Quick Strip */}
        {category && category.children.length > 0 && (
          <div className="bg-surface border border-surface-border border-t-0 p-3 flex flex-wrap items-center gap-2">
            <button
              onClick={() => updateQuery({ sub: undefined })}
              className={cn(
                'px-3 py-1.5 text-xs font-semibold border transition-colors',
                !subParam
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface-gray text-dark border-surface-border hover:border-primary hover:text-primary'
              )}
            >
              All {category.name}
            </button>
            {category.children.map((sub) => {
              const isSelected = subParam === sub.slug;
              return (
                <button
                  key={sub.uuid}
                  onClick={() => updateQuery({ sub: isSelected ? undefined : sub.slug })}
                  className={cn(
                    'px-3 py-1.5 text-xs font-semibold border transition-colors inline-flex items-center gap-1.5',
                    isSelected
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-gray text-dark border-surface-border hover:border-primary hover:text-primary'
                  )}
                >
                  <span>{sub.name}</span>
                  <span className={cn('text-[10px]', isSelected ? 'text-white/80' : 'text-dark-light')}>
                    ({sub.products_count})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main 2-Column Layout */}
      <div className="container mx-auto px-4 pt-6">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="w-full lg:w-72 shrink-0 hidden lg:block">
            {renderFiltersSidebar()}
          </aside>

          <main className="flex-1 min-w-0">
            <ShopToolbar
              totalResults={pagination?.total ?? products.length}
              currentPage={pagination?.current_page ?? pageParam}
              pageSize={pagination?.per_page ?? 20}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortParam}
              onSortByChange={(sort) => updateQuery({ sort })}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
            />

            {/* Active Filter Pills */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-surface border border-surface-border text-xs">
                <span className="font-bold text-dark uppercase text-[10px]">Active Filters:</span>
                {subParam && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-gray border border-surface-border text-dark">
                    <span>Subcategory: {activeSubCategory?.name || subParam}</span>
                    <button onClick={() => updateQuery({ sub: undefined })} className="hover:text-primary">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {brandParam && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-gray border border-surface-border text-dark">
                    <span className="capitalize">Brand: {brandParam}</span>
                    <button onClick={() => updateQuery({ brand: undefined })} className="hover:text-primary">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {(minPriceParam || maxPriceParam) && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-gray border border-surface-border text-dark">
                    <span>
                      Price: {minPriceParam || '0'} – {maxPriceParam || 'Any'}
                    </span>
                    <button
                      onClick={() => updateQuery({ min_price: undefined, max_price: undefined })}
                      className="hover:text-primary"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                {ratingParam && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-gray border border-surface-border text-dark">
                    <span>Rating: {ratingParam}★ &amp; Up</span>
                    <button onClick={() => updateQuery({ rating: undefined })} className="hover:text-primary">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {inStockParam && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-gray border border-surface-border text-dark">
                    <span>In Stock Only</span>
                    <button onClick={() => updateQuery({ in_stock: undefined })} className="hover:text-primary">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {searchParam && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-gray border border-surface-border text-dark">
                    <span>Search: &ldquo;{searchParam}&rdquo;</span>
                    <button onClick={() => updateQuery({ q: undefined })} className="hover:text-primary">
                      <X size={12} />
                    </button>
                  </span>
                )}
                <button
                  onClick={() => router.push(`/categories/${encodeURIComponent(slug)}`)}
                  className="ml-auto text-primary font-bold uppercase text-[10px] hover:underline"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Loading Skeleton */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="border border-surface-border bg-surface p-4 space-y-3 animate-pulse"
                  >
                    <div className="aspect-square bg-surface-gray" />
                    <div className="h-3.5 bg-surface-gray w-3/4" />
                    <div className="h-3 bg-surface-gray w-1/2" />
                    <div className="h-4 bg-surface-gray w-1/3" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-surface p-12 text-center border border-surface-border space-y-4">
                <div className="w-16 h-16 mx-auto bg-surface-gray text-dark-light flex items-center justify-center rounded-full">
                  <PackageX size={32} />
                </div>
                <h3 className="text-lg font-bold text-dark">No Products Found</h3>
                <p className="text-xs text-dark-light max-w-md mx-auto">
                  No products matched your current filter selection in this category.
                </p>
                {hasActiveFilters ? (
                  <button
                    onClick={() => router.push(`/categories/${encodeURIComponent(slug)}`)}
                    className="sqr-btn"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <Link href="/categories" className="sqr-btn inline-block">
                    Browse Other Categories
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div
                  className={cn(
                    'gap-6',
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                      : 'flex flex-col space-y-4'
                  )}
                >
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      layout={viewMode}
                    />
                  ))}
                </div>

                {pagination && pagination.last_page > 1 && (
                  <ShopPagination
                    currentPage={pagination.current_page}
                    totalPages={pagination.last_page}
                    onPageChange={(page) => updateQuery({ page: String(page) }, false)}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <div className="relative ml-auto w-80 max-w-full bg-surface-gray h-full overflow-y-auto p-4 z-10 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-surface-border">
              <span className="font-bold text-xs uppercase text-dark">Filter Products</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-dark-light hover:text-primary"
              >
                <X size={18} />
              </button>
            </div>
            {renderFiltersSidebar()}
          </div>
        </div>
      )}

      <QuickViewModal />
    </div>
  );
}

export default function CategoryDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container mx-auto px-4 py-20 text-center text-xs text-dark-light">
          Loading category details...
        </div>
      }
    >
      <CategoryDetailContent />
    </React.Suspense>
  );
}
