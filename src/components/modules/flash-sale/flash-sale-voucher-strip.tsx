'use client';

import * as React from 'react';
import { useVoucherStore } from '@/store/voucher-store';
import { Tag, Check, Sparkles, ArrowRight } from 'lucide-react';
import { formatPrice, cn } from '@/lib/utils';
import { notifyAlert } from '@/lib/sweetalert';
import Link from 'next/link';

export const FlashSaleVoucherStrip: React.FC = () => {
  const { vouchers, collectVoucher, isCollected } = useVoucherStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Display top platform & vendor coupons suitable for flash deals
  const flashVouchers = vouchers.slice(0, 3);

  const handleClaim = (id: string, code: string, title: string) => {
    const success = collectVoucher(id);
    if (success) {
      notifyAlert({
        title: 'Coupon Claimed!',
        text: `Voucher ${code} (${title}) added to your wallet. It will be automatically applied at checkout!`,
        icon: 'success',
        timer: 2500,
      });
    }
  };

  return (
    <div className="bg-surface p-5 sm:p-6 border border-surface-border shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-border pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
            <Tag size={16} />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-dark flex items-center gap-2">
              <span>Stackable Flash Coupons</span>
              <span className="text-[10px] bg-red-100 text-primary font-bold px-2 py-0.2 rounded-2xs">
                Limited Supply
              </span>
            </h3>
            <p className="text-[11px] text-dark-light">
              Claim these vouchers now to stack with flash deal discounts at checkout!
            </p>
          </div>
        </div>

        <Link
          href="/my-account?tab=vouchers"
          className="text-xs font-bold text-primary hover:underline flex items-center gap-1 self-start sm:self-auto"
        >
          <span>My Voucher Wallet</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {flashVouchers.map((voucher) => {
          const collected = mounted ? isCollected(voucher.id) : false;

          return (
            <div
              key={voucher.id}
              className="relative flex items-center justify-between p-3.5 bg-gradient-to-r from-red-50 to-orange-50/50 border border-red-200/80 rounded-xs shadow-2xs group hover:border-primary transition-all overflow-hidden"
            >
              {/* Ticket edge notch decoration */}
              <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-surface border-r border-red-200/80" />
              <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-surface border-l border-red-200/80" />

              <div className="pl-3 pr-2 space-y-0.5 min-w-0">
                <span className="text-[10px] font-black uppercase text-primary tracking-wider block">
                  {voucher.code}
                </span>
                <h4 className="font-extrabold text-xs text-dark truncate">
                  {voucher.title}
                </h4>
                <p className="text-[10px] text-dark-muted truncate">
                  Min spend {formatPrice(voucher.minSpend)}
                </p>
              </div>

              <div className="shrink-0 pr-2">
                {collected ? (
                  <button
                    disabled
                    className="h-7 px-3 bg-emerald-600 text-white text-[10px] font-bold uppercase rounded-2xs flex items-center gap-1 cursor-default opacity-90 shadow-2xs"
                  >
                    <Check size={12} />
                    <span>Claimed</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleClaim(voucher.id, voucher.code, voucher.title)}
                    className="h-7 px-3 bg-primary text-white hover:bg-dark text-[10px] font-bold uppercase rounded-2xs transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Sparkles size={11} />
                    <span>Collect</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
