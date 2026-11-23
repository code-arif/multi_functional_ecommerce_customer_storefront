'use client';

import * as React from 'react';
import {
  MapPin,
  Truck,
  Zap,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  HelpCircle,
  Clock,
  Banknote,
  Sparkles,
} from 'lucide-react';
import { Product } from '@/types';
import { useDeliveryStore } from '@/store/delivery-store';
import { formatPrice } from '@/lib/utils';
import { LocationSelectorModal } from './location-selector-modal';

interface DeliveryOptionsWidgetProps {
  product: Product;
  className?: string;
}

export const DeliveryOptionsWidget: React.FC<DeliveryOptionsWidgetProps> = ({
  product,
  className = '',
}) => {
  const [mounted, setMounted] = React.useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = React.useState(false);

  const {
    currentLocation,
    selectedShippingMethod,
    setShippingMethod,
    getShippingOptions,
  } = useDeliveryStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const shippingOptions = getShippingOptions(product.price);

  return (
    <>
      <div
        className={`bg-surface border border-surface-border p-4 sm:p-5 space-y-4 text-xs ${className}`}
      >
        {/* Header & Location Selector */}
        <div className="flex items-start justify-between gap-3 border-b border-surface-border pb-3">
          <div className="flex items-start gap-2">
            <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
            <div>
              <span className="text-[10px] uppercase font-extrabold tracking-wider text-dark-light block">
                Deliver to
              </span>
              <span className="text-xs font-bold text-dark block leading-snug">
                {currentLocation.city}, {currentLocation.area}
              </span>
              <span className="text-[10px] text-dark-light">
                {currentLocation.region}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            className="text-[11px] font-bold text-primary hover:underline uppercase shrink-0 pt-0.5 tracking-wider"
          >
            Change
          </button>
        </div>

        {/* Delivery Services & Estimates */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-dark">
            <span>Available Delivery Options</span>
            <span className="text-[10px] text-emerald-600 font-semibold lowercase">
              ● live estimates
            </span>
          </div>

          <div className="space-y-2.5">
            {shippingOptions.map((opt) => {
              const isSelected = selectedShippingMethod === opt.id;

              return (
                <div
                  key={opt.id}
                  onClick={() => setShippingMethod(opt.id)}
                  className={`p-3 border rounded-none transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'border-primary bg-primary-light/20 shadow-2xs'
                      : 'border-surface-border bg-surface-gray/50 hover:border-surface-border hover:bg-surface-gray'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        opt.id === 'express'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-primary-light text-primary'
                      }`}
                    >
                      {opt.id === 'express' ? <Zap size={14} /> : <Truck size={14} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-dark text-xs">{opt.name}</span>
                        {opt.id === 'express' && (
                          <span className="bg-amber-500 text-white text-[9px] font-extrabold px-1.5 py-0.2 uppercase rounded-xs">
                            Fast
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-dark-light mt-0.5">
                        <Clock size={11} className="shrink-0" />
                        <span>{opt.estimatedDateText}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`font-black text-xs block ${
                        opt.fee === 0 ? 'text-emerald-600 uppercase font-extrabold' : 'text-dark'
                      }`}
                    >
                      {opt.fee === 0 ? 'Free' : formatPrice(opt.fee)}
                    </span>
                    {product.price >= 250 && opt.id === 'standard' && (
                      <span className="text-[9px] text-emerald-600 block">
                        Free shipping unlocked
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cash on Delivery Badge */}
          <div className="p-2.5 bg-emerald-50/70 border border-emerald-200/60 flex items-center gap-2 text-emerald-800">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <div className="text-[11px]">
              <span className="font-bold">Cash on Delivery Available</span>
              <span className="text-emerald-700/80 hidden sm:inline"> — Pay with cash when your package arrives</span>
            </div>
          </div>
        </div>

        {/* Services, Returns & Warranty */}
        <div className="pt-3 border-t border-surface-border space-y-2 text-[11px] text-dark-light">
          <span className="text-[10px] uppercase font-extrabold tracking-wider text-dark block">
            Service & Trust Guarantees
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-dark">
            <div className="flex items-center gap-2">
              <RotateCcw size={13} className="text-primary shrink-0" />
              <span>
                <strong>14 Days Easy Return</strong> (Original condition)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
              <span>
                <strong>1 Year Official Warranty</strong> (Authorized seller)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 size={13} className="text-primary shrink-0" />
              <span>
                <strong>100% Authentic Product</strong> or 2x money back
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-amber-500 shrink-0" />
              <span>
                <strong>Escrow Buyer Protection</strong> on all orders
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Location Selector Modal */}
      <LocationSelectorModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
    </>
  );
};
