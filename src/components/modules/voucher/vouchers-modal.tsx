'use client';

import * as React from 'react';
import { Ticket, Sparkles, CheckCheck, X } from 'lucide-react';
import { Modal } from '@/components/ui';
import { Voucher } from '@/types/voucher';
import { useVoucherStore } from '@/store/voucher-store';
import { VoucherCard } from './voucher-card';
import { notifyAlert } from '@/lib/sweetalert';

interface VouchersModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendorId?: string;
  vendorName?: string;
}

export const VouchersModal: React.FC<VouchersModalProps> = ({
  isOpen,
  onClose,
  vendorId,
  vendorName,
}) => {
  const { getVouchersForVendor, getPlatformVouchers, collectVoucher, isCollected } =
    useVoucherStore();

  const storeVouchers = vendorId ? getVouchersForVendor(vendorId) : [];
  const platformVouchers = getPlatformVouchers();
  const allVouchers = [...storeVouchers, ...platformVouchers];

  const uncollectedCount = allVouchers.filter((v) => !isCollected(v.id)).length;

  const handleCollectAll = () => {
    let count = 0;
    allVouchers.forEach((v) => {
      if (!isCollected(v.id)) {
        collectVoucher(v.id);
        count++;
      }
    });

    if (count > 0) {
      notifyAlert({
        title: 'All Vouchers Collected! 🎉',
        text: `Collected ${count} discount vouchers successfully.`,
        icon: 'success',
        timer: 2000,
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Store & Marketplace Vouchers"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Top Banner */}
        <div className="p-3 bg-primary-light/50 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Ticket size={20} className="text-primary shrink-0" />
            <div>
              <span className="text-xs font-bold text-dark block">
                Save more with vouchers
              </span>
              <span className="text-[11px] text-dark-light">
                {vendorName ? `Exclusive discounts for ${vendorName} & site-wide orders.` : 'Collect vouchers now to use at checkout.'}
              </span>
            </div>
          </div>

          {uncollectedCount > 0 ? (
            <button
              type="button"
              onClick={handleCollectAll}
              className="sqr-btn !px-3.5 !py-1.5 text-[11px] font-bold self-start sm:self-auto shrink-0 flex items-center gap-1.5"
            >
              <Sparkles size={12} />
              <span>Collect All ({uncollectedCount})</span>
            </button>
          ) : (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 flex items-center gap-1 self-start sm:self-auto shrink-0">
              <CheckCheck size={13} />
              <span>All Collected</span>
            </span>
          )}
        </div>

        {/* Voucher List */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {storeVouchers.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                <span>{vendorName} Store Vouchers</span>
                <span className="text-[10px] text-primary">({storeVouchers.length})</span>
              </h4>
              <div className="space-y-2.5">
                {storeVouchers.map((v) => (
                  <VoucherCard key={v.id} voucher={v} />
                ))}
              </div>
            </div>
          )}

          {platformVouchers.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                <span>Z-SHOP Platform Coupons</span>
                <span className="text-[10px] text-dark-light">({platformVouchers.length})</span>
              </h4>
              <div className="space-y-2.5">
                {platformVouchers.map((v) => (
                  <VoucherCard key={v.id} voucher={v} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
