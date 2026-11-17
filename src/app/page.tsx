'use client';

import * as React from 'react';
import { Button, Badge, RatingStars, QuantityInput, DualRangeSlider, Modal } from '@/components/ui';
import { MOCK_PRODUCTS, MOCK_VENDORS } from '@/data/mock-data';
import { formatPrice } from '@/lib/utils';
import { CheckCircle2, ShoppingBag, ShieldCheck, Truck, Clock } from 'lucide-react';
import Image from 'next/image';

export default function Phase0Page() {
  const [qty, setQty] = React.useState(1);
  const [priceRange, setPriceRange] = React.useState<[number, number]>([50, 600]);
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <main className="min-h-screen bg-surface-gray py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header / Announcement */}
        <div className="bg-surface p-8 border-t-4 border-primary shadow-sm text-center">
          <div className="inline-flex items-center gap-2 text-primary font-bold tracking-widest text-xs uppercase mb-2">
            <CheckCircle2 size={16} />
            Phase 0 Completed Successfully
          </div>
          <h1 className="text-3xl font-extrabold text-dark tracking-tight uppercase">
            Z-SHOP <span className="text-primary font-bold">Multi-Vendor E-Commerce</span>
          </h1>
          <p className="mt-2 text-sm text-dark-light max-w-2xl mx-auto">
            Next.js App Router, TypeScript, and Tailwind CSS initialized. The exact Galio design palette, typography, atomic UI primitives, and multi-vendor mock state are now ready.
          </p>
        </div>

        {/* Brand Feature Highlights (matching Galio Top Shipping blocks) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface p-6 border border-surface-border flex items-center gap-4 hover:border-primary transition-colors">
            <div className="w-12 h-12 bg-surface-gray text-primary flex items-center justify-center rounded-none text-xl">
              <Clock size={24} />
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase text-dark">Working Time</h4>
              <p className="text-xs text-dark-light">Mon - Sun: 8.00 - 18.00</p>
            </div>
          </div>

          <div className="bg-surface p-6 border border-surface-border flex items-center gap-4 hover:border-primary transition-colors">
            <div className="w-12 h-12 bg-surface-gray text-primary flex items-center justify-center rounded-none text-xl">
              <Truck size={24} />
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase text-dark">Free Shipping</h4>
              <p className="text-xs text-dark-light">On orders over $199</p>
            </div>
          </div>

          <div className="bg-surface p-6 border border-surface-border flex items-center gap-4 hover:border-primary transition-colors">
            <div className="w-12 h-12 bg-surface-gray text-primary flex items-center justify-center rounded-none text-xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase text-dark">Money Back 100%</h4>
              <p className="text-xs text-dark-light">Within 30 days after delivery</p>
            </div>
          </div>
        </div>

        {/* Atomic UI Primitives Showcase */}
        <div className="bg-surface p-8 border border-surface-border shadow-sm space-y-6">
          <div className="section-title">
            <h3>Atomic UI Design System Primitives</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Buttons */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-light">Buttons</h4>
              <div className="flex flex-col gap-2">
                <Button variant="primary">Primary (Galio Red)</Button>
                <Button variant="accent">Accent (Gold)</Button>
                <Button variant="outline">Outline Button</Button>
                <Button variant="dark">Dark Button</Button>
              </div>
            </div>

            {/* Badges */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-light">Badges</h4>
              <div className="flex flex-wrap gap-2">
                <Badge variant="primary">Sale</Badge>
                <Badge variant="accent">Hot Deal</Badge>
                <Badge variant="success">In Stock</Badge>
                <Badge variant="dark">New</Badge>
                <Badge variant="outline">Verified Vendor</Badge>
              </div>
            </div>

            {/* Interactive Quantity & Rating */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-light">Quantity & Rating</h4>
              <div className="space-y-2">
                <QuantityInput value={qty} onChange={setQty} />
                <div className="pt-2">
                  <RatingStars rating={4.8} showNumber />
                </div>
              </div>
            </div>

            {/* Dual Range Slider & Modal */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-light">Price Range & Modal</h4>
              <div className="space-y-3">
                <DualRangeSlider
                  min={0}
                  max={1000}
                  value={priceRange}
                  onValueChange={setPriceRange}
                />
                <div className="text-xs font-semibold text-dark">
                  Range: ${priceRange[0]} - ${priceRange[1]}
                </div>
                <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
                  Open Quick View Modal
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Vendor Sample Product Cards */}
        <div className="bg-surface p-8 border border-surface-border shadow-sm space-y-6">
          <div className="section-title">
            <h3>Multi-Vendor Product Catalog Preview</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MOCK_PRODUCTS.slice(0, 4).map((product) => (
              <div
                key={product.id}
                className="border border-surface-border p-4 bg-surface hover:shadow-card transition-shadow group flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square overflow-hidden bg-surface-gray mb-3">
                    <Image
                      src={product.images[0]}
                      alt={product.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {product.hotDeal && (
                      <span className="absolute top-2 left-2 bg-accent text-dark text-[10px] font-bold uppercase px-2 py-0.5">
                        Hot
                      </span>
                    )}
                    {product.onSale && (
                      <span className="absolute top-2 right-2 bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5">
                        Sale
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-dark-light uppercase font-semibold mb-1">
                    {product.category}
                  </div>

                  <h4 className="text-sm font-semibold text-dark line-clamp-2 hover:text-primary transition-colors cursor-pointer mb-2">
                    {product.title}
                  </h4>

                  {/* Multi-Vendor Attribution */}
                  <div className="text-xs text-dark-light mb-2 flex items-center gap-1.5">
                    <span>Sold by:</span>
                    <span className="font-semibold text-dark hover:text-primary transition-colors cursor-pointer">
                      {product.vendor.name}
                    </span>
                    {product.vendor.verified && (
                      <ShieldCheck size={13} className="text-emerald-600" />
                    )}
                  </div>
                </div>

                <div>
                  <RatingStars rating={product.rating} className="mb-2" />
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-border">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-primary">
                        {formatPrice(product.price)}
                      </span>
                      {product.oldPrice && (
                        <span className="text-xs text-dark-light line-through">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                    </div>
                    <button
                      className="w-8 h-8 bg-surface-gray hover:bg-primary hover:text-white text-dark flex items-center justify-center transition-colors"
                      title="Add to Cart"
                    >
                      <ShoppingBag size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick View Modal Test */}
        <Modal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title="Quick View Preview"
          description="Accessible Radix UI Dialog styled with Galio Design System"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="relative aspect-square bg-surface-gray">
              <Image
                src={MOCK_PRODUCTS[0].images[0]}
                alt={MOCK_PRODUCTS[0].title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-4">
              <Badge variant="success">In Stock</Badge>
              <h3 className="text-xl font-bold text-dark">{MOCK_PRODUCTS[0].title}</h3>
              <RatingStars rating={MOCK_PRODUCTS[0].rating} showNumber />
              <div className="text-2xl font-bold text-primary">
                {formatPrice(MOCK_PRODUCTS[0].price)}
              </div>
              <p className="text-xs text-dark-light leading-relaxed">
                {MOCK_PRODUCTS[0].description}
              </p>
              <div className="flex items-center gap-3 pt-4">
                <QuantityInput value={qty} onChange={setQty} />
                <Button variant="primary">Add to Cart</Button>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </main>
  );
}
