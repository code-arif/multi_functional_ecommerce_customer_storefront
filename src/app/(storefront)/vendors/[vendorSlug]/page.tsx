'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound, useParams } from 'next/navigation';
import { MOCK_VENDORS, MOCK_PRODUCTS } from '@/data/mock-data';
import { ProductCard, QuickViewModal } from '@/components/modules/product';
import { RatingStars } from '@/components/ui';
import { VoucherStrip } from '@/components/modules/voucher';
import {
  ShieldCheck,
  MapPin,
  Mail,
  Phone,
  Package,
  Home,
  ChevronRight,
  Store,
  LayoutGrid,
  List,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function VendorStorefrontPage() {
  const params = useParams();
  const vendorSlug = params.vendorSlug as string;

  const vendor = MOCK_VENDORS.find((v) => v.slug === vendorSlug);
  if (!vendor) {
    notFound();
  }

  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = React.useState('featured');

  const vendorProducts = React.useMemo(() => {
    const list = MOCK_PRODUCTS.filter((p) => p.vendor.id === vendor.id);
    switch (sortBy) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating);
      default:
        return list;
    }
  }, [vendor.id, sortBy]);

  return (
    <div className="bg-surface-gray pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <Link href="/vendors" className="hover:text-primary transition-colors">
              Vendors
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">{vendor.name}</span>
          </nav>
        </div>
      </div>

      {/* Vendor Profile Hero Card */}
      <div className="container mx-auto px-4 pt-8">
        <div className="bg-surface border border-surface-border shadow-sm overflow-hidden mb-8">
          {/* Banner */}
          <div className="relative h-44 sm:h-60 w-full bg-surface-gray">
            <Image
              src={vendor.banner || '/images/banner/home3_static8.jpg'}
              alt={`${vendor.name} Storefront Banner`}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/30" />
          </div>

          {/* Store Info Ribbon */}
          <div className="p-6 sm:p-8 pt-0 relative flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5 -mt-12 sm:-mt-16 relative z-10">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-surface shadow-lg bg-surface p-2 overflow-hidden relative shrink-0">
                <Image
                  src={vendor.logo}
                  alt={vendor.name}
                  fill
                  sizes="112px"
                  className="object-contain"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-dark">{vendor.name}</h1>
                  {vendor.verified && (
                    <span
                      title="Verified Marketplace Vendor"
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase rounded-full"
                    >
                      <ShieldCheck size={12} />
                      Verified
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <RatingStars rating={vendor.rating} showNumber size={14} />
                  <span className="text-xs text-dark-light">
                    ({vendor.reviewCount} customer reviews)
                  </span>
                </div>

                <p className="text-xs text-dark-light max-w-xl pt-1">
                  {vendor.description}
                </p>
              </div>
            </div>

            {/* Quick Contact Badges */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-2 text-xs text-dark-light shrink-0">
              {vendor.address && (
                <div className="flex items-center gap-2">
                  <MapPin size={13} className="text-primary shrink-0" />
                  <span>{vendor.address}</span>
                </div>
              )}
              {vendor.email && (
                <div className="flex items-center gap-2">
                  <Mail size={13} className="text-primary shrink-0" />
                  <span>{vendor.email}</span>
                </div>
              )}
              {vendor.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={13} className="text-primary shrink-0" />
                  <span>{vendor.phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Seller Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-surface-border divide-x divide-surface-border bg-surface-gray text-center py-3 text-xs">
            <div className="p-2">
              <span className="text-[10px] uppercase font-bold text-dark-light block">Store Products</span>
              <span className="font-bold text-dark text-sm">{vendorProducts.length} Active Items</span>
            </div>
            <div className="p-2">
              <span className="text-[10px] uppercase font-bold text-dark-light block">Positive Feedback</span>
              <span className="font-bold text-emerald-600 text-sm">99.4%</span>
            </div>
            <div className="p-2">
              <span className="text-[10px] uppercase font-bold text-dark-light block">Avg Rating</span>
              <span className="font-bold text-primary text-sm">{vendor.rating} / 5.0</span>
            </div>
            <div className="p-2">
              <span className="text-[10px] uppercase font-bold text-dark-light block">Member Status</span>
              <span className="font-bold text-dark text-sm">Official Seller</span>
            </div>
          </div>
        </div>

        {/* Store Vouchers & Promotion Ribbon */}
        <VoucherStrip
          vendorId={vendor.id}
          vendorName={vendor.name}
          className="mb-6 shadow-xs"
        />

        {/* Vendor Catalog Header */}
        <div className="bg-surface p-4 border border-surface-border mb-6 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center border border-surface-border divide-x divide-surface-border">
              <button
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
              Available from {vendor.name} ({vendorProducts.length})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-dark-light font-semibold uppercase text-[10px]">Sort:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-8 px-2 border border-surface-border text-xs bg-surface focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid / List */}
        {vendorProducts.length === 0 ? (
          <div className="bg-surface p-12 text-center border border-surface-border">
            <Package size={32} className="mx-auto text-dark-light mb-2" />
            <h3 className="font-bold text-sm text-dark">No products currently listed</h3>
            <p className="text-xs text-dark-light mt-1">
              This seller hasn&apos;t added any products to their inventory yet.
            </p>
          </div>
        ) : (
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
        )}
      </div>

      {/* Global Quick View Modal */}
      <QuickViewModal />
    </div>
  );
}
