import * as React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronRight,
  Truck,
  ShieldCheck,
  Headphones,
  RotateCcw,
  Zap,
  CreditCard,
  Users,
  Store,
  Award,
  Facebook,
  Twitter,
  Linkedin,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { MOCK_TEAM_MEMBERS } from '@/data/mock-data';
import { TestimonialSlider } from '@/components/modules/home/testimonial-slider';
import { BrandSlider } from '@/components/modules/home/brand-slider';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';

export const metadata: Metadata = {
  title: 'About Us | Z-SHOP Multi-Vendor Mega Shop',
  description:
    'Learn more about Z-SHOP, our mission, verified multi-vendor marketplace ecosystem, leadership team, and customer commitment.',
  openGraph: {
    title: 'About Us | Z-SHOP Multi-Vendor Platform',
    description:
      'Learn more about Z-SHOP, our mission, verified multi-vendor marketplace ecosystem, leadership team, and customer commitment.',
    images: ['/images/about/about.jpg'],
  },
};

export default function AboutUsPage() {
  const breadcrumbItems = [
    { name: 'Home', url: 'https://z-shop.example.com' },
    { name: 'About Us', url: 'https://z-shop.example.com/about-us' },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbItems} />

      {/* Breadcrumbs Area */}
      <div className="bg-surface-gray border-b border-surface-border py-2.5 sm:py-3">
        <div className="container mx-auto px-4">
          <nav aria-label="breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-dark-light flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight size={12} className="text-dark-muted shrink-0" />
            <span className="text-dark font-semibold capitalize">About Us</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 sm:py-10 lg:py-12 space-y-10 sm:space-y-14 lg:space-y-16">
        {/* Story Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-4">
            <div className="space-y-1.5 sm:space-y-2">
              <span className="text-[11px] sm:text-xs uppercase font-extrabold tracking-widest text-primary block">
                Our Story & Vision
              </span>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-dark tracking-tight leading-snug">
                <span>Provide Best </span>
                <span className="text-primary">Product For You</span>
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-dark-muted leading-relaxed">
              Welcome to <strong>Z-SHOP</strong>, your premier destination for next-generation consumer electronics, computing gear, and lifestyle technology. We empower independent manufacturers, certified refurbishers, and authorized tech distributors to showcase authentic products directly to global customers.
            </p>

            <p className="text-xs sm:text-sm text-dark-muted leading-relaxed">
              Our decentralized multi-vendor architecture ensures you get transparent vendor ratings, verified seller credentials, and direct manufacturer support without compromising on centralized checkout simplicity, guaranteed escrow payments, and rapid parcel fulfillment.
            </p>

            <p className="text-xs sm:text-sm text-dark-muted leading-relaxed">
              Every seller on our platform undergoes strict identity and warranty compliance verification. Whether you are outfitting a creative studio or finding the latest gaming peripherals, Z-SHOP delivers reliability at competitive prices.
            </p>

            {/* Marketplace Highlights Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 pt-3 sm:pt-4 border-t border-surface-border">
              <div className="text-center p-2.5 sm:p-3 bg-surface-gray border border-surface-border">
                <span className="block text-lg sm:text-2xl font-black text-primary leading-tight">
                  50k+
                </span>
                <span className="text-[10px] sm:text-[11px] text-dark-muted font-bold uppercase tracking-wider block mt-0.5">
                  Products
                </span>
              </div>
              <div className="text-center p-2.5 sm:p-3 bg-surface-gray border border-surface-border">
                <span className="block text-lg sm:text-2xl font-black text-primary leading-tight">
                  150+
                </span>
                <span className="text-[10px] sm:text-[11px] text-dark-muted font-bold uppercase tracking-wider block mt-0.5">
                  Verified Sellers
                </span>
              </div>
              <div className="text-center p-2.5 sm:p-3 bg-surface-gray border border-surface-border">
                <span className="block text-lg sm:text-2xl font-black text-primary leading-tight">
                  99.8%
                </span>
                <span className="text-[10px] sm:text-[11px] text-dark-muted font-bold uppercase tracking-wider block mt-0.5">
                  Fulfillment
                </span>
              </div>
              <div className="text-center p-2.5 sm:p-3 bg-surface-gray border border-surface-border">
                <span className="block text-lg sm:text-2xl font-black text-primary leading-tight">
                  25k+
                </span>
                <span className="text-[10px] sm:text-[11px] text-dark-muted font-bold uppercase tracking-wider block mt-0.5">
                  5★ Reviews
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded overflow-hidden shadow-md sm:shadow-lg border border-surface-border group">
              <div className="relative h-[220px] sm:h-[320px] lg:h-[400px] w-full">
                <Image
                  src="/images/about/about.jpg"
                  alt="Z-SHOP Multi-Vendor Showcase"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  priority
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-dark/85 via-dark/30 to-transparent flex items-end p-4 sm:p-6">
                <div className="text-surface">
                  <span className="text-[10px] sm:text-xs uppercase tracking-wider text-accent font-bold block">
                    Enterprise Multi-Vendor Quality
                  </span>
                  <h3 className="text-sm sm:text-lg font-bold text-white leading-tight mt-0.5">
                    Engineered for Global Scale & Speed
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2 px-2">
            <span className="text-[11px] sm:text-xs uppercase font-extrabold tracking-widest text-primary block">
              Core Principles
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-dark uppercase tracking-wide">
              Why Choose Z-SHOP
            </h2>
            <div className="w-12 h-1 bg-primary mx-auto" />
            <p className="text-xs sm:text-sm text-dark-muted leading-relaxed">
              Built from the ground up for transparency, performance, and seller empowerment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
            <div className="p-4 sm:p-6 bg-surface border border-surface-border hover:border-primary transition-all duration-300 text-center space-y-2.5 sm:space-y-3 group shadow-xs sm:shadow-sm hover:shadow-md">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-primary-light text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-surface transition-colors">
                <Truck className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-dark group-hover:text-primary transition-colors">
                Free Worldwide Shipping
              </h3>
              <p className="text-xs text-dark-muted leading-relaxed">
                Enjoy consolidated free shipping thresholds across certified vendors with live parcel tracking right to your doorstep.
              </p>
            </div>

            <div className="p-4 sm:p-6 bg-surface border border-surface-border hover:border-primary transition-all duration-300 text-center space-y-2.5 sm:space-y-3 group shadow-xs sm:shadow-sm hover:shadow-md">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-primary-light text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-surface transition-colors">
                <Zap className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-dark group-hover:text-primary transition-colors">
                Lightning Fast Delivery
              </h3>
              <p className="text-xs text-dark-muted leading-relaxed">
                Partnered with premier regional logistics carriers ensuring same-day warehouse dispatch and rapid express air transit.
              </p>
            </div>

            <div className="p-4 sm:p-6 bg-surface border border-surface-border hover:border-primary transition-all duration-300 text-center space-y-2.5 sm:space-y-3 group shadow-xs sm:shadow-sm hover:shadow-md">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-primary-light text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-surface transition-colors">
                <Headphones className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-dark group-hover:text-primary transition-colors">
                24/7 Dedicated Support
              </h3>
              <p className="text-xs text-dark-muted leading-relaxed">
                Our multilingual customer care and dispute resolution team is available round the clock via chat, phone, and email.
              </p>
            </div>

            <div className="p-4 sm:p-6 bg-surface border border-surface-border hover:border-primary transition-all duration-300 text-center space-y-2.5 sm:space-y-3 group shadow-xs sm:shadow-sm hover:shadow-md">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-primary-light text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-surface transition-colors">
                <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-dark group-hover:text-primary transition-colors">
                100% Verified Sellers
              </h3>
              <p className="text-xs text-dark-muted leading-relaxed">
                Every merchant undergoes rigorous background checks and continuous performance scoring to ensure genuine stock.
              </p>
            </div>

            <div className="p-4 sm:p-6 bg-surface border border-surface-border hover:border-primary transition-all duration-300 text-center space-y-2.5 sm:space-y-3 group shadow-xs sm:shadow-sm hover:shadow-md">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-primary-light text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-surface transition-colors">
                <RotateCcw className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-dark group-hover:text-primary transition-colors">
                30-Day Money Back Guarantee
              </h3>
              <p className="text-xs text-dark-muted leading-relaxed">
                Hassle-free returns and instant store refunds if any delivered item does not match product specifications.
              </p>
            </div>

            <div className="p-4 sm:p-6 bg-surface border border-surface-border hover:border-primary transition-all duration-300 text-center space-y-2.5 sm:space-y-3 group shadow-xs sm:shadow-sm hover:shadow-md">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-primary-light text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-surface transition-colors">
                <CreditCard className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-dark group-hover:text-primary transition-colors">
                Secure Escrow Checkout
              </h3>
              <p className="text-xs text-dark-muted leading-relaxed">
                Your payment is held in safe multi-currency escrow and released to vendors only upon successful parcel receipt.
              </p>
            </div>
          </div>
        </section>

        {/* Leadership Team Section */}
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2 px-2">
            <span className="text-[11px] sm:text-xs uppercase font-extrabold tracking-widest text-primary block">
              Meet The Innovators
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-dark uppercase tracking-wide">
              Our Leadership Team
            </h2>
            <div className="w-12 h-1 bg-primary mx-auto" />
            <p className="text-xs sm:text-sm text-dark-muted leading-relaxed">
              Dedicated professionals committed to elevating digital commerce worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {MOCK_TEAM_MEMBERS.map((member) => (
              <div
                key={member.id}
                className="bg-surface border border-surface-border overflow-hidden group hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Image Container with Desktop Social Overlay */}
                <div className="relative h-56 sm:h-64 w-full bg-surface-gray overflow-hidden shrink-0">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Social Overlay for Desktop Hover */}
                  <div className="hidden sm:flex absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center gap-3">
                    <a
                      href={member.socials.facebook || '#'}
                      className="w-9 h-9 rounded-full bg-surface text-dark hover:bg-primary hover:text-surface flex items-center justify-center transition-colors shadow-sm"
                      aria-label={`${member.name} Facebook`}
                    >
                      <Facebook size={16} />
                    </a>
                    <a
                      href={member.socials.twitter || '#'}
                      className="w-9 h-9 rounded-full bg-surface text-dark hover:bg-primary hover:text-surface flex items-center justify-center transition-colors shadow-sm"
                      aria-label={`${member.name} Twitter`}
                    >
                      <Twitter size={16} />
                    </a>
                    <a
                      href={member.socials.linkedin || '#'}
                      className="w-9 h-9 rounded-full bg-surface text-dark hover:bg-primary hover:text-surface flex items-center justify-center transition-colors shadow-sm"
                      aria-label={`${member.name} LinkedIn`}
                    >
                      <Linkedin size={16} />
                    </a>
                  </div>
                </div>

                {/* Member Details */}
                <div className="p-3.5 sm:p-4 text-center space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-dark capitalize tracking-wide">
                      {member.name}
                    </h3>
                    <span className="text-[11px] sm:text-xs text-primary font-semibold block capitalize">
                      {member.role}
                    </span>
                    <p className="text-[11px] sm:text-xs text-dark-muted line-clamp-3 pt-1.5 leading-relaxed">
                      {member.bio}
                    </p>
                  </div>

                  {/* Direct Mobile Social Icons (for Touch Devices where hover does not apply) */}
                  <div className="flex sm:hidden items-center justify-center gap-2 pt-3 mt-2 border-t border-surface-border">
                    <a
                      href={member.socials.facebook || '#'}
                      className="w-7 h-7 rounded-full bg-surface-gray text-dark-muted hover:text-primary flex items-center justify-center transition-colors border border-surface-border"
                      aria-label={`${member.name} Facebook`}
                    >
                      <Facebook size={13} />
                    </a>
                    <a
                      href={member.socials.twitter || '#'}
                      className="w-7 h-7 rounded-full bg-surface-gray text-dark-muted hover:text-primary flex items-center justify-center transition-colors border border-surface-border"
                      aria-label={`${member.name} Twitter`}
                    >
                      <Twitter size={13} />
                    </a>
                    <a
                      href={member.socials.linkedin || '#'}
                      className="w-7 h-7 rounded-full bg-surface-gray text-dark-muted hover:text-primary flex items-center justify-center transition-colors border border-surface-border"
                      aria-label={`${member.name} LinkedIn`}
                    >
                      <Linkedin size={13} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Customer CTA Banner for Multi-Vendor Engagement */}
        <section className="bg-dark text-white p-6 sm:p-10 border-l-4 border-primary relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-[11px] uppercase tracking-wider text-accent font-extrabold">
                Join Our Marketplace Ecosystem
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                Ready to Experience Next-Gen Multi-Vendor Commerce?
              </h2>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Shop from 150+ verified electronics manufacturers or register your storefront to reach millions of global tech shoppers today.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <Link
                href="/shop"
                className="sqr-btn text-xs py-3 px-6 text-center inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Browse Products</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center px-6 py-3 border border-white/30 text-white text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:bg-white hover:text-dark rounded-none text-center"
              >
                Become a Seller
              </Link>
            </div>
          </div>
        </section>

        {/* Testimonials Showcase */}
        <section>
          <TestimonialSlider />
        </section>

        {/* Partner Brands */}
        <section className="space-y-4">
          <div className="text-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-dark-muted">
              Trusted By Global Hardware & Audio Leaders
            </h3>
          </div>
          <BrandSlider />
        </section>
      </div>
    </>
  );
}
