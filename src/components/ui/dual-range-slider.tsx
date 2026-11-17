'use client';

import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/lib/utils';

export interface DualRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onValueChange: (val: [number, number]) => void;
  className?: string;
}

export const DualRangeSlider: React.FC<DualRangeSliderProps> = ({
  min,
  max,
  step = 1,
  value,
  onValueChange,
  className,
}) => {
  return (
    <SliderPrimitive.Root
      min={min}
      max={max}
      step={step}
      value={value}
      onValueChange={(val) => onValueChange(val as [number, number])}
      className={cn(
        'relative flex items-center select-none touch-none w-full h-5 cursor-pointer',
        className
      )}
    >
      <SliderPrimitive.Track className="bg-surface-border relative grow h-1.5 rounded-full overflow-hidden">
        <SliderPrimitive.Range className="absolute bg-primary h-full" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className="block w-4 h-4 bg-primary border-2 border-white rounded-full shadow hover:scale-110 focus:outline-none transition-transform"
        aria-label="Min price"
      />
      <SliderPrimitive.Thumb
        className="block w-4 h-4 bg-primary border-2 border-white rounded-full shadow hover:scale-110 focus:outline-none transition-transform"
        aria-label="Max price"
      />
    </SliderPrimitive.Root>
  );
};
