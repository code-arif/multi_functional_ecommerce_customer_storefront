'use client';

import * as React from 'react';
import { X, SlidersHorizontal } from 'lucide-react';
import { ShopSidebar, ShopSidebarProps } from './shop-sidebar';

export interface MobileFilterDrawerProps extends ShopSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  isOpen,
  onClose,
  ...sidebarProps
}) => {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-surface shadow-2xl flex flex-col z-50 animate-fadeIn">
        <div className="p-4 bg-dark text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold uppercase text-xs">
            <SlidersHorizontal size={16} />
            <span>Filter Catalog</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white hover:text-primary transition-colors focus:outline-none"
            aria-label="Close filters"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <ShopSidebar {...sidebarProps} />
        </div>

        <div className="p-4 bg-surface-gray border-t border-surface-border">
          <button
            onClick={onClose}
            className="sqr-btn w-full text-center"
          >
            Apply Filters & View Results
          </button>
        </div>
      </div>
    </div>
  );
};
