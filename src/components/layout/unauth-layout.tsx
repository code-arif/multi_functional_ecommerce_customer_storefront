'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ShieldCheck, Lock, Store, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { Logo } from '@/components/ui';
import { StorefrontWrapper } from './storefront-wrapper';
import { ThemeSettingsSwitcher } from './theme-settings-switcher';

function getSafeRedirectPath(rawRedirect: string | null): string {
  if (!rawRedirect) return '/my-account';
  if (rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')) {
    return rawRedirect;
  }
  return '/my-account';
}

const UnauthGuardContent: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);

  const redirectTarget = getSafeRedirectPath(searchParams.get('redirect'));

  React.useEffect(() => {
    if (hasHydrated && isAuthenticated && token) {
      router.replace(redirectTarget);
    }
  }, [hasHydrated, isAuthenticated, token, redirectTarget, router]);

  // Wait for client hydration or redirect authenticated users without flashing guest forms
  if (!hasHydrated || (isAuthenticated && token)) {
    return (
      <div className="flex-1 bg-surface-gray flex items-center justify-center min-h-[60vh] px-4">
        <div className="bg-surface border border-surface-border px-8 py-7 shadow-sm flex flex-col items-center gap-3 text-center">
          <Loader2 size={24} className="text-primary animate-spin" />
          <p className="text-xs font-semibold uppercase tracking-wider text-dark">
            {isAuthenticated && token
              ? 'Redirecting to your account...'
              : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export const UnauthLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <StorefrontWrapper>
      {/* Focused Unauthenticated Header */}
      <header className="bg-surface border-b border-surface-border">
        <div className="bg-surface-gray border-b border-surface-border text-[11px] text-dark-muted py-1.5 hidden sm:block">
          <div className="container mx-auto px-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Lock size={12} className="text-primary" />
              <span>Secure Customer Portal &bull; Z-SHOP Marketplace</span>
            </span>
            <div className="flex items-center gap-4">
              <Link
                href="/contact-us"
                className="hover:text-primary transition-colors"
              >
                Need Help?
              </Link>
              <Link
                href="/vendor-register"
                className="flex items-center gap-1 text-primary font-semibold hover:underline"
              >
                <Store size={12} />
                <span>Become a Seller</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0 flex items-center" aria-label="Z-SHOP Home">
            <Logo />
          </Link>

          <div className="flex items-center gap-4 text-xs">
            <div className="hidden md:flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold">
              <ShieldCheck size={14} />
              <span>SSL Protected</span>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide text-dark hover:text-primary transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Store</span>
            </Link>
          </div>
        </div>
      </header>

      <ThemeSettingsSwitcher />

      <main className="flex-1 flex flex-col bg-surface-gray">
        <React.Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center min-h-[60vh]">
              <Loader2 size={24} className="text-primary animate-spin" />
            </div>
          }
        >
          <UnauthGuardContent>{children}</UnauthGuardContent>
        </React.Suspense>
      </main>

      {/* Clean Unauthenticated Footer */}
      <footer className="bg-surface border-t border-surface-border py-5 text-xs text-dark-light">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>&copy; {new Date().getFullYear()} Z-SHOP Marketplace. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/about-us" className="hover:text-primary transition-colors">
              About Us
            </Link>
            <Link href="/contact-us" className="hover:text-primary transition-colors">
              Customer Support
            </Link>
            <Link href="/shop" className="hover:text-primary transition-colors">
              Browse Shop
            </Link>
          </div>
        </div>
      </footer>
    </StorefrontWrapper>
  );
};
