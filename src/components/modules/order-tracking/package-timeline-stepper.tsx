'use client';

import * as React from 'react';
import {
  Package,
  Truck,
  MapPin,
  CheckCircle2,
  Check,
} from 'lucide-react';
import { OrderPackage } from '@/types/order';

interface PackageTimelineStepperProps {
  pkg: OrderPackage;
}

const STEPS = [
  { label: 'Order Placed', icon: Package },
  { label: 'Packed by Seller', icon: Package },
  { label: 'In Transit', icon: Truck },
  { label: 'Out for Delivery', icon: MapPin },
  { label: 'Delivered', icon: CheckCircle2 },
];

export const PackageTimelineStepper: React.FC<PackageTimelineStepperProps> = ({
  pkg,
}) => {
  const currentStep = Math.max(0, Math.min(4, pkg.stepIndex)); // 0 to 4
  const progressPercent = (currentStep / (STEPS.length - 1)) * 80;

  return (
    <div className="w-full">
      <div className="sm:hidden px-1 py-2">
        <div className="relative">
          <div className="absolute left-6 top-6 bottom-6 w-[3px] -translate-x-1/2 rounded-full bg-surface-border" />
          <div
            className="absolute left-6 top-6 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500 to-primary transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ height: `${currentStep * 64}px` }}
          />

          <div
            className="absolute left-6 z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ top: `calc(24px + ${currentStep} * 64px)` }}
            aria-hidden="true"
          >
            <div className="h-10 w-10 rounded-full border-[3px] border-white bg-primary text-white shadow-[0_8px_22px_rgba(216,55,62,0.28)] flex items-center justify-center animate-pulse">
              {currentStep === 4 ? (
                <CheckCircle2 size={18} className="stroke-[2.5]" />
              ) : (
                <Truck size={18} className="stroke-[2.5]" />
              )}
            </div>
          </div>

          <div className="space-y-4">
            {STEPS.map((step, idx) => {
              const isDone = idx < currentStep;
              const isCurrent = idx === currentStep;
              const isDelivered = idx === 4 && isCurrent;
              const Icon = step.icon;

              return (
                <div key={step.label} className="relative z-10 grid grid-cols-[48px_1fr] items-center min-h-[48px]">
                  <div
                    className={`h-11 w-11 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                      isDelivered || (isDone && !isCurrent)
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : isCurrent
                        ? 'border-primary/20 bg-primary-light text-primary'
                        : 'border-surface-border bg-surface text-dark-light'
                    }`}
                  >
                    {isDone ? (
                      <Check size={16} className="stroke-[3]" />
                    ) : (
                      <Icon size={17} />
                    )}
                  </div>

                  <div className="ml-3 py-2 pr-2">
                    <p
                      className={`text-xs font-bold ${
                        isCurrent ? 'text-primary' : isDone ? 'text-dark' : 'text-dark-light'
                      }`}
                    >
                      {step.label}
                    </p>
                    {isCurrent && (
                      <span className="mt-1 inline-flex rounded-full bg-primary-light px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                        {isDelivered ? 'Completed' : 'Current Step'}
                      </span>
                    )}
                    {isDone && !isCurrent && (
                      <span className="mt-1 block text-[9px] font-semibold text-emerald-600">
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="hidden sm:block py-3">
        <div className="relative px-2">
          <div className="absolute left-[10%] right-[10%] top-[22px] h-[3px] -translate-y-1/2 rounded-full bg-surface-border" />
          <div
            className="absolute left-[10%] top-[22px] h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-emerald-500 to-primary transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPercent}%` }}
          />

          <div
            className="absolute top-[22px] z-20 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ left: `${10 + currentStep * 20}%` }}
            aria-hidden="true"
          >
            <div className="h-11 w-11 rounded-full border-[3px] border-white bg-primary text-white shadow-[0_8px_22px_rgba(216,55,62,0.25)] flex items-center justify-center animate-pulse">
              {currentStep === 4 ? (
                <CheckCircle2 size={19} className="stroke-[2.5]" />
              ) : (
                <Truck size={19} className="stroke-[2.5]" />
              )}
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-5">
            {STEPS.map((step, idx) => {
              const isDone = idx < currentStep;
              const isCurrent = idx === currentStep;
              const isDelivered = idx === 4 && isCurrent;
              const Icon = step.icon;

              return (
                <div key={step.label} className="flex flex-col items-center">
                  <div
                    className={`h-11 w-11 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                      isDone || isDelivered
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow-[0_6px_16px_rgba(16,185,129,0.22)]'
                        : isCurrent
                        ? 'border-primary/25 bg-primary-light text-primary'
                        : 'border-surface-border bg-surface text-dark-light'
                    }`}
                  >
                    {isDone ? (
                      <Check size={17} className="stroke-[3]" />
                    ) : (
                      <Icon size={17} />
                    )}
                  </div>

                  <div className="mt-3 min-h-[42px] max-w-[110px] text-center">
                    <span
                      className={`block text-[10px] sm:text-[11px] font-bold leading-[1.25] ${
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
                      <span className="mt-1 inline-block rounded-full bg-primary-light px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-primary">
                        {isDelivered ? 'Completed' : 'Current'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
