'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'dark' | 'light';
  className?: string;
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'dark',
  className,
  showTagline = true,
}) => {
  const isLight = variant === 'light';

  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      {/* Brand Icon / Emblem */}
      <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-primary via-primary to-primary-dark flex items-center justify-center shadow-md shrink-0 overflow-hidden group">
        {/* Subtle highlight overlay */}
        <div className="absolute inset-0 bg-white/10 group-hover:bg-white/0 transition-colors" />

        {/* Dynamic Stylized Z SVG */}
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 5h16L7 19h13" />
        </svg>

        {/* Golden Yellow Spark / Accent Dot */}
        <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent shadow-sm animate-pulse" />
      </div>

      {/* Brand Wordmark */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center leading-none">
          <span className="text-xl md:text-2xl font-black text-primary tracking-tight">
            Z
          </span>
          <span
            className={cn(
              'text-xl md:text-2xl font-black tracking-tight transition-colors',
              isLight ? 'text-white' : 'text-dark'
            )}
          >
            -SHOP
          </span>
        </div>

        {showTagline && (
          <span
            className={cn(
              'text-[8px] md:text-[9px] font-bold tracking-[0.24em] uppercase transition-colors -mt-0.5',
              isLight ? 'text-gray-300' : 'text-dark-light'
            )}
          >
            Mega Store
          </span>
        )}
      </div>
    </div>
  );
};
