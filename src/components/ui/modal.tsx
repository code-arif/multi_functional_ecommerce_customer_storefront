'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ModalProps {
  open?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  isOpen,
  onOpenChange,
  onClose,
  title,
  description,
  children,
  className,
  maxWidth,
}) => {
  const isModalOpen = open !== undefined ? open : (isOpen ?? false);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      onClose?.();
    }
  };

  return (
    <DialogPrimitive.Root open={isModalOpen} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        {/* Full-screen Backdrop Overlay */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fadeIn" />

        {/* Viewport wrapper centering the modal frame in the exact middle of the screen */}
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto pointer-events-none">
          <DialogPrimitive.Content
            className={cn(
              'relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-surface p-6 sm:p-8 shadow-modal border border-surface-border pointer-events-auto focus:outline-none animate-fadeIn',
              maxWidth,
              className
            )}
          >
            {title && (
              <DialogPrimitive.Title className="pr-10 text-base sm:text-lg font-bold text-dark uppercase mb-3 leading-snug">
                {title}
              </DialogPrimitive.Title>
            )}
            {description && (
              <DialogPrimitive.Description className="text-xs text-dark-light mb-4">
                {description}
              </DialogPrimitive.Description>
            )}
            {children}
            <DialogPrimitive.Close
              className="absolute right-4 top-4 w-8 h-8 rounded-full bg-surface-gray hover:bg-primary hover:text-white text-dark flex items-center justify-center transition-colors focus:outline-none shadow-sm"
              aria-label="Close"
            >
              <X size={18} />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
