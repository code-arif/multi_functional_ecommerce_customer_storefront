'use client';

import * as React from 'react';
import Link from 'next/link';
import { Home, ChevronRight, Store, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { MOCK_CATEGORIES } from '@/data/mock-data';

export default function VendorRegisterPage() {
  const [storeName, setStoreName] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const slug = storeName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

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
            <span className="text-dark font-semibold">Vendor Onboarding</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8 max-w-3xl">
        {submitted ? (
          <div className="bg-surface p-10 border border-surface-border shadow-sm text-center space-y-4 animate-fadeIn">
            <div className="w-16 h-16 mx-auto bg-emerald-100 text-emerald-600 flex items-center justify-center rounded-full">
              <CheckCircle2 size={36} />
            </div>
            <h1 className="text-2xl font-bold uppercase tracking-tight text-dark">
              Seller Application Submitted!
            </h1>
            <p className="text-xs text-dark-light max-w-md mx-auto leading-relaxed">
              Thank you for applying to sell on Z-SHOP Marketplace! Our vendor onboarding and compliance team will review your business credentials and reach out within 24 hours.
            </p>
            <div className="pt-2">
              <Link href="/" className="sqr-btn inline-flex items-center gap-2">
                <span>Return to Homepage</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-surface p-6 sm:p-10 border border-surface-border shadow-sm space-y-6">
            <div className="border-b border-surface-border pb-4 space-y-1">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <Store size={16} />
                <span>Seller Onboarding Portal</span>
              </div>
              <h1 className="text-2xl font-extrabold uppercase tracking-tight text-dark">
                Become a Marketplace Vendor
              </h1>
              <p className="text-xs text-dark-light">
                Launch your digital store, connect with millions of shoppers, and enjoy transparent payouts with seller protection.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 text-xs">
              {/* 1. Store Details */}
              <div className="space-y-4">
                <h3 className="font-bold uppercase tracking-wider text-[11px] text-dark border-b border-surface-border pb-1">
                  1. Store Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Store Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Apex Tech Direct"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Store URL Preview
                    </label>
                    <div className="h-9 px-3 bg-surface-gray border border-surface-border flex items-center text-dark-light truncate">
                      zshop.com/vendors/<span className="font-bold text-dark">{slug || 'your-store'}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Primary Category *
                    </label>
                    <select
                      required
                      className="w-full h-9 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none cursor-pointer"
                    >
                      {MOCK_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Tax ID / Business Registration No. *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="EIN / VAT / Trade License"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                    Store Bio & Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe what your brand specializes in..."
                    className="w-full p-3 border border-surface-border focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* 2. Contact Information */}
              <div className="space-y-4">
                <h3 className="font-bold uppercase tracking-wider text-[11px] text-dark border-b border-surface-border pb-1">
                  2. Business Representative Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Contact Person Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Business Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="seller@yourbrand.com"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Support Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 000-0000"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Warehouse / Return Location *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="City, State, Country"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Agreement */}
              <div className="p-4 bg-surface-gray border border-surface-border space-y-2">
                <label className="inline-flex items-start gap-2 cursor-pointer text-dark-muted font-medium">
                  <input type="checkbox" required className="accent-primary w-4 h-4 mt-0.5" />
                  <span>
                    I confirm that I am an authorized distributor or manufacturer. I agree to the{' '}
                    <strong className="text-dark">Marketplace Seller Agreement</strong>, standard commission rates, and refund policies.
                  </span>
                </label>
              </div>

              <button type="submit" className="sqr-btn w-full py-3 text-center text-sm">
                Submit Vendor Application
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
