'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MOCK_VENDORS, MOCK_PRODUCTS } from '@/data/mock-data';
import { RatingStars } from '@/components/ui';
import { ShieldCheck, Store, MapPin, Mail, Phone, ArrowRight, Search, Package } from 'lucide-react';

export default function VendorsDirectoryPage() {
  const [search, setSearch] = React.useState('');

  const filteredVendors = MOCK_VENDORS.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.description?.toLowerCase().includes(search.toLowerCase()) ||
      v.address?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-surface-gray pb-16">
      {/* Header Banner */}
      <div className="bg-dark text-white py-12 border-b border-surface-border">
        <div className="container mx-auto px-4 text-center max-w-2xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">
            Multi-Vendor Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
            Verified Marketplace Sellers
          </h1>
          <p className="text-xs sm:text-sm text-gray-300">
            Browse our authorized independent stores, compare customer satisfaction ratings, and shop directly with verified electronics and tech vendors.
          </p>

          {/* Search Box */}
          <div className="pt-4 max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search sellers by store name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 pl-10 pr-4 text-xs text-dark bg-white focus:outline-none"
              />
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-light"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVendors.map((vendor) => {
            const vendorProductsCount = MOCK_PRODUCTS.filter((p) => p.vendor.id === vendor.id).length;

            return (
              <div
                key={vendor.id}
                className="bg-surface border border-surface-border shadow-sm overflow-hidden flex flex-col justify-between hover:border-primary transition-all group"
              >
                <div>
                  {/* Banner */}
                  <div className="relative h-28 bg-surface-gray border-b border-surface-border">
                    <Image
                      src={vendor.banner || '/images/banner/banner_shop.jpg'}
                      alt={`${vendor.name} banner`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20" />
                  </div>

                  {/* Logo & Store Header */}
                  <div className="p-6 pt-0 relative">
                    <div className="w-16 h-16 rounded-full border-2 border-white shadow-md bg-surface p-1 relative -mt-8 mb-3 overflow-hidden">
                      <Image
                        src={vendor.logo}
                        alt={vendor.name}
                        fill
                        sizes="64px"
                        className="object-contain"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 mb-1">
                      <h3 className="text-base font-bold text-dark group-hover:text-primary transition-colors">
                        {vendor.name}
                      </h3>
                      {vendor.verified && (
                        <span title="Verified Seller">
                          <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <RatingStars rating={vendor.rating} size={13} />
                      <span className="text-xs text-dark-light">
                        {vendor.rating} ★ ({vendor.reviewCount} reviews)
                      </span>
                    </div>

                    <p className="text-xs text-dark-muted line-clamp-2 leading-relaxed mb-4">
                      {vendor.description}
                    </p>

                    <div className="space-y-1.5 text-xs text-dark-light border-t border-surface-border pt-3">
                      {vendor.address && (
                        <div className="flex items-center gap-2">
                          <MapPin size={13} className="text-primary shrink-0" />
                          <span className="truncate">{vendor.address}</span>
                        </div>
                      )}
                      {vendor.email && (
                        <div className="flex items-center gap-2">
                          <Mail size={13} className="text-primary shrink-0" />
                          <span className="truncate">{vendor.email}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-dark font-medium pt-1">
                        <Package size={13} className="text-primary shrink-0" />
                        <span>{vendorProductsCount} Active Products in Store</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-surface-gray border-t border-surface-border">
                  <Link
                    href={`/vendors/${vendor.slug}`}
                    className="sqr-btn w-full text-center flex items-center justify-center gap-1.5"
                  >
                    <span>Visit Seller Storefront</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
