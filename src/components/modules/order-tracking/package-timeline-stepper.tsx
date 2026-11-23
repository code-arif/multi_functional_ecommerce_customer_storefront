'use client';

import * as React from 'react';
import {
  ShoppingBag,
  Package,
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  Check,
} from 'lucide-react';
import { OrderPackage } from '@/types/order';

interface PackageTimelineStepperProps {
  pkg: OrderPackage;
}

const STEPS = [
  { label: 'Order Placed', icon: ShoppingBag },
  { label: 'Packed by Seller', icon: Package },
  { label: 'In Transit', icon: Truck },
  { label: 'Out for Delivery', icon: MapPin },
  { label: 'Delivered', icon: CheckCircle2 },
];

export const PackageTimelineStepper: React.FC<PackageTimelineStepperProps> = ({
  pkg,
}) => {
  const currentStep = pkg.stepIndex; // 0 to 4

  return (
    <div className="w-full py-4">
      {/* Horizontal Stepper Bar */}
      <div className="relative flex items-center justify-between">
        {/* Background Connecting Line */}
        <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 bg-surface-border -z-0" />

        {/* Active Progress Line */}
        <div
          className="absolute left-4 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 transition-all duration-500 -z-0"
          style={{
            width: `${Math.min(100, (currentStep / (STEPS.length - 1)) * 95)}%`,
          }}
        />

        {STEPS.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          const Icon = step.icon;

          return (
            <div
              key={step.label}
              className="relative z-10 flex flex-col items-center group cursor-default"
            >
              {/* Step Circle */}
              <div
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-300 border-2 shadow-xs ${
                  isDone
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : isCurrent
                    ? 'bg-primary border-primary text-white scale-110 ring-4 ring-primary/20'
                    : 'bg-surface border-surface-border text-dark-light'
                }`}
              >
                {isDone ? (
                  <Check size={16} className="stroke-[3]" />
                ) : (
                  <Icon size={16} />
                )}
              </div>

              {/* Step Text Label */}
              <div className="text-center mt-2 max-w-[70px] sm:max-w-[85px]">
                <span
                  className={`text-[10px] sm:text-[11px] font-bold block leading-tight ${
                    isCurrent
                      ? 'text-primary'
                      : isDone
                      ? 'text-dark'
                      : 'text-dark-light'
                  }`}
                >
                  {step.label}
                </span>

                {isCurrent && (
                  <span className="text-[9px] text-primary font-semibold block mt-0.5 animate-pulse">
                    Current
                  </span>
                )}
                {idx === 4 && isDone && (
                  <span className="text-[9px] text-emerald-600 font-semibold block mt-0.5">
                    Completed
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
