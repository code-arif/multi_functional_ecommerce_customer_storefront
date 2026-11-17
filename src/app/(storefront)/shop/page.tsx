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
  ShopPagination,
} from '@/components/modules/shop';
import { ProductCard, QuickViewModal } from '@/components/modules/product';
import { MOCK_PRODUCTS } from '@/data/mock-data';
import { Product } from '@/types';
import { ChevronRight, Home, PackageX } from 'lucide-react';
import { cn } from '@/lib/utils';

function ShopCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read URL params
  const categoryParam = searchParams.get('category') || undefined;
  const subCategoryParam = searchParams.get('sub') || undefined;
  const vendorParam = searchParams.get('vendor') || undefined;
  const searchParam = searchParams.get('q') || undefined;
  const sortParam = searchParams.get('sort') || 'relevance';
  const minPriceParam = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : 0;
  const maxPriceParam = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 1500;
  const tagParam = searchParams.get('tag') || undefined;

  // Local filter states
  const [priceRange, setPriceRange] = React.useState<[number, number]>([
    minPriceParam,
    maxPriceParam,
  ]);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = React.useState(false);

  const pageSize = 8;

  // Sync price slider when query params change
  React.useEffect(() => {
    setPriceRange([minPriceParam, maxPriceParam]);
  }, [minPriceParam, maxPriceParam]);

  // Update URL helper
  const updateQuery = (newParams: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    router.push(`/shop?${params.toString()}`);
    setCurrentPage(1);
  };

  // Filter & Sort logic
  const filteredProducts = React.useMemo(() => {
    return MOCK_PRODUCTS.filter((product) => {
      // Category filter
      if (categoryParam) {
        const matchesCategory =
          product.category.toLowerCase().replace(/[^a-z0-9]/g, '-') === categoryParam ||
          product.category.toLowerCase().includes(categoryParam.replace(/-/g, ' '));
        if (!matchesCategory) return false;
      }

      // Subcategory filter
      if (subCategoryParam) {
        const matchesSub =
          product.subCategory?.toLowerCase().replace(/[^a-z0-9]/g, '-') === subCategoryParam;
        if (!matchesSub) return false;
      }

      // Vendor filter
      if (vendorParam && product.vendor.slug !== vendorParam) {
        return false;
      }

      // Search query filter
      if (searchParam) {
        const q = searchParam.toLowerCase();
        const matchesQuery =
          product.title.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      // Tag filter
      if (tagParam) {
        const q = tagParam.toLowerCase();
        const matchesTag =
          product.slug.includes(q) ||
          product.title.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        if (!matchesTag) return false;
      }

      // Price filter
      if (product.price < priceRange[0] || product.price > priceRange[1]) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      switch (sortParam) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        default:
          return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      }
    });
  }, [categoryParam, subCategoryParam, vendorParam, searchParam, tagParam, priceRange, sortParam]);

  // Pagination slice
  const totalPages = Math.ceil(filteredProducts.length / pageSize);
  const paginatedProducts = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  return (
    <div className="bg-surface-gray pb-16">
      {/* Breadcrumb Area */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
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
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Left Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 hidden lg:block">
            <ShopSidebar
              selectedCategory={categoryParam}
              selectedSubCategory={subCategoryParam}
              selectedVendor={vendorParam}
              priceRange={priceRange}
              onCategorySelect={(cat) => updateQuery({ category: cat, sub: undefined })}
              onSubCategorySelect={(sub) => updateQuery({ sub })}
              onVendorSelect={(vendor) => updateQuery({ vendor })}
              onPriceChange={setPriceRange}
              onApplyPrice={() =>
                updateQuery({
                  minPrice: String(priceRange[0]),
                  maxPrice: String(priceRange[1]),
                })
              }
              onTagSelect={(tag) => updateQuery({ tag })}
            />
          </aside>

          {/* Main Catalog Area */}
          <main className="flex-1 min-w-0">
            {/* Top Promotional Shop Banner */}
            <div className="relative w-full h-36 sm:h-48 md:h-56 mb-6 overflow-hidden border border-surface-border bg-surface-gray">
              <Image
                src="/images/banner/banner_static1.jpg"
                alt="Shop Promotion Banner"
                fill
                sizes="(max-width: 1024px) 100vw, 75vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center p-6 sm:p-10">
                <div className="text-white space-y-2">
                  <span className="text-xs uppercase font-bold text-accent tracking-widest">
                    Marketplace Catalog
                  </span>
                  <h2 className="text-xl sm:text-3xl font-black uppercase tracking-tight text-white">
                    Discover Top Verified Sellers
                  </h2>
                  <p className="text-xs text-gray-200 max-w-md hidden sm:block">
                    Explore high-quality drones, smart audio, cameras, and laptops from authorized multi-vendor stores.
                  </p>
                </div>
              </div>
            </div>

            {/* Shop Toolbar (View mode & Sort dropdown) */}
            <ShopToolbar
              totalResults={filteredProducts.length}
              currentPage={currentPage}
              pageSize={pageSize}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortParam}
              onSortByChange={(sort) => updateQuery({ sort })}
              onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
            />

            {/* Active Filter Pills */}
            <ActiveFilters
              selectedCategory={categoryParam}
              selectedSubCategory={subCategoryParam}
              selectedVendor={vendorParam}
              priceRange={priceRange}
              searchQuery={searchParam}
              onRemoveCategory={() => updateQuery({ category: undefined, sub: undefined })}
              onRemoveSubCategory={() => updateQuery({ sub: undefined })}
              onRemoveVendor={() => updateQuery({ vendor: undefined })}
              onResetPrice={() => {
                setPriceRange([0, 1500]);
                updateQuery({ minPrice: undefined, maxPrice: undefined });
              }}
              onRemoveSearch={() => updateQuery({ q: undefined })}
              onClearAll={() =>
                router.push('/shop')
              }
            />

            {/* Product Grid / List Content */}
            {filteredProducts.length === 0 ? (
              <div className="bg-surface p-12 text-center border border-surface-border space-y-4">
                <div className="w-16 h-16 mx-auto bg-surface-gray text-dark-light flex items-center justify-center rounded-full">
                  <PackageX size={32} />
                </div>
                <h3 className="text-lg font-bold text-dark">No Products Found</h3>
                <p className="text-xs text-dark-light max-w-md mx-auto">
                  No marketplace items matched your current filter selection. Try adjusting your price bounds, clearing selected categories, or resetting filters.
                </p>
                <button
                  onClick={() => router.push('/shop')}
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
                  {paginatedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      layout={viewMode}
                    />
                  ))}
                </div>

                {/* Pagination */}
                <ShopPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      <MobileFilterDrawer
        isOpen={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
        selectedCategory={categoryParam}
        selectedSubCategory={subCategoryParam}
        selectedVendor={vendorParam}
        priceRange={priceRange}
        onCategorySelect={(cat) => {
          updateQuery({ category: cat, sub: undefined });
          setIsMobileFiltersOpen(false);
        }}
        onSubCategorySelect={(sub) => {
          updateQuery({ sub });
          setIsMobileFiltersOpen(false);
        }}
        onVendorSelect={(vendor) => {
          updateQuery({ vendor });
          setIsMobileFiltersOpen(false);
        }}
        onPriceChange={setPriceRange}
        onApplyPrice={() => {
          updateQuery({
            minPrice: String(priceRange[0]),
            maxPrice: String(priceRange[1]),
          });
          setIsMobileFiltersOpen(false);
        }}
        onTagSelect={(tag) => {
          updateQuery({ tag });
          setIsMobileFiltersOpen(false);
        }}
      />

      {/* Global Quick View Modal */}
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
