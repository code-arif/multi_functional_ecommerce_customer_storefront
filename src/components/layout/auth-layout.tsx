'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { StorefrontWrapper } from './storefront-wrapper';
import { TopBar } from './top-bar';
import { MainHeader } from './main-header';
import { NavigationBar } from './navigation-bar';
import { MobileMenuDrawer } from './mobile-menu-drawer';
import { ThemeSettingsSwitcher } from './theme-settings-switcher';
import { Footer } from './footer';

const AuthGuardContent: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const isAuthorized = hasHydrated && isAuthenticated && Boolean(token) && Boolean(user);

  React.useEffect(() => {
    if (!hasHydrated) return;

    if (!isAuthenticated || !token) {
      const qs = searchParams.toString();
      const fullPath = qs ? `${pathname}?${qs}` : pathname;
      router.replace(`/login?redirect=${encodeURIComponent(fullPath)}`);
    }
  }, [hasHydrated, isAuthenticated, token, pathname, searchParams, router]);

  if (!isAuthorized) {
    return (
      <div className="bg-surface-gray min-h-[60vh] flex items-center justify-center px-4">
        <div className="bg-surface border border-surface-border px-8 py-8 shadow-sm flex flex-col items-center gap-3 text-center max-w-sm w-full">
          <div className="w-10 h-10 bg-primary/10 text-primary flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <Loader2 size={20} className="text-primary animate-spin" />
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-dark">
              {hasHydrated && (!isAuthenticated || !token)
                ? 'Authentication Required'
                : 'Verifying Your Session'}
            </p>
            <p className="text-[11px] text-dark-light">
              {hasHydrated && (!isAuthenticated || !token)
                ? 'Redirecting you to customer sign in...'
                : 'Please wait while we load your account workspace.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <StorefrontWrapper>
      <TopBar />
      <MainHeader />
      <NavigationBar />
      <MobileMenuDrawer />
      <ThemeSettingsSwitcher />
      <main className="flex-1 bg-surface-gray">
        <React.Suspense
          fallback={
            <div className="bg-surface-gray min-h-[60vh] flex items-center justify-center">
              <Loader2 size={24} className="text-primary animate-spin" />
            </div>
          }
        >
          <AuthGuardContent>{children}</AuthGuardContent>
        </React.Suspense>
      </main>
      <Footer />
    </StorefrontWrapper>
  );
};
