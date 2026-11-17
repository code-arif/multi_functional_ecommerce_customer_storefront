'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  ChevronDown,
  ChevronRight,
  Laptop,
  Smartphone,
  Camera,
  Headphones,
  Watch,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { MOCK_CATEGORIES } from '@/data/mock-data';
import { useUIStore } from '@/store/ui-store';
import { cn } from '@/lib/utils';

export const NavigationBar: React.FC = () => {
  const pathname = usePathname();
  const [isSticky, setIsSticky] = React.useState(false);
  const [activeMegaCategory, setActiveMegaCategory] = React.useState<string | null>(null);
  const { isCategoryMenuOpen, toggleCategoryMenu, setCategoryMenuOpen } = useUIStore();
  const categoryWrapRef = React.useRef<HTMLDivElement>(null);

  const isHomePage = pathname === '/';

  // Set initial category menu state based on route
  React.useEffect(() => {
    if (isHomePage) {
      setCategoryMenuOpen(true);
    } else {
      setCategoryMenuOpen(false);
    }
  }, [isHomePage, setCategoryMenuOpen]);

  // Handle sticky navbar on scroll
  React.useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 280) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // When header becomes sticky, close the category dropdown
  React.useEffect(() => {
    if (isSticky) {
      setCategoryMenuOpen(false);
      setActiveMegaCategory(null);
    }
  }, [isSticky, setCategoryMenuOpen]);

  // Click outside listener: closes dropdown when open on non-home pages or when sticky
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        categoryWrapRef.current &&
        !categoryWrapRef.current.contains(e.target as Node)
      ) {
        if (!isHomePage || isSticky) {
          setCategoryMenuOpen(false);
          setActiveMegaCategory(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isHomePage, isSticky, setCategoryMenuOpen]);

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'computer-laptops':
        return <Laptop size={15} />;
      case 'smartphones-tablets':
        return <Smartphone size={15} />;
      case 'cameras-photography':
        return <Camera size={15} />;
      case 'headphones-audio':
        return <Headphones size={15} />;
      case 'smartwatches':
        return <Watch size={15} />;
      default:
        return <Cpu size={15} />;
    }
  };

  return (
    <nav
      className={cn(
        'w-full bg-surface border-b border-surface-border transition-all duration-300 hidden lg:block',
        isSticky && 'fixed top-0 left-0 right-0 z-40 shadow-dropdown bg-surface/95 backdrop-blur-sm'
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Left Category Toggle & Mega Menu */}
          <div ref={categoryWrapRef} className="relative w-64 shrink-0">
            <button
              onClick={toggleCategoryMenu}
              className="w-full h-12 bg-primary text-white flex items-center justify-between px-4 font-bold uppercase text-xs tracking-wider hover:bg-dark transition-colors focus:outline-none cursor-pointer"
              aria-expanded={isCategoryMenuOpen}
              aria-label="Toggle All Categories Menu"
            >
              <div className="flex items-center gap-2.5">
                <Menu size={18} />
                <span>All Categories</span>
              </div>
              <ChevronDown
                size={16}
                className={cn('transition-transform duration-200', isCategoryMenuOpen && 'rotate-180')}
              />
            </button>

            {/* Category Dropdown List */}
            {isCategoryMenuOpen && (
              <div
                onMouseLeave={() => setActiveMegaCategory(null)}
                className="absolute top-full left-0 w-64 bg-surface border border-surface-border border-t-0 shadow-dropdown z-50 animate-fadeIn"
              >
                <ul className="divide-y divide-surface-border/50 text-xs text-dark font-medium">
                  {MOCK_CATEGORIES.map((category) => {
                    const hasChildren = category.subCategories && category.subCategories.length > 0;
                    return (
                      <li
                        key={category.id}
                        onMouseEnter={() => hasChildren && setActiveMegaCategory(category.id)}
                        className="group relative"
                      >
                        <Link
                          href={`/shop?category=${category.slug}`}
                          onClick={() => {
                            if (!isHomePage || isSticky) {
                              setCategoryMenuOpen(false);
                              setActiveMegaCategory(null);
                            }
                          }}
                          className="flex items-center justify-between px-4 py-3 hover:bg-surface-gray hover:text-primary transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-dark-light group-hover:text-primary">
                              {getCategoryIcon(category.slug)}
                            </span>
                            <span className="capitalize">{category.name}</span>
                          </div>
                          {hasChildren && (
                            <ChevronRight size={13} className="text-dark-light group-hover:text-primary" />
                          )}
                        </Link>

                        {/* Multi-Column Mega Menu Flyout */}
                        {hasChildren && activeMegaCategory === category.id && (
                          <div className="absolute top-0 left-full w-[540px] bg-surface border border-surface-border shadow-modal p-6 z-50 grid grid-cols-2 gap-6 animate-fadeIn">
                            <div>
                              <h5 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2 mb-3">
                                {category.name}
                              </h5>
                              <ul className="space-y-2 text-xs">
                                {category.subCategories?.map((sub) => (
                                  <li key={sub.id}>
                                    <Link
                                      href={`/shop?category=${category.slug}&sub=${sub.slug}`}
                                      onClick={() => {
                                        setCategoryMenuOpen(false);
                                        setActiveMegaCategory(null);
                                      }}
                                      className="text-dark-muted hover:text-primary transition-colors block"
                                    >
                                      {sub.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Promotional Mega Menu Banner */}
                            <div className="bg-surface-gray p-4 flex flex-col justify-between border border-surface-border">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-primary">Special Offer</span>
                                <h6 className="font-bold text-sm text-dark mt-1">Next-Gen Electronics</h6>
                                <p className="text-xs text-dark-light mt-1">Get 15% discount on all top-rated vendor items.</p>
                              </div>
                              <Link
                                href="/shop"
                                onClick={() => {
                                  setCategoryMenuOpen(false);
                                  setActiveMegaCategory(null);
                                }}
                                className="inline-block mt-4 text-xs font-bold uppercase text-primary hover:underline"
                              >
                                Browse Deals →
                              </Link>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Center Main Nav Links */}
          <div className="flex items-center gap-8 pl-8">
            <Link
              href="/"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname === '/' ? 'text-primary' : 'text-dark'
              )}
            >
              Home
            </Link>

            <Link
              href="/shop"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname.startsWith('/shop') ? 'text-primary' : 'text-dark'
              )}
            >
              Shop Catalog
            </Link>

            <Link
              href="/vendors"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors flex items-center gap-1.5',
                pathname.startsWith('/vendors') ? 'text-primary' : 'text-dark'
              )}
            >
              <span>Vendors</span>
              <span className="text-[9px] bg-accent text-dark font-black px-1.5 py-0.5 uppercase">
                Multi
              </span>
            </Link>

            <Link
              href="/cart"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname === '/cart' ? 'text-primary' : 'text-dark'
              )}
            >
              Cart
            </Link>

            <Link
              href="/checkout"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname === '/checkout' ? 'text-primary' : 'text-dark'
              )}
            >
              Checkout
            </Link>

            <Link
              href="/blog"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname?.startsWith('/blog') ? 'text-primary' : 'text-dark'
              )}
            >
              Blog
            </Link>

            <Link
              href="/about-us"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname === '/about-us' ? 'text-primary' : 'text-dark'
              )}
            >
              About Us
            </Link>

            <Link
              href="/contact-us"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname === '/contact-us' ? 'text-primary' : 'text-dark'
              )}
            >
              Contact
            </Link>
          </div>

          {/* Right Promotion Tag */}
          <div className="hidden xl:flex items-center gap-2 text-xs font-semibold text-primary">
            <Sparkles size={14} className="text-accent fill-accent" />
            <span>Black Friday Deals: Up to 50% Off!</span>
          </div>
        </div>
      </div>
    </nav>
  );
};
