'use client';

import * as React from 'react';
import {
  RotateCcw,
  Check,
  X,
  Image as ImageIcon,
  AlertCircle,
  HelpCircle,
  Store,
  DollarSign,
  ShieldCheck,
  CreditCard,
  Wallet,
  RefreshCw,
} from 'lucide-react';
import { Modal } from '@/components/ui';
import { MarketplaceOrder, OrderPackage } from '@/types/order';
import { ReturnItem, ReturnResolution } from '@/types/return';
import { useReturnsStore } from '@/store/returns-store';
import { useAuthStore } from '@/store/auth-store';
import { returnsApi } from '@/lib/api/modules/orders.api';
import { formatPrice } from '@/lib/utils';
import Swal, { notifyAlert, confirmAlert } from '@/lib/sweetalert';

interface ReturnRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: MarketplaceOrder | null;
  pkg: OrderPackage | null;
  onSuccess?: () => void;
}

const RETURN_REASONS = [
  'Damaged, broken, or defective item',
  'Received wrong item, color, or model',
  'Item does not match website specifications or description',
  'Missing parts, cables, or accessories',
  'Package arrived with seal already broken',
  'Change of mind (within 14-day warranty policy)',
];

export const ReturnRequestModal: React.FC<ReturnRequestModalProps> = ({
  isOpen,
  onClose,
  order,
  pkg,
  onSuccess,
}) => {
  const { createReturnRequest } = useReturnsStore();
  const authToken = useAuthStore((state) => state.token);

  const [selectedItems, setSelectedItems] = React.useState<Record<string, boolean>>({});
  const [reason, setReason] = React.useState(RETURN_REASONS[0]);
  const [resolution, setResolution] = React.useState<ReturnResolution>('refund_original');
  const [comments, setComments] = React.useState('');
  const [photos, setPhotos] = React.useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Initialize all items as selected by default
  React.useEffect(() => {
    if (pkg) {
      const initial: Record<string, boolean> = {};
      pkg.items.forEach((it) => {
        initial[it.id] = true;
      });
      setSelectedItems(initial);
      setComments('');
      setPhotos(['/images/product/1.jpg']); // Seed with sample photo proof
    }
  }, [pkg]);

  if (!order || !pkg) return null;

  const toggleItemSelection = (itemId: string) => {
    setSelectedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPhotos((prev) => [...prev, dataUrl]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const itemsToReturn: ReturnItem[] = pkg.items
    .filter((it) => selectedItems[it.id])
    .map((it) => ({
      id: it.id,
      title: it.title,
      image: it.image,
      price: it.price,
      quantity: it.quantity,
      color: it.color,
      size: it.size,
    }));

  const totalRefundAmount = itemsToReturn.reduce(
    (acc, it) => acc + it.price * it.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (itemsToReturn.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'No Items Selected',
        text: 'Please select at least one item from the package to return.',
        confirmButtonColor: '#d8373e',
      });
      return;
    }

    if (!comments.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Description Required',
        text: 'Please provide details explaining the defect or reason for return.',
        confirmButtonColor: '#d8373e',
      });
      return;
    }

    const confirmRes = await confirmAlert({
      title: 'Submit Return Request?',
      text: `Are you sure you want to request a return for ${itemsToReturn.length} item(s) from ${pkg.vendorName}?`,
      confirmText: 'Yes, Submit Request',
      cancelText: 'Cancel',
      icon: 'question',
    });

    if (confirmRes.isConfirmed) {
      setIsSubmitting(true);

      try {
        if (authToken) {
          const resolutionMap: Record<ReturnResolution, 'refund' | 'store_credit' | 'replacement'> = {
            refund_original: 'refund',
            refund_wallet: 'store_credit',
            replacement: 'replacement',
          };

          await returnsApi.create(authToken, order.id, {
            reason_code: reason,
            reason_details: comments.trim(),
            resolution_type: resolutionMap[resolution] || 'refund',
            evidence_images: photos.filter((p) => p.startsWith('data:') || p.startsWith('http')),
            items: itemsToReturn.map((it) => ({
              order_item_uuid: it.id,
              quantity: it.quantity,
              condition_reported: 'damaged',
            })),
          });
        } else {
          createReturnRequest({
            orderId: order.id,
            packageId: pkg.packageId,
            vendorId: pkg.vendorId,
            vendorName: pkg.vendorName,
            vendorSlug: pkg.vendorSlug,
            reason,
            resolution,
            comments: comments.trim(),
            photos,
            refundAmount: totalRefundAmount,
            items: itemsToReturn,
          });
        }

        onClose();
        notifyAlert({
          title: 'Return Request Submitted!',
          text: `Your RMA request for ${pkg.vendorName} is now under review.`,
          icon: 'success',
          timer: 2500,
        });

        if (onSuccess) {
          onSuccess();
        }
      } catch (err: unknown) {
        notifyAlert({
          title: 'Unable to Submit Return',
          text: err instanceof Error ? err.message : 'Could not create return request.',
          icon: 'error',
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request Return & Refund (Daraz Policy)"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Package Context Card */}
        <div className="p-3 bg-surface-gray border border-surface-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Store size={16} className="text-primary shrink-0" />
            <div>
              <span className="font-bold text-dark block">
                Order #{order.id} • Package {pkg.packageNumber} of {pkg.totalPackages}
              </span>
              <span className="text-[11px] text-dark-light">
                Sold by <strong>{pkg.vendorName}</strong>
              </span>
            </div>
          </div>

          <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 shrink-0">
            14 Days Policy Active
          </span>
        </div>

        {/* 1. Item Selection */}
        <div className="space-y-2">
          <label className="block font-bold uppercase text-[10px] text-dark-light">
            Select items to return:
          </label>

          <div className="border border-surface-border divide-y divide-surface-border">
            {pkg.items.map((it) => {
              const isChecked = !!selectedItems[it.id];

              return (
                <div
                  key={it.id}
                  onClick={() => toggleItemSelection(it.id)}
                  className={`p-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isChecked ? 'bg-primary-light/20' : 'bg-surface hover:bg-surface-gray/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}} // handled by parent onClick
                      className="accent-primary w-4 h-4 cursor-pointer"
                    />
                    <img
                      src={it.image}
                      alt={it.title}
                      className="w-10 h-10 object-contain bg-white border border-surface-border p-0.5 shrink-0"
                    />
                    <div>
                      <span className="font-bold text-dark block line-clamp-1">
                        {it.title}
                      </span>
                      <span className="text-[11px] text-dark-light block">
                        Qty: {it.quantity} • {formatPrice(it.price)} each
                      </span>
                    </div>
                  </div>

                  <span className="font-bold text-dark shrink-0">
                    {formatPrice(it.price * it.quantity)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Reason for Return */}
        <div>
          <label className="block font-bold uppercase text-[10px] text-dark-light mb-1">
            Reason for return *
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full h-9 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none text-dark font-medium"
          >
            {RETURN_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Preferred Resolution Method */}
        <div className="space-y-2">
          <label className="block font-bold uppercase text-[10px] text-dark-light">
            Preferred resolution method *
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label
              className={`p-2.5 border cursor-pointer flex items-start gap-2 transition-colors ${
                resolution === 'refund_original'
                  ? 'border-primary bg-primary-light/20'
                  : 'border-surface-border hover:bg-surface-gray'
              }`}
            >
              <input
                type="radio"
                name="resolution"
                value="refund_original"
                checked={resolution === 'refund_original'}
                onChange={() => setResolution('refund_original')}
                className="accent-primary mt-0.5"
              />
              <div>
                <span className="font-bold text-dark block text-[11px]">
                  Original Payment
                </span>
                <span className="text-[10px] text-dark-light block">
                  Refund to bank/card in 3-5 days
                </span>
              </div>
            </label>

            <label
              className={`p-2.5 border cursor-pointer flex items-start gap-2 transition-colors ${
                resolution === 'refund_wallet'
                  ? 'border-primary bg-primary-light/20'
                  : 'border-surface-border hover:bg-surface-gray'
              }`}
            >
              <input
                type="radio"
                name="resolution"
                value="refund_wallet"
                checked={resolution === 'refund_wallet'}
                onChange={() => setResolution('refund_wallet')}
                className="accent-primary mt-0.5"
              />
              <div>
                <span className="font-bold text-dark block text-[11px]">
                  Z-SHOP Store Wallet
                </span>
                <span className="text-[10px] text-emerald-600 font-bold block">
                  Instant credit upon drop-off
                </span>
              </div>
            </label>

            <label
              className={`p-2.5 border cursor-pointer flex items-start gap-2 transition-colors ${
                resolution === 'replacement'
                  ? 'border-primary bg-primary-light/20'
                  : 'border-surface-border hover:bg-surface-gray'
              }`}
            >
              <input
                type="radio"
                name="resolution"
                value="replacement"
                checked={resolution === 'replacement'}
                onChange={() => setResolution('replacement')}
                className="accent-primary mt-0.5"
              />
              <div>
                <span className="font-bold text-dark block text-[11px]">
                  Free Replacement
                </span>
                <span className="text-[10px] text-dark-light block">
                  Seller ships new unit
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* 4. Details & Comments */}
        <div>
          <label className="block font-bold uppercase text-[10px] text-dark-light mb-1">
            Comments & description of issue *
          </label>
          <textarea
            required
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Please describe the defect, missing parts, or reason for return in detail..."
            className="w-full p-2.5 border border-surface-border focus:border-primary focus:outline-none"
          />
        </div>

        {/* 5. Photos / Proof Upload */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block font-bold uppercase text-[10px] text-dark-light">
              Photo / Video Evidence ({photos.length})
            </label>
            <button
              type="button"
              onClick={() => setPhotos((prev) => [...prev, '/images/product/2.jpg'])}
              className="text-[10px] text-primary hover:underline font-bold"
            >
              + Add Sample Proof
            </button>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-16 h-16 border-2 border-dashed border-surface-border hover:border-primary flex flex-col items-center justify-center text-dark-light hover:text-primary transition-colors text-[10px]"
            >
              <ImageIcon size={18} />
              <span>Upload</span>
            </button>

            {photos.map((src, idx) => (
              <div
                key={idx}
                className="relative w-16 h-16 border border-surface-border rounded overflow-hidden group bg-surface-gray"
              >
                <img src={src} alt="Proof" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(idx)}
                  className="absolute top-1 right-1 w-4 h-4 bg-dark/80 text-white rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Refund Summary Bar */}
        <div className="p-3 bg-surface-gray border border-surface-border flex items-center justify-between">
          <span className="font-bold text-dark">Estimated Refund Amount:</span>
          <span className="text-base font-black text-primary">
            {formatPrice(totalRefundAmount)}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
          <button
            type="button"
            onClick={onClose}
            className="sqr-btn-outline py-2 px-4 text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || itemsToReturn.length === 0}
            className="sqr-btn py-2 px-5 text-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <RotateCcw size={14} />
            <span>Submit Return Request</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
