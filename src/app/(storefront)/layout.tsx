import * as React from 'react';
import { TopBar, MainHeader, NavigationBar, MobileMenuDrawer, Footer } from '@/components/layout';
import { OrganizationJsonLd } from '@/components/seo/json-ld';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <OrganizationJsonLd />
      <TopBar />
      <MainHeader />
      <NavigationBar />
      <MobileMenuDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
