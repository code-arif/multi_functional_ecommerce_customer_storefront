'use client';

import * as React from 'react';
import { Tag, Check, Clock, Store, ShieldCheck, Ticket } from 'lucide-react';
import { Voucher } from '@/types/voucher';
import { useVoucherStore } from '@/store/voucher-store';
import { formatPrice } from '@/lib/utils';
import Swal, { notifyAlert } from '@/lib/sweetalert';

interface VoucherCardProps {
  voucher: Voucher;
  onUse?: () => void;
  showUseButton?: boolean;
}

export const VoucherCard: React.FC<VoucherCardProps> = ({
  voucher,
  onUse,
  showUseButton = false,
}) => {
  const { isCollected, collectVoucher, isUsed } = useVoucherStore();
  const collected = isCollected(voucher.id);
  const used = isUsed(voucher.id);

  const handleCollect = () => {
    if (collected) return;
    const success = collectVoucher(voucher.id);
    if (success) {
      notifyAlert({
        title: 'Voucher Collected! 🎉',
        text: `"${voucher.title}" has been added to your account vouchers.`,
        icon: 'success',
        timer: 2000,
      });
    }
  };

  const discountText =
    voucher.discountType === 'fixed'
      ? `$${voucher.discountValue} OFF`
      : `${voucher.discountValue}% OFF`;

  return (
    <div
      className={`relative flex items-stretch border transition-all duration-300 overflow-hidden shadow-xs ${
        used
          ? 'bg-surface-gray border-surface-border opacity-60'
          : collected
          ? 'bg-surface border-emerald-500/40 hover:shadow-md'
          : 'bg-surface border-surface-border hover:border-primary hover:shadow-md'
      }`}
    >
      {/* Left Ticket Stub (Discount Amount & Scope) */}
      <div
        className={`w-28 sm:w-32 flex flex-col items-center justify-center p-3 text-center text-white shrink-0 relative ${
          used
            ? 'bg-dark-muted'
            : voucher.scope === 'platform'
            ? 'bg-dark'
            : 'bg-primary'
        }`}
      >
        <Ticket size={18} className="mb-1 opacity-80" />
        <span className="text-base sm:text-lg font-black tracking-tight leading-tight block">
          {discountText}
        </span>
        <span className="text-[10px] font-semibold opacity-90 block mt-0.5">
          Min. Spend ${voucher.minSpend}
        </span>

        {/* Serrated Cutout Dots */}
        <div className="absolute -right-2 top-0 bottom-0 flex flex-col justify-around py-1">
          {[...Array(6)].map((_, i) => (
            <span
              key={i}
              className="w-3.5 h-3.5 bg-surface rounded-full -mr-1.5 shadow-inner"
            />
          ))}
        </div>
      </div>

      {/* Right Content & Actions */}
      <div className="flex-1 p-3 sm:p-4 flex flex-col justify-between pl-4 sm:pl-5">
        <div>
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span
              className={`text-[9px] uppercase font-extrabold px-1.5 py-0.5 tracking-wider ${
                voucher.scope === 'platform'
                  ? 'bg-dark text-white'
                  : 'bg-primary-light text-primary'
              }`}
            >
              {voucher.scope === 'platform' ? 'Platform Voucher' : 'Store Voucher'}
            </span>

            {voucher.vendorName && (
              <span className="text-[10px] font-bold text-dark flex items-center gap-1">
                <Store size={11} className="text-primary" />
                <span className="truncate max-w-[140px]">{voucher.vendorName}</span>
              </span>
            )}
          </div>

          <h4 className="text-xs sm:text-sm font-bold text-dark leading-snug line-clamp-1">
            {voucher.title}
          </h4>

          <p className="text-[11px] text-dark-muted line-clamp-2 mt-0.5 leading-relaxed">
            {voucher.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 mt-2 border-t border-surface-border text-[10px] text-dark-light">
          <div className="flex items-center gap-1 truncate">
            <Clock size={11} />
            <span className="truncate">Valid until: {voucher.validUntil}</span>
          </div>

          {/* Action Button */}
          {used ? (
            <span className="px-2.5 py-1 bg-surface-gray text-dark-muted font-bold text-[10px] uppercase">
              Used
            </span>
          ) : showUseButton && collected ? (
            <button
              type="button"
              onClick={onUse}
              className="sqr-btn !px-3 !py-1 text-[10px] font-bold shrink-0"
            >
              Use Now
            </button>
          ) : collected ? (
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold text-[10px] uppercase inline-flex items-center gap-1 shrink-0">
              <Check size={11} />
              <span>Collected</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleCollect}
              className="sqr-btn-outline !px-3 !py-1 text-[10px] font-bold shrink-0 hover:bg-primary hover:text-white hover:border-primary"
            >
              Collect
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
