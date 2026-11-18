'use client';

import * as React from 'react';
import { Ticket, ChevronRight, Check } from 'lucide-react';
import { useVoucherStore } from '@/store/voucher-store';
import { VouchersModal } from './vouchers-modal';
import { notifyAlert } from '@/lib/sweetalert';

interface VoucherStripProps {
  vendorId?: string;
  vendorName?: string;
  className?: string;
}

export const VoucherStrip: React.FC<VoucherStripProps> = ({
  vendorId,
  vendorName,
  className = '',
}) => {
  const [mounted, setMounted] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const { getVouchersForVendor, getPlatformVouchers, isCollected, collectVoucher } =
    useVoucherStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const storeVouchers = vendorId ? getVouchersForVendor(vendorId) : [];
  const platformVouchers = getPlatformVouchers();
  const availableVouchers = [...storeVouchers, ...platformVouchers];

  if (availableVouchers.length === 0) return null;

  const previewVouchers = availableVouchers.slice(0, 3);

  const handleQuickCollect = (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    if (isCollected(id)) return;
    const success = collectVoucher(id);
    if (success) {
      notifyAlert({
        title: 'Voucher Collected! 🎉',
        text: `"${title}" has been added to your vouchers.`,
        icon: 'success',
        timer: 1800,
      });
    }
  };

  return (
    <>
      <div
        className={`p-2.5 sm:p-3 bg-primary-light/40 border border-primary/20 flex flex-wrap items-center justify-between gap-2.5 ${className}`}
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-xs">
            <Ticket size={13} />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-dark">
            Promotions & Vouchers:
          </span>
        </div>

        {/* Voucher Tag Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {previewVouchers.map((v) => {
            const collected = isCollected(v.id);
            const discountLabel =
              v.discountType === 'fixed' ? `$${v.discountValue} OFF` : `${v.discountValue}% OFF`;

            return (
              <div
                key={v.id}
                onClick={(e) => handleQuickCollect(e, v.id, v.title)}
                className={`flex items-center text-[10px] font-bold border transition-all cursor-pointer select-none group shadow-2xs ${
                  collected
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-white border-primary/30 text-primary hover:border-primary hover:bg-primary-light'
                }`}
              >
                {/* Coupon Cutout Effect */}
                <span className="px-2 py-0.5 tracking-tight border-r border-dashed border-primary/30">
                  {discountLabel}
                </span>
                <span className="px-1.5 py-0.5 flex items-center gap-0.5">
                  {collected ? (
                    <>
                      <Check size={10} className="text-emerald-700" />
                      <span className="text-[9px]">Saved</span>
                    </>
                  ) : (
                    <span className="text-[9px] uppercase group-hover:underline">Collect</span>
                  )}
                </span>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="text-[11px] font-bold text-dark hover:text-primary transition-colors flex items-center gap-0.5 ml-1"
          >
            <span>All ({availableVouchers.length})</span>
            <ChevronRight size={12} />
          </button>
        </div>
      </div>

      <VouchersModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        vendorId={vendorId}
        vendorName={vendorName}
      />
    </>
  );
};
