import * as React from 'react';
import {
  TopBar,
  MainHeader,
  NavigationBar,
  MobileMenuDrawer,
  Footer,
  ThemeSettingsSwitcher,
  StorefrontWrapper,
} from '@/components/layout';
import { OrganizationJsonLd } from '@/components/seo/json-ld';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StorefrontWrapper>
      <OrganizationJsonLd />
      <TopBar />
      <MainHeader />
      <NavigationBar />
      <MobileMenuDrawer />
      <ThemeSettingsSwitcher />
      <main className="flex-1">{children}</main>
      <Footer />
    </StorefrontWrapper>
  );
}
