'use client';

import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DropdownSelectOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

export interface DropdownSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownSelectOption[];
  placeholder?: string;
  triggerClassName?: string;
  contentClassName?: string;
  labelClassName?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export const DropdownSelect: React.FC<DropdownSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  triggerClassName,
  contentClassName,
  labelClassName,
  disabled = false,
  ariaLabel = 'Select option',
}) => {
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={onChange}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={cn(
          'h-10 px-3 bg-surface border border-surface-border text-xs font-medium text-dark flex items-center justify-between gap-1.5 focus:outline-none focus:border-primary cursor-pointer transition-colors hover:bg-surface-gray/50 select-none group rounded-2xs',
          triggerClassName
        )}
      >
        <span className={cn('truncate text-left', labelClassName || 'uppercase')}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            size={13}
            className="text-dark-light shrink-0 group-hover:text-dark transition-transform duration-200"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={5}
          className={cn(
            'z-50 min-w-[200px] max-h-72 overflow-y-auto bg-surface border border-surface-border shadow-dropdown py-1 focus:outline-none animate-fadeIn',
            contentClassName
          )}
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="relative flex items-center justify-between px-3 py-2 text-xs text-dark hover:bg-surface-gray hover:text-primary cursor-pointer select-none focus:bg-surface-gray focus:text-primary outline-none transition-colors data-[state=checked]:font-bold data-[state=checked]:text-primary"
              >
                <div className="flex items-center gap-2 truncate">
                  {option.icon && <span className="shrink-0">{option.icon}</span>}
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>
                </div>
                <SelectPrimitive.ItemIndicator>
                  <Check size={13} className="text-primary ml-2 shrink-0" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
};
