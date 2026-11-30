'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  vendorApi,
  mapPublicVendorToVendor,
  mapCategoryProductToCard,
  sanitizeExternalUrl,
} from '@/lib/api/modules/vendor.api';
import { CategoryDetailProductItem } from '@/lib/api/modules/category.api';
import { PublicVendorDetail } from '@/types/vendor';
import { Product } from '@/types';
import { ProductCard, QuickViewModal } from '@/components/modules/product';
import { ShopPagination } from '@/components/modules/shop';
import { RatingStars } from '@/components/ui';
import { VoucherStrip } from '@/components/modules/voucher';
import { VendorScorecardBanner } from '@/components/modules/vendor';
import {
  ShieldCheck,
  MapPin,
  Globe,
  RotateCcw,
  Truck,
  Package,
  Home,
  ChevronRight,
  Store,
  LayoutGrid,
  List,
  Search,
  Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCmsPositionBanners } from '@/hooks/use-cms-banners';

const DEFAULT_BANNER = '/images/banner/home3_static8.jpg';
const DEFAULT_LOGO = '/images/brand/br1.png';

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

function VendorStorefrontContent() {
  const params = useParams<{ vendorSlug: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const vendorSlug = params?.vendorSlug ? decodeURIComponent(params.vendorSlug) : '';

  const categoryParam = searchParams.get('category') || undefined;
  const searchParam = searchParams.get('q') || undefined;
  const sortParam = searchParams.get('sort') || 'popular';
  const pageParam = Math.max(1, Number(searchParams.get('page') || 1));

  const [vendorDetail, setVendorDetail] = React.useState<
    PublicVendorDetail<CategoryDetailProductItem> | null
  >(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [searchInput, setSearchInput] = React.useState(searchParam || '');
  const [bannerError, setBannerError] = React.useState(false);
  const [logoError, setLogoError] = React.useState(false);

  React.useEffect(() => {
    setSearchInput(searchParam || '');
  }, [searchParam]);

  React.useEffect(() => {
    if (!vendorSlug) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setBannerError(false);
    setLogoError(false);

    vendorApi
      .getVendorBySlug(vendorSlug, {
        category: categoryParam,
        search: searchParam,
        sort: mapUiSortToApiSort(sortParam),
        page: pageParam,
        per_page: 20,
      })
      .then((res) => {
        if (!cancelled && res?.data) {
          setVendorDetail(res.data);
          document.title = `${res.data.shop_name} Official Store - Z-SHOP`;
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Store not found.');
          setVendorDetail(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [vendorSlug, categoryParam, searchParam, sortParam, pageParam]);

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
    router.push(`/vendors/${encodeURIComponent(vendorSlug)}${qs ? `?${qs}` : ''}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ q: searchInput.trim() || undefined });
  };

  const vendorProducts: Product[] = React.useMemo(() => {
    if (!vendorDetail?.products?.items) return [];
    return vendorDetail.products.items.map((item) => mapCategoryProductToCard(item));
  }, [vendorDetail]);

  if (loading && !vendorDetail) {
    return (
      <div className="bg-surface-gray pb-16">
        <div className="bg-surface-gray border-b border-surface-border py-4">
          <div className="container mx-auto px-4">
            <div className="h-4 w-56 bg-surface-border animate-pulse" />
          </div>
        </div>
        <div className="container mx-auto px-4 pt-8 space-y-6">
          <div className="bg-surface border border-surface-border overflow-hidden">
            <div className="h-44 sm:h-60 bg-surface-gray animate-pulse" />
            <div className="p-6 sm:p-8 space-y-3">
              <div className="h-6 w-56 bg-surface-gray animate-pulse" />
              <div className="h-4 w-96 max-w-full bg-surface-gray animate-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-surface border border-surface-border p-4 h-72 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!vendorDetail || error) {
    return (
      <div className="bg-surface-gray py-16">
        <div className="container mx-auto px-4 max-w-lg text-center">
          <div className="bg-surface border border-surface-border p-10 space-y-4 shadow-sm">
            <Store size={44} className="mx-auto text-dark-light" />
            <h1 className="text-xl font-bold text-dark">Store Not Found</h1>
            <p className="text-xs text-dark-light">
              {error || 'This seller store does not exist or is currently inactive.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link href="/vendors" className="sqr-btn text-xs px-5 py-2.5">
                All Sellers
              </Link>
              <Link href="/shop" className="sqr-btn-outline text-xs px-5 py-2.5">
                Browse Shop
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const vendorCmsBanners = useCmsPositionBanners('vendor_banner');
  const defaultVendorBanner = vendorCmsBanners[0]?.image_url || DEFAULT_BANNER;

  const vendorCardModel = mapPublicVendorToVendor(vendorDetail);
  const bannerSrc =
    bannerError || !vendorDetail.banner_url ? defaultVendorBanner : vendorDetail.banner_url;
  const logoSrc =
    logoError || !vendorDetail.logo_url ? DEFAULT_LOGO : vendorDetail.logo_url;
  const safeWebsite = sanitizeExternalUrl(vendorDetail.website);
  const pagination = vendorDetail.products?.pagination;
  const categories = vendorDetail.filters?.categories || [];

  return (
    <div className="bg-surface-gray pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <Link href="/vendors" className="hover:text-primary transition-colors">
              Vendors
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">{vendorDetail.shop_name}</span>
          </nav>
        </div>
      </div>

      {/* Vendor Profile Hero Card */}
      <div className="container mx-auto px-4 pt-8">
        <div className="bg-surface border border-surface-border shadow-sm overflow-hidden mb-8">
          {/* Banner */}
          <div className="relative h-44 sm:h-60 w-full bg-surface-gray">
            <Image
              src={bannerSrc}
              alt={`${vendorDetail.shop_name} Storefront Banner`}
              fill
              priority
              unoptimized={bannerSrc.startsWith('http')}
              sizes="100vw"
              onError={() => setBannerError(true)}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/30" />
          </div>

          {/* Store Info Ribbon */}
          <div className="p-6 sm:p-8 pt-0 relative flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5 -mt-12 sm:-mt-16 relative z-10">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-surface shadow-lg bg-surface p-2 overflow-hidden relative shrink-0">
                <Image
                  src={logoSrc}
                  alt={vendorDetail.shop_name}
                  fill
                  unoptimized={logoSrc.startsWith('http')}
                  sizes="112px"
                  onError={() => setLogoError(true)}
                  className="object-contain"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-dark">{vendorDetail.shop_name}</h1>
                  {vendorDetail.is_verified && (
                    <span
                      title="Verified Marketplace Vendor"
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase rounded-full"
                    >
                      <ShieldCheck size={12} />
                      Verified
                    </span>
                  )}
                  {vendorDetail.is_featured && (
                    <span className="inline-flex items-center px-2 py-0.5 bg-primary text-white text-[10px] font-black uppercase rounded-2xs tracking-wider">
                      Official Flagship
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <RatingStars rating={vendorDetail.average_rating} showNumber size={14} />
                  <span className="text-xs text-dark-light">
                    ({vendorDetail.total_reviews} customer reviews)
                  </span>
                </div>

                {vendorDetail.description && (
                  <p className="text-xs text-dark-light max-w-xl pt-1 leading-relaxed">
                    {vendorDetail.description}
                  </p>
                )}
              </div>
            </div>

            {/* Public Store Metadata (No PII / Private Warehouse Coordinates) */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-2 text-xs text-dark-light shrink-0">
              {vendorDetail.location && (
                <div className="flex items-center gap-2">
                  <MapPin size={13} className="text-primary shrink-0" />
                  <span>{vendorDetail.location}</span>
                </div>
              )}
              {vendorDetail.joined_at && (
                <div className="flex items-center gap-2">
                  <Calendar size={13} className="text-primary shrink-0" />
                  <span>Joined {vendorDetail.joined_at}</span>
                </div>
              )}
              {safeWebsite && (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary hover:underline"
                >
                  <Globe size={13} className="shrink-0" />
                  <span>Official Website</span>
                </a>
              )}
            </div>
          </div>

          {/* Store Shipping & Return Policies */}
          {(vendorDetail.policies?.shipping_policy || vendorDetail.policies?.return_policy) && (
            <div className="px-6 sm:px-8 py-3 border-t border-surface-border bg-surface-gray/50 flex flex-wrap items-center gap-6 text-xs text-dark-muted">
              {vendorDetail.policies?.shipping_policy && (
                <div className="flex items-center gap-1.5">
                  <Truck size={14} className="text-primary shrink-0" />
                  <span>{vendorDetail.policies.shipping_policy}</span>
                </div>
              )}
              {vendorDetail.policies?.return_policy && (
                <div className="flex items-center gap-1.5">
                  <RotateCcw size={14} className="text-emerald-600 shrink-0" />
                  <span>{vendorDetail.policies.return_policy}</span>
                </div>
              )}
            </div>
          )}

          {/* Seller Performance Scorecard Banner */}
          <VendorScorecardBanner
            vendor={vendorCardModel}
            productCount={vendorDetail.products_count}
          />
        </div>

        {/* Store Vouchers & Promotion Ribbon */}
        <VoucherStrip
          vendorId={vendorCardModel.id}
          vendorName={vendorCardModel.name}
          className="mb-6 shadow-xs"
        />

        {/* In-Store Category Pills */}
        {categories.length > 0 && (
          <div className="bg-surface p-4 border border-surface-border mb-6 flex items-center gap-2 flex-wrap text-xs">
            <span className="font-bold uppercase text-[10px] text-dark-light mr-1">
              Categories:
            </span>
            <button
              type="button"
              onClick={() => updateQuery({ category: undefined })}
              className={cn(
                'px-3 py-1 border text-xs font-medium transition-colors',
                !categoryParam
                  ? 'border-primary bg-primary text-white font-bold'
                  : 'border-surface-border text-dark-muted hover:border-primary hover:text-primary'
              )}
            >
              All ({vendorDetail.products_count})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.uuid}
                type="button"
                onClick={() => updateQuery({ category: cat.slug })}
                className={cn(
                  'px-3 py-1 border text-xs font-medium transition-colors',
                  categoryParam === cat.slug
                    ? 'border-primary bg-primary text-white font-bold'
                    : 'border-surface-border text-dark-muted hover:border-primary hover:text-primary'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Vendor Catalog Toolbar */}
        <div className="bg-surface p-4 border border-surface-border mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center border border-surface-border divide-x divide-surface-border">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 transition-colors focus:outline-none',
                  viewMode === 'grid'
                    ? 'bg-primary text-white'
                    : 'bg-surface text-dark-muted hover:text-primary hover:bg-surface-gray'
                )}
                title="Grid View"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 transition-colors focus:outline-none',
                  viewMode === 'list'
                    ? 'bg-primary text-white'
                    : 'bg-surface text-dark-muted hover:text-primary hover:bg-surface-gray'
                )}
                title="List View"
              >
                <List size={16} />
              </button>
            </div>
            <span className="font-semibold text-dark">
              {pagination?.total ?? vendorProducts.length} Products in {vendorDetail.shop_name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search in this store..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-8 pl-8 pr-3 border border-surface-border text-xs bg-surface focus:outline-none focus:border-primary w-48"
              />
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-dark-light"
              />
            </form>

            <div className="flex items-center gap-2">
              <label className="text-dark-light font-semibold uppercase text-[10px]">Sort:</label>
              <select
                value={sortParam}
                onChange={(e) => updateQuery({ sort: e.target.value })}
                className="h-8 px-2 border border-surface-border text-xs bg-surface focus:outline-none cursor-pointer"
              >
                <option value="popular">Most Popular</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid / List */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-surface border border-surface-border p-4 h-72 animate-pulse" />
            ))}
          </div>
        ) : vendorProducts.length === 0 ? (
          <div className="bg-surface p-12 text-center border border-surface-border space-y-2">
            <Package size={32} className="mx-auto text-dark-light mb-2" />
            <h3 className="font-bold text-sm text-dark">No matching products found</h3>
            <p className="text-xs text-dark-light">
              {categoryParam || searchParam
                ? 'Try clearing your category filter or search query.'
                : "This seller hasn't listed any active products yet."}
            </p>
            {(categoryParam || searchParam) && (
              <button
                type="button"
                onClick={() => updateQuery({ category: undefined, q: undefined })}
                className="sqr-btn-outline text-xs px-4 py-1.5 mt-2"
              >
                Reset Filters
              </button>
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
              {vendorProducts.map((p) => (
                <ProductCard key={p.id} product={p} layout={viewMode} />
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
      </div>

      {/* Global Quick View Modal */}
      <QuickViewModal />
    </div>
  );
}

export default function VendorStorefrontPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container mx-auto px-4 py-20 text-center text-xs text-dark-light">
          Loading seller storefront...
        </div>
      }
    >
      <VendorStorefrontContent />
    </React.Suspense>
  );
}
