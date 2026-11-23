'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  TopBar,
  MainHeader,
  NavigationBar,
  MobileMenuDrawer,
  Footer,
  ThemeSettingsSwitcher,
  StorefrontWrapper,
} from '@/components/layout';
import { MOCK_PRODUCTS } from '@/data/mock-data';
import { useCartStore } from '@/store/cart-store';
import { useUIStore } from '@/store/ui-store';
import { formatPrice } from '@/lib/utils';
import { notifyAlert } from '@/lib/sweetalert';
import {
  Home,
  Search,
  ArrowLeft,
  Compass,
  ShoppingBag,
  Zap,
  Sparkles,
  Star,
  ChevronRight,
  Headphones,
  Camera,
  Laptop,
  Watch,
  Flame,
  LifeBuoy,
} from 'lucide-react';

export default function NotFoundPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');
  const addItem = useCartStore((state) => state.addItem);
  const openMiniCart = useUIStore((state) => state.setMiniCartOpen);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleQuickAdd = (product: typeof MOCK_PRODUCTS[0]) => {
    addItem(product, 1);
    notifyAlert({
      title: 'Added to Cart!',
      text: `${product.title} has been added to your shopping cart.`,
      icon: 'success',
      timer: 2000,
    });
    openMiniCart(true);
  };

  // 4 recommended deals to rescue the user
  const recommendedDeals = MOCK_PRODUCTS.slice(0, 4);

  return (
    <StorefrontWrapper>
      <TopBar />
      <MainHeader />
      <NavigationBar />
      <MobileMenuDrawer />
      <ThemeSettingsSwitcher />

      <main className="flex-1 bg-surface-gray pb-16">
        {/* Breadcrumb Bar */}
        <div className="bg-surface-gray border-b border-surface-border py-4">
          <div className="container mx-auto px-4">
            <nav className="flex items-center gap-2 text-xs text-dark-light">
              <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
                <Home size={13} />
                <span>Home</span>
              </Link>
              <ChevronRight size={12} />
              <span className="text-primary font-bold">404 Page Not Found</span>
            </nav>
          </div>
        </div>

        <div className="container mx-auto px-4 pt-10 max-w-4xl space-y-12">
          {/* Main 404 Interactive Card */}
          <div className="bg-surface border border-surface-border p-8 sm:p-14 shadow-xs text-center relative overflow-hidden">
            {/* Background decorative glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-xl mx-auto space-y-6">
              {/* Radar pulse & 404 graphic */}
              <div className="relative inline-flex items-center justify-center">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-red-50 border-2 border-primary/20 flex items-center justify-center relative">
                  <div className="absolute inset-0 rounded-full border border-primary/40 animate-ping" style={{ animationDuration: '3s' }} />
                  <Compass size={56} className="text-primary animate-pulse" />
                </div>
                <span className="absolute -bottom-2 bg-dark text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-2xs shadow-sm tracking-wider">
                  Signal Lost • 404
                </span>
              </div>

              {/* Headings */}
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-dark">
                  404 <span className="text-primary">Error</span>
                </h1>
                <h2 className="text-base sm:text-lg font-bold text-dark">
                  Oops! The page or product you were looking for cannot be found.
                </h2>
                <p className="text-xs text-dark-light leading-relaxed">
                  The link might be broken, outdated, or the multi-vendor listing has been relocated. Don&apos;t worry—search our entire marketplace catalog below or jump straight to popular categories.
                </p>
              </div>

              {/* Interactive In-Page Search Bar */}
              <form onSubmit={handleSearch} className="pt-2 max-w-md mx-auto">
                <div className="flex items-center border-2 border-primary bg-surface shadow-xs rounded-2xs overflow-hidden">
                  <div className="pl-3.5 text-dark-light">
                    <Search size={16} />
                  </div>
                  <input
                    type="text"
                    placeholder="Search 5,000+ products, electronics, brands..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 px-3 text-xs text-dark bg-transparent focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 bg-primary text-white text-xs font-bold uppercase hover:bg-dark transition-colors shrink-0 cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Quick Jump Category Chips */}
              <div className="pt-2">
                <span className="text-[10px] uppercase font-bold text-dark-light block mb-2 tracking-wider">
                  Popular Categories:
                </span>
                <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
                  <Link
                    href="/shop?category=headphones-audio"
                    className="px-3 py-1 bg-surface-gray border border-surface-border hover:border-primary hover:text-primary transition-all rounded-2xs flex items-center gap-1.5"
                  >
                    <Headphones size={13} />
                    <span>Audio Gear</span>
                  </Link>
                  <Link
                    href="/shop?category=cameras-photography"
                    className="px-3 py-1 bg-surface-gray border border-surface-border hover:border-primary hover:text-primary transition-all rounded-2xs flex items-center gap-1.5"
                  >
                    <Camera size={13} />
                    <span>Cameras & Drones</span>
                  </Link>
                  <Link
                    href="/shop?category=computer-laptops"
                    className="px-3 py-1 bg-surface-gray border border-surface-border hover:border-primary hover:text-primary transition-all rounded-2xs flex items-center gap-1.5"
                  >
                    <Laptop size={13} />
                    <span>Laptops</span>
                  </Link>
                  <Link
                    href="/shop?category=smartwatches"
                    className="px-3 py-1 bg-surface-gray border border-surface-border hover:border-primary hover:text-primary transition-all rounded-2xs flex items-center gap-1.5"
                  >
                    <Watch size={13} />
                    <span>Wearables</span>
                  </Link>
                  <Link
                    href="/flash-sale"
                    className="px-3 py-1 bg-red-50 text-primary border border-red-200 hover:bg-primary hover:text-white transition-all rounded-2xs font-bold flex items-center gap-1.5"
                  >
                    <Flame size={13} className="fill-primary" />
                    <span>Flash Deals</span>
                  </Link>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="sqr-btn !bg-surface-gray !text-dark hover:!bg-surface-border !border-surface-border !py-2.5 !px-5 text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Go Back</span>
                </button>

                <Link
                  href="/"
                  className="sqr-btn !py-2.5 !px-6 text-xs flex items-center gap-1.5"
                >
                  <Home size={14} />
                  <span>Homepage</span>
                </Link>

                <Link
                  href="/contact-us"
                  className="sqr-btn !bg-surface !text-dark hover:!text-primary !border-surface-border !py-2.5 !px-5 text-xs flex items-center gap-1.5"
                >
                  <LifeBuoy size={14} />
                  <span>Need Help?</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Rescue Deals Strip (Don't let customer leave empty-handed) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-dark flex items-center gap-2">
                  <Sparkles size={16} className="text-primary" />
                  <span>Popular Trending Deals Right Now</span>
                </h3>
                <p className="text-xs text-dark-light">
                  While you are here, check out these verified top-rated picks with express delivery.
                </p>
              </div>

              <Link
                href="/shop"
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1 shrink-0"
              >
                <span>View Full Shop</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recommendedDeals.map((product) => {
                const oldPrice = product.oldPrice || Math.round(product.price * 1.3 * 100) / 100;

                return (
                  <div
                    key={product.id}
                    className="bg-surface border border-surface-border hover:border-primary transition-all p-3 flex flex-col justify-between group shadow-2xs"
                  >
                    <div className="space-y-2">
                      <Link
                        href={`/products/${product.slug}`}
                        className="block relative w-full pt-[90%] bg-surface-gray overflow-hidden rounded-2xs"
                      >
                        <Image
                          src={product.images[0] || '/images/product/1.jpg'}
                          alt={product.title}
                          fill
                          sizes="200px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>

                      <div className="space-y-1">
                        <span className="text-[10px] text-dark-light uppercase font-bold tracking-wider">
                          {product.vendor.name}
                        </span>
                        <h4 className="font-bold text-xs text-dark group-hover:text-primary transition-colors line-clamp-2">
                          <Link href={`/products/${product.slug}`}>{product.title}</Link>
                        </h4>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-surface-border/60 mt-3 flex items-center justify-between">
                      <div>
                        <span className="font-black text-sm text-primary">
                          {formatPrice(product.price)}
                        </span>
                        <span className="text-[10px] text-dark-light line-through ml-1.5 font-medium">
                          {formatPrice(oldPrice)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        title="Add to Cart"
                        className="w-8 h-8 rounded-2xs bg-primary text-white hover:bg-dark flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                      >
                        <ShoppingBag size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </StorefrontWrapper>
  );
}
