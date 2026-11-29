'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  X,
  ChevronDown,
  Phone,
  Mail,
  User,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Flame,
  LogIn,
  LogOut,
  UserPlus,
} from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';
import { MOCK_CATEGORIES } from '@/data/mock-data';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/ui';

export const MobileMenuDrawer: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { isMobileMenuOpen, closeMobileMenu, selectedCurrency, setCurrency, selectedLanguage, setLanguage } = useUIStore();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const isLoggedIn = hasHydrated && isAuthenticated && Boolean(user);

  const handleMobileLogout = async () => {
    await logout();
    closeMobileMenu();
    router.push('/login');
  };
  const [activeTab, setActiveTab] = React.useState<'menu' | 'categories'>('menu');
  const [expandedCategories, setExpandedCategories] = React.useState<Record<string, boolean>>({});

  // Close drawer on route change
  React.useEffect(() => {
    closeMobileMenu();
  }, [pathname, closeMobileMenu]);

  // Lock body scroll when drawer is open
  React.useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (!isMobileMenuOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        onClick={closeMobileMenu}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Content */}
      <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-surface shadow-2xl flex flex-col z-50 animate-fadeIn">
        {/* Drawer Header */}
        <div className="p-4 bg-dark text-white flex items-center justify-between">
          <Link href="/" onClick={closeMobileMenu} aria-label="Z-SHOP Home">
            <Logo variant="light" />
          </Link>
          <button
            onClick={closeMobileMenu}
            className="p-1 text-white hover:text-primary transition-colors focus:outline-none"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher (Menu vs Categories) */}
        <div className="flex border-b border-surface-border text-xs font-bold uppercase">
          <button
            onClick={() => setActiveTab('menu')}
            className={cn(
              'flex-1 py-3 text-center transition-colors border-b-2',
              activeTab === 'menu'
                ? 'border-primary text-primary bg-surface'
                : 'border-transparent text-dark-muted bg-surface-gray'
            )}
          >
            Main Menu
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={cn(
              'flex-1 py-3 text-center transition-colors border-b-2',
              activeTab === 'categories'
                ? 'border-primary text-primary bg-surface'
                : 'border-transparent text-dark-muted bg-surface-gray'
            )}
          >
            Categories
          </button>
        </div>

        {/* Auth vs Unauth User Section */}
        <div className="px-4 py-3 bg-surface-gray border-b border-surface-border">
          {isLoggedIn ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center uppercase shrink-0">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-dark truncate">{user?.name}</p>
                  <p className="text-[10px] text-dark-light truncate">{user?.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-bold uppercase">
                <Link
                  href="/my-account"
                  className="py-1.5 px-2 bg-surface border border-surface-border text-dark text-center hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-1"
                >
                  <User size={12} />
                  <span>My Account</span>
                </Link>
                <button
                  type="button"
                  onClick={handleMobileLogout}
                  className="py-1.5 px-2 bg-rose-50 border border-rose-200 text-rose-600 text-center hover:bg-rose-100 transition-colors flex items-center justify-center gap-1"
                >
                  <LogOut size={12} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-[11px] font-bold uppercase">
              <Link
                href="/login"
                className="py-2 px-3 bg-primary text-white text-center hover:bg-dark transition-colors flex items-center justify-center gap-1.5"
              >
                <LogIn size={13} />
                <span>Sign In</span>
              </Link>
              <Link
                href="/register"
                className="py-2 px-3 bg-surface border border-surface-border text-dark text-center hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-1.5"
              >
                <UserPlus size={13} />
                <span>Register</span>
              </Link>
            </div>
          )}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'menu' ? (
            <ul className="space-y-1 text-xs font-semibold uppercase text-dark divide-y divide-surface-border/50">
              <li className="pt-2">
                <Link
                  href="/"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname === '/' && 'text-primary'
                  )}
                >
                  Home
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/shop"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname.startsWith('/shop') && 'text-primary'
                  )}
                >
                  Shop Catalog
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/flash-sale"
                  className={cn(
                    'flex items-center justify-between py-2 text-primary font-black hover:text-primary transition-colors',
                    pathname === '/flash-sale' && 'text-primary'
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <Flame size={14} className="text-primary fill-primary animate-pulse" />
                    <span>Flash Sale & Mega Deals</span>
                  </div>
                  <span className="text-[9px] bg-primary text-white px-1.5 py-0.5 font-bold uppercase rounded-2xs">
                    Hot
                  </span>
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/vendors"
                  className={cn(
                    'flex items-center justify-between py-2 hover:text-primary transition-colors',
                    pathname.startsWith('/vendors') && 'text-primary'
                  )}
                >
                  <span>Vendors Directory</span>
                  <span className="text-[9px] bg-accent text-dark px-1.5 py-0.5 font-bold">
                    Multi
                  </span>
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/cart"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname === '/cart' && 'text-primary'
                  )}
                >
                  My Cart
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/my-account?tab=wishlist"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname === '/my-account' && 'text-primary'
                  )}
                >
                  Wishlist
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/checkout"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname === '/checkout' && 'text-primary'
                  )}
                >
                  Checkout
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/blog"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname?.startsWith('/blog') && 'text-primary'
                  )}
                >
                  Blog
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/about-us"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname === '/about-us' && 'text-primary'
                  )}
                >
                  About Us
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/contact-us"
                  className={cn(
                    'block py-2 hover:text-primary transition-colors',
                    pathname === '/contact-us' && 'text-primary'
                  )}
                >
                  Contact Us
                </Link>
              </li>
              {!isLoggedIn && (
                <li className="pt-3">
                  <Link
                    href="/vendor-register"
                    className="flex items-center gap-2 p-2.5 bg-primary-light text-primary font-bold rounded border border-primary/20"
                  >
                    <ShieldCheck size={16} />
                    <span>Become a Seller</span>
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <ul className="space-y-1 text-xs divide-y divide-surface-border/50">
              {MOCK_CATEGORIES.map((cat) => {
                const isExpanded = !!expandedCategories[cat.id];
                const hasChildren = cat.subCategories && cat.subCategories.length > 0;

                return (
                  <li key={cat.id} className="pt-2">
                    <div className="flex items-center justify-between py-1">
                      <Link
                        href={`/shop?category=${cat.slug}`}
                        className="text-dark font-semibold hover:text-primary transition-colors uppercase text-[11px]"
                      >
                        {cat.name}
                      </Link>
                      {hasChildren && (
                        <button
                          onClick={() => toggleCategory(cat.id)}
                          className="p-1.5 text-dark-light hover:text-primary focus:outline-none"
                        >
                          <ChevronDown
                            size={14}
                            className={cn('transition-transform', isExpanded && 'rotate-180')}
                          />
                        </button>
                      )}
                    </div>

                    {/* Subcategories Accordion */}
                    {hasChildren && isExpanded && (
                      <ul className="pl-3 py-1 space-y-1.5 border-l-2 border-primary/30 mt-1">
                        {cat.subCategories?.map((sub) => (
                          <li key={sub.id}>
                            <Link
                              href={`/shop?category=${cat.slug}&sub=${sub.slug}`}
                              className="text-dark-light hover:text-primary text-[11px] block py-0.5"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 bg-surface-gray border-t border-surface-border space-y-3 text-xs">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="font-semibold">Currency:</span>
            <div className="flex gap-2">
              {['USD', 'EUR', 'GBP'].map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    'px-2 py-0.5 border text-[10px] font-bold',
                    selectedCurrency === c
                      ? 'border-primary text-primary bg-surface'
                      : 'border-surface-border text-dark-light'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-dark-muted">
            <span className="font-semibold">Language:</span>
            <div className="flex gap-2">
              {['EN', 'ES', 'FR'].map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l === 'EN' ? 'English' : l === 'ES' ? 'Spanish' : 'French')}
                  className={cn(
                    'px-2 py-0.5 border text-[10px] font-bold',
                    selectedLanguage.startsWith(l)
                      ? 'border-primary text-primary bg-surface'
                      : 'border-surface-border text-dark-light'
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-surface-border/60 text-dark-light text-[11px] space-y-1">
            <div className="flex items-center gap-2">
              <Phone size={12} className="text-primary" />
              <span>+1 (800) 123-4567</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={12} className="text-primary" />
              <span>support@zshop.com</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
