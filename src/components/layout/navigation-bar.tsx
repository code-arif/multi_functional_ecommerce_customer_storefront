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
  Flame,
} from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { useCategoryStore } from '@/store/category-store';
import { cn } from '@/lib/utils';

export const NavigationBar: React.FC = () => {
  const pathname = usePathname();
  const [isSticky, setIsSticky] = React.useState(false);
  const [activeMegaCategory, setActiveMegaCategory] = React.useState<string | null>(null);
  const { isCategoryMenuOpen, toggleCategoryMenu, setCategoryMenuOpen } = useUIStore();
  const { categories, isLoading: isCategoriesLoading, fetchCategories } = useCategoryStore();
  const categoryWrapRef = React.useRef<HTMLDivElement>(null);

  const isHomePage = pathname === '/';

  // Fetch active categories from backend API
  React.useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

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

  const getCategoryIcon = (slug: string, icon?: string | null) => {
    const key = (icon || slug || '').toLowerCase();
    if (key.includes('laptop') || key.includes('computer') || key.includes('desktop')) {
      return <Laptop size={15} />;
    }
    if (key.includes('phone') || key.includes('mobile') || key.includes('tablet')) {
      return <Smartphone size={15} />;
    }
    if (key.includes('camera') || key.includes('photo')) {
      return <Camera size={15} />;
    }
    if (key.includes('headphone') || key.includes('audio') || key.includes('speaker')) {
      return <Headphones size={15} />;
    }
    if (key.includes('watch') || key.includes('wearable')) {
      return <Watch size={15} />;
    }
    return <Cpu size={15} />;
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
                  {isCategoriesLoading && categories.length === 0 ? (
                    Array.from({ length: 6 }).map((_, idx) => (
                      <li key={idx} className="px-4 py-3 flex items-center gap-3 animate-pulse">
                        <span className="w-4 h-4 rounded bg-surface-gray shrink-0" />
                        <span className="h-3 bg-surface-gray rounded w-36" />
                      </li>
                    ))
                  ) : categories.length === 0 ? (
                    <li className="px-4 py-4 text-center text-dark-light">
                      No categories found
                    </li>
                  ) : (
                    categories.map((category) => {
                      const catKey = String(category.uuid || category.id);
                      const subCategories = category.children ?? [];
                      const hasChildren = subCategories.length > 0;
                      return (
                        <li
                          key={catKey}
                          onMouseEnter={() => hasChildren && setActiveMegaCategory(catKey)}
                          className="group relative"
                        >
                          <Link
                            href={`/categories/${category.slug}`}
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
                                {getCategoryIcon(category.slug, category.icon)}
                              </span>
                              <span className="capitalize">{category.name}</span>
                            </div>
                            {hasChildren && (
                              <ChevronRight size={13} className="text-dark-light group-hover:text-primary" />
                            )}
                          </Link>

                          {/* Multi-Column Mega Menu Flyout */}
                          {hasChildren && activeMegaCategory === catKey && (
                            <div className="absolute top-0 left-full w-[540px] bg-surface border border-surface-border shadow-modal p-6 z-50 grid grid-cols-2 gap-6 animate-fadeIn">
                              <div>
                                <h5 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2 mb-3">
                                  {category.name}
                                </h5>
                                <ul className="space-y-2 text-xs">
                                  {subCategories.map((sub) => (
                                    <li key={String(sub.uuid || sub.id)}>
                                      <Link
                                        href={`/categories/${category.slug}?sub=${sub.slug}`}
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
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] uppercase font-bold text-primary">Special Offer</span>
                                    <span className="text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
                                      Pending
                                    </span>
                                  </div>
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
                    })
                  )}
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
              href="/flash-sale"
              className={cn(
                'text-xs font-black uppercase tracking-wider py-4 hover:text-primary transition-colors flex items-center gap-1.5',
                pathname === '/flash-sale' ? 'text-primary' : 'text-primary'
              )}
            >
              <Flame size={14} className="text-primary fill-primary animate-pulse" />
              <span>Flash Sale</span>
              <span className="bg-primary text-white text-[9px] font-black px-1.5 py-0.2 rounded-2xs uppercase tracking-tight">
                Hot
              </span>
            </Link>

            <Link
              href="/vendors"
              className={cn(
                'text-xs font-bold uppercase tracking-wider py-4 hover:text-primary transition-colors',
                pathname?.startsWith('/vendors') ? 'text-primary' : 'text-dark'
              )}
            >
              Vendors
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
