'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  X,
  Menu,
  Clock,
  Truck,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { useUIStore } from '@/store/ui-store';
import { MOCK_CATEGORIES } from '@/data/mock-data';
import { formatPrice } from '@/lib/utils';
import { Logo } from '@/components/ui';

export const MainHeader: React.FC = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('all');
  const [mounted, setMounted] = React.useState(false);

  const { items, getTotalItems, getSubtotal, removeItem } = useCartStore();
  const { isMiniCartOpen, setMiniCartOpen, toggleMiniCart, openMobileMenu } = useUIStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = mounted ? getTotalItems() : 0;
  const subtotal = mounted ? getSubtotal() : 0;
  const displayItems = mounted ? items : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    let url = `/shop?q=${encodeURIComponent(searchQuery.trim())}`;
    if (selectedCategory && selectedCategory !== 'all') {
      url += `&category=${encodeURIComponent(selectedCategory)}`;
    }
    router.push(url);
  };

  return (
    <div className="bg-surface py-5 border-b border-surface-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between gap-4 lg:gap-8">
          {/* Mobile hamburger & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={openMobileMenu}
              className="lg:hidden p-2 text-dark hover:text-primary focus:outline-none"
              aria-label="Open navigation menu"
            >
              <Menu size={24} />
            </button>

            <Link href="/" className="shrink-0 flex items-center" aria-label="Z-SHOP Home">
              <Logo />
            </Link>
          </div>

          {/* Center Searchbox (Desktop & Tablet) */}
          <div className="hidden lg:flex flex-1 max-w-xl mx-4">
            <form onSubmit={handleSearch} className="w-full flex items-center border-2 border-primary rounded-none bg-surface">
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-10 pl-3 pr-8 text-xs font-semibold text-dark bg-surface-gray border-r border-surface-border focus:outline-none cursor-pointer appearance-none uppercase"
                >
                  <option value="all">All Categories</option>
                  {MOCK_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-dark-muted">
                  <span className="text-[10px]">▼</span>
                </div>
              </div>

              <input
                type="text"
                placeholder="Search entire store here..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 h-10 px-4 text-xs text-dark focus:outline-none"
              />

              <button
                type="submit"
                className="h-10 px-5 bg-primary text-white hover:bg-dark transition-colors flex items-center justify-center focus:outline-none"
                aria-label="Search"
              >
                <Search size={16} />
              </button>
            </form>
          </div>

          {/* Right Support Blocks (Desktop Only) */}
          <div className="hidden xl:flex items-center gap-6 text-xs border-r border-surface-border pr-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-surface-gray flex items-center justify-center text-primary shrink-0">
                <Clock size={16} />
              </div>
              <div>
                <h5 className="font-bold uppercase text-[11px] text-dark leading-none">Working Time</h5>
                <span className="text-dark-light text-[11px]">8.00 - 18.00</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-surface-gray flex items-center justify-center text-primary shrink-0">
                <Truck size={16} />
              </div>
              <div>
                <h5 className="font-bold uppercase text-[11px] text-dark leading-none">Free Shipping</h5>
                <span className="text-dark-light text-[11px]">Over $199</span>
              </div>
            </div>
          </div>

          {/* Mini-Cart Widget */}
          <div className="relative">
            <button
              onClick={toggleMiniCart}
              onMouseEnter={() => setMiniCartOpen(true)}
              className="flex items-center gap-3 p-2 bg-surface hover:text-primary transition-colors focus:outline-none group"
            >
              <div className="relative">
                <div className="w-10 h-10 border border-surface-border flex items-center justify-center text-dark group-hover:border-primary group-hover:text-primary transition-colors">
                  <ShoppingCart size={18} />
                </div>
                <span
                  suppressHydrationWarning
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-sm"
                >
                  {totalItems}
                </span>
              </div>
              <div className="hidden sm:block text-left text-xs">
                <span className="text-dark-light block leading-none uppercase text-[10px]">My Cart</span>
                <span
                  suppressHydrationWarning
                  className="font-bold text-dark group-hover:text-primary transition-colors"
                >
                  {formatPrice(subtotal)}
                </span>
              </div>
            </button>

            {/* Mini Cart Sliding Dropdown */}
            {isMiniCartOpen && (
              <div
                onMouseLeave={() => setMiniCartOpen(false)}
                className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-surface shadow-modal border border-surface-border z-50 p-4 animate-fadeIn"
              >
                <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                  <h4
                    suppressHydrationWarning
                    className="text-xs font-bold uppercase text-dark tracking-wide"
                  >
                    Shopping Cart ({totalItems})
                  </h4>
                  <button
                    onClick={() => setMiniCartOpen(false)}
                    className="text-dark-light hover:text-primary"
                  >
                    <X size={16} />
                  </button>
                </div>

                {displayItems.length === 0 ? (
                  <div className="py-8 text-center text-xs text-dark-light">
                    Your cart is currently empty.
                  </div>
                ) : (
                  <>
                    <ul className="max-h-60 overflow-y-auto divide-y divide-surface-border pr-1 py-2">
                      {displayItems.map((item) => (
                        <li key={item.id} className="py-3 flex items-center gap-3">
                          <Link
                            href={`/products/${item.product.slug}`}
                            className="relative w-14 h-14 bg-surface-gray shrink-0 border border-surface-border"
                          >
                            <Image
                              src={item.product.images[0]}
                              alt={item.product.title}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </Link>

                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/products/${item.product.slug}`}
                              className="text-xs font-semibold text-dark hover:text-primary transition-colors truncate block"
                            >
                              {item.product.title}
                            </Link>
                            <div className="text-[11px] text-dark-light">
                              {item.quantity} ×{' '}
                              <span className="font-bold text-primary">
                                {formatPrice(item.unitPrice)}
                              </span>
                            </div>
                            <div className="text-[10px] text-dark-light truncate">
                              Vendor: {item.product.vendor.name}
                            </div>
                          </div>

                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-dark-light hover:text-primary p-1 transition-colors"
                            title="Remove item"
                          >
                            <X size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>

                    {/* Subtotal & Action buttons */}
                    <div className="pt-3 border-t border-surface-border space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold uppercase">
                        <span className="text-dark">Subtotal:</span>
                        <span
                          suppressHydrationWarning
                          className="text-primary text-sm font-bold"
                        >
                          {formatPrice(subtotal)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/cart"
                          onClick={() => setMiniCartOpen(false)}
                          className="px-3 py-2 text-center text-xs font-semibold uppercase bg-surface-gray hover:bg-dark hover:text-white transition-colors"
                        >
                          View Cart
                        </Link>
                        <Link
                          href="/checkout"
                          onClick={() => setMiniCartOpen(false)}
                          className="px-3 py-2 text-center text-xs font-semibold uppercase bg-primary text-white hover:bg-dark transition-colors"
                        >
                          Checkout
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search Bar (Below Logo on Small Devices) */}
        <div className="mt-4 lg:hidden">
          <form onSubmit={handleSearch} className="flex border border-surface-border">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 h-9 px-3 text-xs text-dark focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 px-4 bg-primary text-white hover:bg-dark transition-colors flex items-center justify-center"
              aria-label="Search"
            >
              <Search size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
