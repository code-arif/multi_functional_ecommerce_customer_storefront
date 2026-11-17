'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  HeroSlider,
  BannerGrid,
  ProductTabs,
  HotDealsSection,
  TestimonialSlider,
  BrandSlider,
} from '@/components/modules/home';
import { QuickViewModal } from '@/components/modules/product';
import { MOCK_PRODUCTS, MOCK_VENDORS } from '@/data/mock-data';
import { RatingStars } from '@/components/ui';
import { ShieldCheck, ArrowRight, Store } from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { cn } from '@/lib/utils';

export default function StorefrontHomePage() {
  const isCategoryMenuOpen = useUIStore((state) => state.isCategoryMenuOpen);

  return (
    <div className="bg-surface-gray pb-12">
      {/* 1. Hero Area (Constrained within 1200px container, smoothly shifts when category menu is toggled) */}
      <div className="container mx-auto px-4 pt-4 sm:pt-6">
        <div
          className={cn(
            'transition-all duration-300',
            isCategoryMenuOpen ? 'lg:ml-[272px]' : 'lg:ml-0'
          )}
        >
          <HeroSlider />
        </div>
      </div>

      {/* Main Content Container */}
      <div className="container mx-auto px-4 space-y-8 mt-6 sm:mt-8">
        {/* 2. Promotional Banner Grid */}
        <BannerGrid />

        {/* 4. Hot Deals of the Week with Live Countdown */}
        <HotDealsSection products={MOCK_PRODUCTS} />

        {/* 5. Tabbed Product Showcase */}
        <ProductTabs products={MOCK_PRODUCTS} />

        {/* 6. Multi-Vendor Verified Sellers Showcase */}
        <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
          <div className="section-title">
            <div className="flex items-center gap-2">
              <Store size={20} className="text-primary" />
              <h3>Featured Marketplace Verified Sellers</h3>
            </div>
            <Link
              href="/vendors"
              className="text-xs font-bold uppercase text-primary hover:underline flex items-center gap-1"
            >
              <span>View All Vendors</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MOCK_VENDORS.map((vendor) => (
              <div
                key={vendor.id}
                className="border border-surface-border p-5 text-center bg-surface hover:border-primary transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="w-16 h-16 mx-auto mb-3 relative rounded-full overflow-hidden border border-surface-border bg-surface-gray">
                    <Image
                      src={vendor.logo}
                      alt={vendor.name}
                      fill
                      sizes="64px"
                      className="object-contain p-2 group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <h5 className="font-bold text-sm text-dark group-hover:text-primary transition-colors">
                      {vendor.name}
                    </h5>
                    {vendor.verified && (
                      <span title="Verified Seller">
                        <ShieldCheck size={14} className="text-emerald-600" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-dark-light mt-1 line-clamp-2">
                    {vendor.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-surface-border">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <RatingStars rating={vendor.rating} />
                    <span className="text-xs text-dark-light">({vendor.reviewCount})</span>
                  </div>
                  <Link
                    href={`/vendors/${vendor.slug}`}
                    className="sqr-btn-outline w-full text-center text-[10px]"
                  >
                    Visit Storefront
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7. Customer Testimonials */}
        <TestimonialSlider />

        {/* 8. Brand Partners Carousel */}
        <BrandSlider />
      </div>

      {/* Global Quick View Modal */}
      <QuickViewModal />
    </div>
  );
}
