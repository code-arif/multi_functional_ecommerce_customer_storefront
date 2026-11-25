'use client';

import * as React from 'react';
import { useThemeStore } from '@/store/theme-store';
import { cn } from '@/lib/utils';
import { AuthBootstrap } from './auth-bootstrap';

export const StorefrontWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const layoutStyle = useThemeStore((state) => state.layoutStyle);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col bg-surface transition-all duration-300',
        mounted && layoutStyle === 'boxed' && 'max-w-[1200px] mx-auto shadow-[0_0_25px_rgba(0,0,0,0.18)] border-x border-surface-border'
      )}
    >
      <AuthBootstrap />
      {children}
    </div>
  );
};
