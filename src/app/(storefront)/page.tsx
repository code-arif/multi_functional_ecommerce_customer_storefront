'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button, Badge, RatingStars, QuantityInput, DualRangeSlider, Modal } from '@/components/ui';
import { MOCK_PRODUCTS, MOCK_VENDORS } from '@/data/mock-data';
import { formatPrice } from '@/lib/utils';
import { CheckCircle2, ShoppingBag, ShieldCheck, Heart, Eye, ArrowRight, Sparkles } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';

export default function StorefrontHomePage() {
  const [qty, setQty] = React.useState(1);
  const [priceRange, setPriceRange] = React.useState<[number, number]>([50, 600]);
  const [selectedProduct, setSelectedProduct] = React.useState<typeof MOCK_PRODUCTS[0] | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  return (
    <div className="bg-surface-gray py-8 px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="container mx-auto space-y-10">
        {/* Phase 1 Completion Banner */}
        <div className="bg-surface p-8 border-t-4 border-primary shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-primary font-bold tracking-widest text-xs uppercase mb-1">
              <CheckCircle2 size={16} />
              Phase 1 Completed: Global Shell & Responsive Navigation
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight uppercase">
              Z-SHOP <span className="text-primary">Multi-Vendor Storefront</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-dark-light max-w-2xl">
              Experience the full Galio navigation system: Top Bar with currency/language dropdowns, Main Header with live Mini-Cart preview, Sticky Navigation with Category Mega-Menu, 100% Mobile Slide-out Drawer, and Multi-Column Footer.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <Link href="/shop" className="sqr-btn flex items-center gap-2">
              <span>Explore Catalog</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Featured Multi-Vendor Products Section */}
        <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
          <div className="section-title">
            <div className="flex items-center gap-3">
              <h3>Featured Marketplace Products</h3>
              <span className="text-[10px] bg-accent text-dark font-black px-2 py-0.5 uppercase tracking-wider hidden sm:inline-block">
                Multi-Vendor
              </span>
            </div>
            <Link
              href="/shop"
              className="text-xs font-bold uppercase text-primary hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {MOCK_PRODUCTS.map((product) => (
              <div
                key={product.id}
                className="border border-surface-border p-4 bg-surface hover:shadow-card transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square overflow-hidden bg-surface-gray mb-3">
                    <Image
                      src={product.images[0]}
                      alt={product.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {product.hotDeal && (
                        <span className="bg-accent text-dark text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                          Hot
                        </span>
                      )}
                      {product.onSale && (
                        <span className="bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                          Sale
                        </span>
                      )}
                      {product.isNew && (
                        <span className="bg-dark text-white text-[10px] font-bold uppercase px-2 py-0.5 shadow-sm">
                          New
                        </span>
                      )}
                    </div>

                    {/* Hover Action Link Icons (Quick View, Wishlist) */}
                    <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="w-8 h-8 bg-surface hover:bg-primary hover:text-white text-dark flex items-center justify-center shadow-md transition-colors"
                        title="Quick View"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        className="w-8 h-8 bg-surface hover:bg-primary hover:text-white text-dark flex items-center justify-center shadow-md transition-colors"
                        title="Add to Wishlist"
                      >
                        <Heart size={14} />
                      </button>
                    </div>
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
                      <span title="Verified Seller">
                        <ShieldCheck size={13} className="text-emerald-600" />
                      </span>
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
                      onClick={() => addItem(product, 1)}
                      className="w-8 h-8 bg-surface-gray hover:bg-primary hover:text-white text-dark flex items-center justify-center transition-colors focus:outline-none"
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

        {/* Multi-Vendor Showcase Row */}
        <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
          <div className="section-title">
            <h3>Featured Marketplace Verified Sellers</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MOCK_VENDORS.map((vendor) => (
              <div
                key={vendor.id}
                className="border border-surface-border p-5 text-center bg-surface hover:border-primary transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-16 h-16 mx-auto mb-3 relative rounded-full overflow-hidden border border-surface-border bg-surface-gray">
                    <Image
                      src={vendor.logo}
                      alt={vendor.name}
                      fill
                      sizes="64px"
                      className="object-contain p-2"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <h5 className="font-bold text-sm text-dark">{vendor.name}</h5>
                    {vendor.verified && (
                      <ShieldCheck size={14} className="text-emerald-600" />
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
                    Visit Store
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick View Modal */}
        {selectedProduct && (
          <Modal
            open={!!selectedProduct}
            onOpenChange={(open) => !open && setSelectedProduct(null)}
            title="Quick View"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="relative aspect-square bg-surface-gray border border-surface-border">
                <Image
                  src={selectedProduct.images[0]}
                  alt={selectedProduct.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant={selectedProduct.inStock ? 'success' : 'dark'}>
                    {selectedProduct.inStock ? 'In Stock' : 'Out of Stock'}
                  </Badge>
                  <span className="text-xs text-dark-light">SKU: {selectedProduct.sku}</span>
                </div>

                <h3 className="text-xl font-bold text-dark">{selectedProduct.title}</h3>

                <div className="flex items-center gap-2">
                  <RatingStars rating={selectedProduct.rating} showNumber />
                  <span className="text-xs text-dark-light">
                    ({selectedProduct.reviewCount} customer reviews)
                  </span>
                </div>

                <div className="text-2xl font-bold text-primary">
                  {formatPrice(selectedProduct.price)}
                  {selectedProduct.oldPrice && (
                    <span className="text-sm text-dark-light line-through ml-2 font-normal">
                      {formatPrice(selectedProduct.oldPrice)}
                    </span>
                  )}
                </div>

                <div className="p-3 bg-surface-gray border border-surface-border text-xs text-dark-muted">
                  <span className="font-semibold text-dark">Sold by: </span>
                  <span className="font-bold text-primary">{selectedProduct.vendor.name}</span>
                  <span className="text-dark-light block text-[11px] mt-0.5">
                    Verified Seller • {selectedProduct.vendor.rating} ★ ({selectedProduct.vendor.reviewCount} reviews)
                  </span>
                </div>

                <p className="text-xs text-dark-light leading-relaxed">
                  {selectedProduct.description}
                </p>

                <div className="flex items-center gap-3 pt-3">
                  <QuantityInput value={qty} onChange={setQty} />
                  <Button
                    variant="primary"
                    onClick={() => {
                      addItem(selectedProduct, qty);
                      setSelectedProduct(null);
                    }}
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
