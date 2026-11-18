'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SectionTitleProps {
  icon?: React.ReactNode;
  title: string;
  onPrev?: () => void;
  onNext?: () => void;
  hasControls?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  icon,
  title,
  onPrev,
  onNext,
  hasControls = false,
  className,
  children,
}) => {
  return (
    <div
      className={cn(
        'border-b border-surface-border flex items-center justify-between mb-6',
        className
      )}
    >
      <div className="flex items-center">
        {icon && (
          <div className="w-10 h-10 border border-surface-border border-b-transparent text-primary flex items-center justify-center bg-surface -mb-[1px]">
            {icon}
          </div>
        )}
        <h3 className="text-lg sm:text-xl font-bold uppercase text-dark pl-3 tracking-wide leading-none">
          {title}
        </h3>
      </div>

      <div className="flex items-center gap-2">
        {children}
        {hasControls && (
          <div className="flex items-center gap-1 -mb-[1px]">
            <button
              onClick={onPrev}
              type="button"
              className="w-7 h-7 border border-surface-border bg-surface hover:bg-primary hover:text-white hover:border-primary text-dark flex items-center justify-center transition-colors focus:outline-none"
              aria-label="Previous"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={onNext}
              type="button"
              className="w-7 h-7 border border-surface-border bg-surface hover:bg-primary hover:text-white hover:border-primary text-dark flex items-center justify-center transition-colors focus:outline-none"
              aria-label="Next"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export interface SectionTitle2Props {
  title: string;
  onPrev?: () => void;
  onNext?: () => void;
  hasControls?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const SectionTitle2: React.FC<SectionTitle2Props> = ({
  title,
  onPrev,
  onNext,
  hasControls = false,
  className,
  children,
}) => {
  return (
    <div
      className={cn(
        'relative flex items-center justify-between mb-5 before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:h-[2px] before:bg-dark',
        className
      )}
    >
      <h3 className="text-base sm:text-lg font-bold uppercase text-dark pr-3 bg-surface relative z-10 tracking-wide leading-none">
        {title}
      </h3>

      <div className="bg-surface pl-2 relative z-10 flex items-center gap-1.5">
        {children}
        {hasControls && (
          <div className="flex items-center gap-1">
            <button
              onClick={onPrev}
              type="button"
              className="w-6 h-6 border border-surface-border bg-surface hover:bg-primary hover:text-white hover:border-primary text-dark flex items-center justify-center transition-colors focus:outline-none"
              aria-label="Previous"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              onClick={onNext}
              type="button"
              className="w-6 h-6 border border-surface-border bg-surface hover:bg-primary hover:text-white hover:border-primary text-dark flex items-center justify-center transition-colors focus:outline-none"
              aria-label="Next"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
