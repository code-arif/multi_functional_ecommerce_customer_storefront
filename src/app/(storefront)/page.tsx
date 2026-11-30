'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  HeroSlider,
  BannerGrid,
  SidebarHotDeals,
  SidebarBestSeller,
  SidebarLatestBlog,
  SidebarTestimonials,
  MainFeaturedProducts,
  MainBannerStatistic1,
  MainNewArrivals,
  MainBannerStatistic2,
  MainCategoryFeatures,
  LatestProductSection,
  DarazCategorySection,
  BrandSlider,
} from '@/components/modules/home';
import { QuickViewModal } from '@/components/modules/product';
import { MOCK_PRODUCTS, MOCK_VENDORS, MOCK_BLOG_POSTS } from '@/data/mock-data';
import { RatingStars } from '@/components/ui';
import { ShieldCheck, ArrowRight, Store } from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { cn } from '@/lib/utils';
import { useCmsHomepageBanners } from '@/hooks/use-cms-banners';

export default function StorefrontHomePage() {
  const isCategoryMenuOpen = useUIStore((state) => state.isCategoryMenuOpen);
  const { heroBanners, bannersByPosition } = useCmsHomepageBanners();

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
          <HeroSlider banners={heroBanners} />
        </div>
      </div>

      {/* Main Content Container */}
      <div className="container mx-auto px-4 space-y-8 mt-6 sm:mt-8">
        {/* 2. Promotional Banner Grid (1:1 with template/screenshot) */}
        <BannerGrid bannersByPosition={bannersByPosition} />

        {/* 3. Page Wrapper: 2-Column Left-Right Section Layout (Matching Galio template/index.html) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sidebar (col-lg-3 / 25% width) */}
          <aside className="col-span-12 lg:col-span-3 space-y-6">
            {/* 1. Hot Deals Carousel with Countdown */}
            <SidebarHotDeals products={MOCK_PRODUCTS} />

            {/* 2. Best Seller Widget List */}
            <SidebarBestSeller products={MOCK_PRODUCTS} />

            {/* 3. Latest Blog Widget */}
            <SidebarLatestBlog posts={MOCK_BLOG_POSTS} />

            {/* 4. Testimonials (Clients Say) Widget */}
            <SidebarTestimonials />
          </aside>

          {/* Right Main Content (col-lg-9 / 75% width) */}
          <main className="col-span-12 lg:col-span-9 space-y-6">
            {/* 1. Featured Products Showcase */}
            <MainFeaturedProducts />

            {/* 2. Middle Banner Statistic (banner_static1.jpg) */}
            <MainBannerStatistic1 banner={bannersByPosition.homepage_middle?.[0]} />

            {/* 3. New Arrivals Showcase */}
            <MainNewArrivals />

            {/* 4. Middle 2-Banner Section (banner_static2.jpg & banner_static3.jpg) */}
            <MainBannerStatistic2
              leftBanner={bannersByPosition.home_mid_left?.[0] ?? bannersByPosition.promotional?.[0]}
              rightBanner={bannersByPosition.home_mid_right?.[0] ?? bannersByPosition.promotional?.[1]}
            />

            {/* 5. 3-Column Category Features (New Products, Most Viewed, Hot Sale) */}
            <MainCategoryFeatures products={MOCK_PRODUCTS} />
          </main>
        </div>

        {/* 4. Full-Width Bottom Section: Latest Product Showcase */}
        <LatestProductSection products={MOCK_PRODUCTS} />

        {/* 5. Daraz-Style Categories Section */}
        <DarazCategorySection />

        {/* 6. Multi-Vendor Verified Sellers Showcase */}
        <div className="bg-surface p-4 sm:p-6 border border-surface-border shadow-sm space-y-6">
          <div className="border-b border-surface-border flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="w-10 h-10 border border-surface-border border-b-transparent text-primary flex items-center justify-center bg-surface -mb-[1px]">
                <Store size={18} />
              </div>
              <h3 className="text-lg sm:text-xl font-bold uppercase text-dark pl-3 tracking-wide leading-none">
                Featured Marketplace Sellers
              </h3>
            </div>
            <Link
              href="/vendors"
              className="text-xs font-bold uppercase text-primary hover:underline flex items-center gap-1 -mb-[1px]"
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

        {/* 6. Popular Brand Partners Slider */}
        <BrandSlider />
      </div>

      {/* Global Quick View Modal */}
      <QuickViewModal />
    </div>
  );
}
