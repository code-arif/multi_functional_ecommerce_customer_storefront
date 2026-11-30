'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  ShopSidebar,
  ShopToolbar,
  MobileFilterDrawer,
  ActiveFilters,
} from '@/components/modules/shop';
import { ProductCard, QuickViewModal } from '@/components/modules/product';
import {
  productApi,
  ShopFiltersData,
  ShopProductsQueryParams,
} from '@/lib/api/modules/product.api';
import { mapCategoryProductToCard } from '@/lib/api/modules/category.api';
import { Product } from '@/types';
import { ChevronRight, Home, PackageX, Loader2, ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isExternalImageUrl, useCmsPositionBanners } from '@/hooks/use-cms-banners';

const BATCH_SIZE = 16;

function parseMultiSlug(param: string | null): string[] {
  if (!param) return [];
  return Array.from(
    new Set(
      param
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

function normalizeSortParam(rawSort: string | null): string {
  switch (rawSort) {
    case 'price-asc':
    case 'price_asc':
      return 'price_asc';
    case 'price-desc':
    case 'price_desc':
      return 'price_desc';
    case 'popular':
    case 'wishlist':
    case 'newest':
    case 'rating':
    case 'relevance':
      return rawSort;
    default:
      return 'relevance';
  }
}

function ShopCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read URL query state
  const categoryParam = searchParams.get('category') || undefined;
  const subCategoryParam = searchParams.get('sub') || undefined;
  const brandParamStr = searchParams.get('brand');
  const vendorParamStr = searchParams.get('vendor');
  const selectedBrands = React.useMemo(
    () => parseMultiSlug(brandParamStr),
    [brandParamStr]
  );
  const selectedVendors = React.useMemo(
    () => parseMultiSlug(vendorParamStr),
    [vendorParamStr]
  );

  const ownerTypeParam = (searchParams.get('owner_type') || 'all') as
    | 'all'
    | 'platform'
    | 'vendor';
  const searchParam = searchParams.get('q') || undefined;
  const tagParam = searchParams.get('tag') || undefined;
  const sortParam = normalizeSortParam(searchParams.get('sort'));
  const minPriceParam = searchParams.get('minPrice');
  const maxPriceParam = searchParams.get('maxPrice');
  const ratingParam = searchParams.get('rating')
    ? Number(searchParams.get('rating'))
    : undefined;
  const inStockOnly = searchParams.get('in_stock') === '1';
  const onSaleOnly = searchParams.get('on_sale') === '1';
  const featuredOnly = searchParams.get('featured') === '1';
  const newOnly = searchParams.get('new') === '1';
  const bestsellerOnly = searchParams.get('bestseller') === '1';
  const hasVideoOnly = searchParams.get('has_video') === '1';
  const typeParam =
    searchParams.get('type') === 'simple' || searchParams.get('type') === 'variable'
      ? (searchParams.get('type') as 'simple' | 'variable')
      : undefined;

  // Dynamic sidebar metadata
  const [filtersMeta, setFiltersMeta] = React.useState<ShopFiltersData | null>(null);
  const [filtersLoading, setFiltersLoading] = React.useState(true);

  const priceBounds = React.useMemo<[number, number]>(() => {
    const min = filtersMeta?.price_range?.min ?? 0;
    const max = filtersMeta?.price_range?.max ?? 1500;
    return [min, Math.max(max, min + 100)];
  }, [filtersMeta]);

  const appliedPriceRange = React.useMemo<[number, number]>(() => {
    const min = minPriceParam !== null ? Number(minPriceParam) : priceBounds[0];
    const max = maxPriceParam !== null ? Number(maxPriceParam) : priceBounds[1];
    return [
      Number.isFinite(min) ? min : priceBounds[0],
      Number.isFinite(max) ? max : priceBounds[1],
    ];
  }, [minPriceParam, maxPriceParam, priceBounds]);

  // Interactive UI controls
  const [priceDraft, setPriceDraft] = React.useState<[number, number]>(appliedPriceRange);
  const [searchDraft, setSearchDraft] = React.useState(searchParam || '');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = React.useState(false);

  // Infinite scroll product stream state
  const [products, setProducts] = React.useState<Product[]>([]);
  const [totalResults, setTotalResults] = React.useState<number | null>(null);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(false);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);

  const requestSeqRef = React.useRef(0);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setPriceDraft(appliedPriceRange);
  }, [appliedPriceRange]);

  React.useEffect(() => {
    setSearchDraft(searchParam || '');
  }, [searchParam]);

  // Fetch dynamic filter facets once on mount
  React.useEffect(() => {
    let cancelled = false;
    setFiltersLoading(true);

    productApi
      .getShopFilters()
      .then((res) => {
        if (!cancelled && res?.data) {
          setFiltersMeta(res.data);
        }
      })
      .catch(() => {
        // Sidebar handles empty state gracefully
      })
      .finally(() => {
        if (!cancelled) setFiltersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const shopTopBanners = useCmsPositionBanners('shop_top');
  const shopTopBanner = shopTopBanners[0];
  const shopTopSrc = shopTopBanner?.image_url || '/images/banner/banner_static1.jpg';

  // Build active query payload for /api/v1/products
  const buildApiParams = React.useCallback(
    (cursor?: string): ShopProductsQueryParams => ({
      category: categoryParam,
      sub: subCategoryParam,
      brand: selectedBrands.length > 0 ? selectedBrands.join(',') : undefined,
      vendor: selectedVendors.length > 0 ? selectedVendors.join(',') : undefined,
      owner_type: ownerTypeParam !== 'all' ? ownerTypeParam : undefined,
      min_price: minPriceParam !== null ? Number(minPriceParam) : undefined,
      max_price: maxPriceParam !== null ? Number(maxPriceParam) : undefined,
      rating: ratingParam,
      search: searchParam,
      tag: tagParam,
      sort: sortParam,
      in_stock: inStockOnly || undefined,
      on_sale: onSaleOnly || undefined,
      featured: featuredOnly || undefined,
      new: newOnly || undefined,
      bestseller: bestsellerOnly || undefined,
      has_video: hasVideoOnly || undefined,
      type: typeParam,
      per_page: BATCH_SIZE,
      pagination: 'cursor',
      cursor,
    }),
    [
      categoryParam,
      subCategoryParam,
      selectedBrands,
      selectedVendors,
      ownerTypeParam,
      minPriceParam,
      maxPriceParam,
      ratingParam,
      searchParam,
      tagParam,
      sortParam,
      inStockOnly,
      onSaleOnly,
      featuredOnly,
      newOnly,
      bestsellerOnly,
      hasVideoOnly,
      typeParam,
    ]
  );

  // Initial / filter-reset fetch
  React.useEffect(() => {
    const seq = ++requestSeqRef.current;
    setInitialLoading(true);
    setFetchError(null);
    setNextCursor(null);
    setHasMore(false);

    productApi
      .getProducts(buildApiParams(undefined))
      .then((res) => {
        if (seq !== requestSeqRef.current) return;
        const mapped = (res?.data || []).map((item) => mapCategoryProductToCard(item));
        setProducts(mapped);
        setNextCursor(res?.pagination?.next_cursor || null);
        setHasMore(Boolean(res?.pagination?.has_more && res?.pagination?.next_cursor));
        setTotalResults(
          typeof res?.pagination?.total === 'number'
            ? res.pagination.total
            : mapped.length
        );
      })
      .catch((err) => {
        if (seq !== requestSeqRef.current) return;
        setProducts([]);
        setTotalResults(0);
        setFetchError(err?.message || 'Unable to load products.');
      })
      .finally(() => {
        if (seq === requestSeqRef.current) {
          setInitialLoading(false);
        }
      });
  }, [buildApiParams]);

  // Append next batch via cursor (Infinite Loader)
  const loadMoreProducts = React.useCallback(() => {
    if (initialLoading || loadingMore || !hasMore || !nextCursor) return;

    const seq = requestSeqRef.current;
    setLoadingMore(true);

    productApi
      .getProducts(buildApiParams(nextCursor))
      .then((res) => {
        if (seq !== requestSeqRef.current) return;
        const incoming = (res?.data || []).map((item) => mapCategoryProductToCard(item));

        setProducts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const uniqueIncoming = incoming.filter((p) => !seen.has(p.id));
          return [...prev, ...uniqueIncoming];
        });

        setNextCursor(res?.pagination?.next_cursor || null);
        setHasMore(Boolean(res?.pagination?.has_more && res?.pagination?.next_cursor));
      })
      .catch(() => {
        // Keep currently loaded products intact on transient scroll error
      })
      .finally(() => {
        if (seq === requestSeqRef.current) {
          setLoadingMore(false);
        }
      });
  }, [initialLoading, loadingMore, hasMore, nextCursor, buildApiParams]);

  // IntersectionObserver for automatic infinite scrolling
  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || initialLoading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreProducts();
        }
      },
      { rootMargin: '320px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, initialLoading, loadingMore, loadMoreProducts]);

  // URL parameter update helper
  const updateQuery = React.useCallback(
    (newParams: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(newParams).forEach(([key, value]) => {
        if (value === undefined || value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      const qs = params.toString();
      router.push(qs ? `/shop?${qs}` : '/shop', { scroll: false });
    },
    [router, searchParams]
  );

  const toggleMultiParam = (
    key: 'brand' | 'vendor',
    currentList: string[],
    slug: string
  ) => {
    const exists = currentList.includes(slug);
    const updated = exists
      ? currentList.filter((s) => s !== slug)
      : [...currentList, slug];
    updateQuery({ [key]: updated.length > 0 ? updated.join(',') : undefined });
  };

  const activeFilterCount =
    (categoryParam ? 1 : 0) +
    (subCategoryParam ? 1 : 0) +
    selectedBrands.length +
    selectedVendors.length +
    (ownerTypeParam !== 'all' ? 1 : 0) +
    (minPriceParam !== null || maxPriceParam !== null ? 1 : 0) +
    (searchParam ? 1 : 0) +
    (ratingParam ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (featuredOnly ? 1 : 0) +
    (newOnly ? 1 : 0) +
    (bestsellerOnly ? 1 : 0) +
    (hasVideoOnly ? 1 : 0) +
    (typeParam ? 1 : 0) +
    (tagParam ? 1 : 0);

  return (
    <div className="bg-surface-gray pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link
              href="/"
              className="hover:text-primary transition-colors flex items-center gap-1"
            >
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">Shop Catalog</span>
            {categoryParam && (
              <>
                <ChevronRight size={12} />
                <span className="text-primary font-semibold capitalize">
                  {categoryParam.replace(/-/g, ' ')}
                </span>
              </>
            )}
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Super-Filter Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 hidden lg:block">
            <ShopSidebar
              filtersMeta={filtersMeta}
              filtersLoading={filtersLoading}
              selectedCategory={categoryParam}
              selectedSubCategory={subCategoryParam}
              selectedBrands={selectedBrands}
              selectedVendors={selectedVendors}
              ownerType={ownerTypeParam}
              priceBounds={priceBounds}
              priceRange={priceDraft}
              minRating={ratingParam}
              inStockOnly={inStockOnly}
              onSaleOnly={onSaleOnly}
              featuredOnly={featuredOnly}
              newOnly={newOnly}
              bestsellerOnly={bestsellerOnly}
              hasVideoOnly={hasVideoOnly}
              productType={typeParam}
              selectedTag={tagParam}
              onCategorySelect={(cat) => updateQuery({ category: cat, sub: undefined })}
              onSubCategorySelect={(cat, sub) =>
                updateQuery({ category: cat, sub })
              }
              onToggleBrand={(slug) => toggleMultiParam('brand', selectedBrands, slug)}
              onToggleVendor={(slug) => toggleMultiParam('vendor', selectedVendors, slug)}
              onOwnerTypeChange={(owner) =>
                updateQuery({ owner_type: owner === 'all' ? undefined : owner })
              }
              onPriceChange={setPriceDraft}
              onApplyPrice={(range) => {
                const target = range || priceDraft;
                updateQuery({
                  minPrice: String(target[0]),
                  maxPrice: String(target[1]),
                });
              }}
              onRatingChange={(rating) =>
                updateQuery({ rating: rating ? String(rating) : undefined })
              }
              onToggleFlag={(key, val) =>
                updateQuery({ [key]: val ? '1' : undefined })
              }
              onTypeChange={(type) => updateQuery({ type })}
              onTagSelect={(tag) => updateQuery({ tag })}
            />
          </aside>

          {/* Main Product Catalog Column */}
          <main className="flex-1 min-w-0 w-full">
            {/* Top Banner */}
            <div className="relative w-full h-36 sm:h-48 md:h-52 mb-6 overflow-hidden border border-surface-border bg-surface-gray">
              <Image
                src={shopTopSrc}
                alt={shopTopBanner?.title || 'Shop Promotion Banner'}
                fill
                unoptimized={isExternalImageUrl(shopTopSrc)}
                sizes="(max-width: 1024px) 100vw, 75vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent flex items-center p-6 sm:p-10">
                <div className="text-white space-y-2">
                  <span className="text-xs uppercase font-bold text-accent tracking-widest">
                    {shopTopBanner?.badge || 'Live Marketplace Catalog'}
                  </span>
                  <h1 className="text-xl sm:text-3xl font-black uppercase tracking-tight text-white">
                    {shopTopBanner?.title || 'Discover Verified Marketplace Products'}
                  </h1>
                  <p className="text-xs text-gray-200 max-w-md hidden sm:block">
                    {shopTopBanner?.subtitle ||
                      'Filter instantly across categories, brands, sellers, ratings, deals, and price bounds with seamless infinite browsing.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Toolbar */}
            <ShopToolbar
              loadedCount={products.length}
              totalResults={totalResults}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortParam}
              onSortByChange={(sort) => updateQuery({ sort })}
              sortOptions={[
                { label: 'Relevance', value: 'relevance' },
                { label: 'Most Popular', value: 'popular' },
                { label: 'Most Wishlisted', value: 'wishlist' },
                { label: 'Newest Arrivals', value: 'newest' },
                { label: 'Top Rated', value: 'rating' },
                { label: 'Price: Low to High', value: 'price_asc' },
                { label: 'Price: High to Low', value: 'price_desc' },
              ]}
              searchInput={searchDraft}
              onSearchInputChange={setSearchDraft}
              onSearchSubmit={(e) => {
                e.preventDefault();
                updateQuery({ q: searchDraft.trim() || undefined });
              }}
              onClearSearch={() => {
                setSearchDraft('');
                updateQuery({ q: undefined });
              }}
              activeFilterCount={activeFilterCount}
              onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
            />

            {/* Active Filters Bar */}
            <ActiveFilters
              selectedCategory={categoryParam}
              selectedSubCategory={subCategoryParam}
              selectedBrands={selectedBrands}
              selectedVendors={selectedVendors}
              ownerType={ownerTypeParam}
              priceBounds={priceBounds}
              priceRange={appliedPriceRange}
              searchQuery={searchParam}
              minRating={ratingParam}
              inStockOnly={inStockOnly}
              onSaleOnly={onSaleOnly}
              featuredOnly={featuredOnly}
              newOnly={newOnly}
              bestsellerOnly={bestsellerOnly}
              hasVideoOnly={hasVideoOnly}
              productType={typeParam}
              selectedTag={tagParam}
              onRemoveCategory={() =>
                updateQuery({ category: undefined, sub: undefined })
              }
              onRemoveSubCategory={() => updateQuery({ sub: undefined })}
              onRemoveBrand={(slug) => toggleMultiParam('brand', selectedBrands, slug)}
              onRemoveVendor={(slug) => toggleMultiParam('vendor', selectedVendors, slug)}
              onResetOwnerType={() => updateQuery({ owner_type: undefined })}
              onResetPrice={() => {
                setPriceDraft(priceBounds);
                updateQuery({ minPrice: undefined, maxPrice: undefined });
              }}
              onRemoveSearch={() => {
                setSearchDraft('');
                updateQuery({ q: undefined });
              }}
              onResetRating={() => updateQuery({ rating: undefined })}
              onClearFlag={(key) => updateQuery({ [key]: undefined })}
              onResetType={() => updateQuery({ type: undefined })}
              onRemoveTag={() => updateQuery({ tag: undefined })}
              onClearAll={() => router.push('/shop', { scroll: false })}
            />

            {/* Loading Skeletons */}
            {initialLoading ? (
              <div
                className={cn(
                  'gap-6',
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                    : 'flex flex-col space-y-4'
                )}
              >
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-surface-border p-4 space-y-3 animate-pulse"
                  >
                    <div className="aspect-square bg-surface-gray" />
                    <div className="h-4 bg-surface-gray w-3/4" />
                    <div className="h-4 bg-surface-gray w-1/2" />
                  </div>
                ))}
              </div>
            ) : fetchError ? (
              <div className="bg-surface p-12 text-center border border-surface-border space-y-4">
                <PackageX size={32} className="mx-auto text-rose-500" />
                <h3 className="text-base font-bold text-dark">Could Not Load Catalog</h3>
                <p className="text-xs text-dark-light max-w-md mx-auto">{fetchError}</p>
                <button
                  type="button"
                  onClick={() => updateQuery({})}
                  className="sqr-btn"
                >
                  Retry
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-surface p-12 text-center border border-surface-border space-y-4">
                <div className="w-16 h-16 mx-auto bg-surface-gray text-dark-light flex items-center justify-center rounded-full">
                  <PackageX size={32} />
                </div>
                <h3 className="text-lg font-bold text-dark">No Matching Products</h3>
                <p className="text-xs text-dark-light max-w-md mx-auto">
                  No marketplace items matched your selected filters. Try adjusting your price range, clearing brand/seller filters, or resetting all filters.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/shop', { scroll: false })}
                  className="sqr-btn"
                >
                  Reset All Filters
                </button>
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

                {/* Infinite Scroll Sentinel + Status Indicator */}
                <div ref={sentinelRef} className="mt-10 py-6 flex flex-col items-center justify-center gap-3">
                  {loadingMore && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                      <Loader2 size={18} className="animate-spin" />
                      <span>Loading more products...</span>
                    </div>
                  )}

                  {!loadingMore && hasMore && (
                    <button
                      type="button"
                      onClick={loadMoreProducts}
                      className="sqr-btn-outline px-6 py-2 text-xs uppercase font-bold"
                    >
                      Load More Products
                    </button>
                  )}

                  {!hasMore && products.length > 0 && (
                    <div className="flex items-center gap-4 text-xs text-dark-light">
                      <span>
                        All {products.length.toLocaleString()} matching products loaded
                      </span>
                      <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="inline-flex items-center gap-1 text-primary font-bold hover:underline"
                      >
                        <ArrowUp size={13} />
                        <span>Back to Top</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      <MobileFilterDrawer
        isOpen={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
        filtersMeta={filtersMeta}
        filtersLoading={filtersLoading}
        selectedCategory={categoryParam}
        selectedSubCategory={subCategoryParam}
        selectedBrands={selectedBrands}
        selectedVendors={selectedVendors}
        ownerType={ownerTypeParam}
        priceBounds={priceBounds}
        priceRange={priceDraft}
        minRating={ratingParam}
        inStockOnly={inStockOnly}
        onSaleOnly={onSaleOnly}
        featuredOnly={featuredOnly}
        newOnly={newOnly}
        bestsellerOnly={bestsellerOnly}
        hasVideoOnly={hasVideoOnly}
        productType={typeParam}
        selectedTag={tagParam}
        onCategorySelect={(cat) => {
          updateQuery({ category: cat, sub: undefined });
          setIsMobileFiltersOpen(false);
        }}
        onSubCategorySelect={(cat, sub) => {
          updateQuery({ category: cat, sub });
          setIsMobileFiltersOpen(false);
        }}
        onToggleBrand={(slug) => toggleMultiParam('brand', selectedBrands, slug)}
        onToggleVendor={(slug) => toggleMultiParam('vendor', selectedVendors, slug)}
        onOwnerTypeChange={(owner) =>
          updateQuery({ owner_type: owner === 'all' ? undefined : owner })
        }
        onPriceChange={setPriceDraft}
        onApplyPrice={(range) => {
          const target = range || priceDraft;
          updateQuery({
            minPrice: String(target[0]),
            maxPrice: String(target[1]),
          });
          setIsMobileFiltersOpen(false);
        }}
        onRatingChange={(rating) =>
          updateQuery({ rating: rating ? String(rating) : undefined })
        }
        onToggleFlag={(key, val) =>
          updateQuery({ [key]: val ? '1' : undefined })
        }
        onTypeChange={(type) => updateQuery({ type })}
        onTagSelect={(tag) => {
          updateQuery({ tag });
          setIsMobileFiltersOpen(false);
        }}
      />

      <QuickViewModal />
    </div>
  );
}

export default function ShopPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container mx-auto px-4 py-20 text-center text-xs text-dark-light">
          Loading marketplace catalog...
        </div>
      }
    >
      <ShopCatalog />
    </React.Suspense>
  );
}
