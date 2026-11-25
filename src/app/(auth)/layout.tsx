import * as React from 'react';
import { UnauthLayout } from '@/components/layout';

export default function AuthRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <UnauthLayout>{children}</UnauthLayout>;
}
