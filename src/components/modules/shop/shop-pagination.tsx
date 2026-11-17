'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ShopPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const ShopPagination: React.FC<ShopPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-1.5 pt-8 pb-4">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="w-9 h-9 border border-surface-border text-dark hover:bg-primary hover:text-white hover:border-primary flex items-center justify-center transition-colors disabled:opacity-40 disabled:pointer-events-none"
        aria-label="Previous Page"
      >
        <ChevronLeft size={16} />
      </button>

      {Array.from({ length: totalPages }).map((_, idx) => {
        const pageNum = idx + 1;
        const isActive = pageNum === currentPage;
        return (
          <button
            key={pageNum}
            onClick={() => onPageChange(pageNum)}
            className={cn(
              'w-9 h-9 border text-xs font-bold transition-colors focus:outline-none',
              isActive
                ? 'bg-primary text-white border-primary'
                : 'bg-surface text-dark border-surface-border hover:bg-primary hover:text-white hover:border-primary'
            )}
          >
            {pageNum}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="w-9 h-9 border border-surface-border text-dark hover:bg-primary hover:text-white hover:border-primary flex items-center justify-center transition-colors disabled:opacity-40 disabled:pointer-events-none"
        aria-label="Next Page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};
