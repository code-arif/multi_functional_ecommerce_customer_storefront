'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  RotateCcw,
  Check,
  Clock,
  Store,
  Package,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Copy,
  Printer,
  Trash2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useReturnsStore } from '@/store/returns-store';
import { useAuthStore } from '@/store/auth-store';
import { returnsApi, BackendReturnRequestDto } from '@/lib/api/modules/orders.api';
import { formatPrice } from '@/lib/utils';
import { useChatStore } from '@/store/chat-store';
import Swal, { confirmAlert, notifyAlert } from '@/lib/sweetalert';

const RETURN_STEPS = [
  'Return Submitted',
  'Approved by Seller',
  'Dropped Off / In Transit',
  'Refund Completed',
];

function mapRemoteStatusToStep(status: string): number {
  switch (status) {
    case 'refunded':
    case 'qc_passed':
      return 3;
    case 'pickup_scheduled':
    case 'in_transit':
    case 'received_at_warehouse':
      return 2;
    case 'vendor_approved':
      return 1;
    default:
      return 0;
  }
}

export const AccountReturnsTab: React.FC = () => {
  const { returns: localReturns, cancelReturnRequest } = useReturnsStore();
  const authToken = useAuthStore((state) => state.token);
  const openChatWidget = useChatStore((state) => state.openWidget);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);
  const [remoteReturns, setRemoteReturns] = React.useState<BackendReturnRequestDto[]>([]);

  const loadRemoteReturns = React.useCallback(async () => {
    if (!authToken) return;
    try {
      const res = await returnsApi.list(authToken);
      setRemoteReturns(res.data || []);
    } catch {}
  }, [authToken]);

  React.useEffect(() => {
    loadRemoteReturns();
  }, [loadRemoteReturns]);

  const handleDisputeRemote = async (rmaUuid: string, rmaNumber: string) => {
    if (!authToken) return;
    const res = await Swal.fire({
      title: `Dispute RMA #${rmaNumber}?`,
      input: 'text',
      inputLabel: 'Explain why platform arbitration is requested',
      inputPlaceholder: 'Item arrived defective despite packaging photo',
      showCancelButton: true,
      confirmButtonText: 'Escalate to Admin',
      confirmButtonColor: '#d8373e',
    });
    if (!res.isConfirmed || !res.value) return;
    try {
      await returnsApi.dispute(authToken, rmaUuid, String(res.value));
      notifyAlert({ title: 'Dispute Submitted', text: 'Admin arbitration team has been notified.', icon: 'success' });
      loadRemoteReturns();
    } catch (e: unknown) {
      notifyAlert({ title: 'Unable to Dispute', text: e instanceof Error ? e.message : 'Request failed.', icon: 'error' });
    }
  };

  const returns = React.useMemo(() => {
    if (remoteReturns.length > 0) {
      return remoteReturns.map((r) => ({
        id: r.rma_number,
        remoteUuid: r.uuid,
        rawStatus: r.status,
        orderId: r.order?.order_number || '',
        createdAt: r.created_at ? new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
        status: r.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        stepIndex: mapRemoteStatusToStep(r.status),
        vendorId: r.vendor?.uuid || '1',
        vendorName: r.vendor?.shop_name || 'Marketplace Seller',
        returnTrackingCode: r.return_tracking_number || undefined,
        returnCarrier: r.warehouse?.name || 'Origin Warehouse',
        reason: r.reason_code,
        comments: r.reason_details || 'Submitted via customer return portal.',
        refundAmount: Number(r.refund_amount || 0),
        resolution: r.resolution_type === 'store_credit' ? 'refund_wallet' : r.resolution_type,
        items: (r.items || []).map((it) => ({
          id: it.uuid,
          title: it.product_name || 'Returned Product',
          image: it.product_image || '/images/product/1.jpg',
          quantity: it.quantity,
          price: Number(it.unit_refund_amount || 0),
          color: undefined,
        })),
      }));
    }
    return localReturns;
  }, [remoteReturns, localReturns]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCancelReturn = async (id: string, vendorName: string) => {
    const res = await confirmAlert({
      title: 'Cancel Return Request?',
      text: `Are you sure you want to cancel the return dispute with ${vendorName}?`,
      confirmText: 'Yes, Cancel Return',
      cancelText: 'Keep Request',
      icon: 'warning',
    });

    if (res.isConfirmed) {
      cancelReturnRequest(id);
      notifyAlert({
        title: 'Return Cancelled',
        text: 'The return request has been marked as cancelled.',
        icon: 'info',
      });
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-surface-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-dark leading-none flex items-center gap-2">
            <RotateCcw size={18} className="text-primary" />
            <span>Returns, Refunds & Dispute Center ({returns.length})</span>
          </h2>
          <p className="text-xs text-dark-light mt-1">
            Track return tickets, view courier drop-off codes, and monitor refund progress.
          </p>
        </div>

        <Link
          href="/my-account?tab=orders"
          className="sqr-btn-outline text-xs py-1.5 px-3 self-start sm:self-auto shrink-0 flex items-center gap-1 font-semibold"
        >
          <span>View Orders</span>
        </Link>
      </div>

      {returns.length === 0 ? (
        <div className="p-8 text-center bg-surface-gray border border-surface-border space-y-2">
          <RotateCcw size={32} className="mx-auto text-dark-light/50" />
          <h4 className="text-xs font-bold uppercase text-dark">
            No Return Requests
          </h4>
          <p className="text-[11px] text-dark-light max-w-sm mx-auto">
            You currently have no active return disputes. If you receive a damaged or incorrect item, you can request a return from your order tracking screen.
          </p>
          <Link
            href="/my-account?tab=orders"
            className="sqr-btn text-xs py-2 px-4 inline-block mt-2"
          >
            Check Delivered Orders
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {returns.map((ret) => {
            const isApproved = ret.status === 'Return Approved';
            const isCompleted = ret.status === 'Refund Completed';
            const isCancelled = ret.status === 'Cancelled';

            return (
              <div
                key={ret.id}
                className="border border-surface-border bg-surface shadow-xs overflow-hidden"
              >
                {/* Header Strip */}
                <div className="p-3.5 bg-surface-gray border-b border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-dark text-sm">#{ret.id}</span>
                    <span className="text-dark-light">• For Order #{ret.orderId}</span>
                    <span className="text-dark-light">• Requested on {ret.createdAt}</span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-xs self-start sm:self-auto ${
                      isCompleted
                        ? 'bg-emerald-100 text-emerald-800'
                        : isApproved
                        ? 'bg-blue-100 text-blue-800'
                        : isCancelled
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {ret.status}
                  </span>
                </div>

                {/* Seller attribution bar */}
                <div className="px-4 py-2.5 bg-surface-light/40 border-b border-surface-border flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <Store size={14} className="text-primary" />
                    <span className="font-bold text-dark">{ret.vendorName}</span>
                    <ShieldCheck size={13} className="text-emerald-600" />
                  </div>

                  <button
                    type="button"
                    onClick={() => openChatWidget(ret.vendorId)}
                    className="text-primary hover:underline text-[11px] font-semibold flex items-center gap-1"
                  >
                    <MessageSquare size={12} />
                    <span>Chat Seller About Return</span>
                  </button>
                </div>

                {/* 4-Step Visual Return Stepper */}
                {!isCancelled && (
                  <div className="px-4 sm:px-8 py-4 bg-surface border-b border-surface-border">
                    <div className="relative flex items-center justify-between">
                      <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 bg-surface-border -z-0" />
                      <div
                        className="absolute left-4 top-1/2 -translate-y-1/2 h-1 bg-primary transition-all duration-500 -z-0"
                        style={{
                          width: `${Math.min(100, (ret.stepIndex / 3) * 95)}%`,
                        }}
                      />

                      {RETURN_STEPS.map((stepLabel, idx) => {
                        const isDone = idx < ret.stepIndex;
                        const isCurrent = idx === ret.stepIndex;

                        return (
                          <div
                            key={stepLabel}
                            className="relative z-10 flex flex-col items-center"
                          >
                            <div
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 shadow-xs transition-colors ${
                                isDone
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : isCurrent
                                  ? 'bg-primary border-primary text-white scale-105'
                                  : 'bg-surface border-surface-border text-dark-light'
                              }`}
                            >
                              {isDone ? (
                                <Check size={14} className="stroke-[3]" />
                              ) : (
                                <span className="text-[10px] font-bold">{idx + 1}</span>
                              )}
                            </div>
                            <span
                              className={`text-[9px] sm:text-[10px] font-bold mt-1 text-center max-w-[70px] sm:max-w-[80px] leading-tight ${
                                isCurrent
                                  ? 'text-primary'
                                  : isDone
                                  ? 'text-dark'
                                  : 'text-dark-light'
                              }`}
                            >
                              {stepLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Drop-off Instructions Card (When Approved) */}
                {isApproved && ret.returnTrackingCode && (
                  <div className="m-4 p-3.5 bg-blue-50/70 border border-blue-200 text-xs text-blue-950 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-blue-900">
                        <Truck size={14} className="text-primary" />
                        <span>Return Approved — Action Required: Courier Drop-off</span>
                      </div>
                      <span className="text-[10px] font-bold uppercase text-blue-700 bg-blue-100 px-2 py-0.5">
                        Free Return
                      </span>
                    </div>

                    <p className="text-[11px] text-blue-800 leading-relaxed">
                      Please pack the items in original packaging, write the return tracking code on the parcel, and drop it off at any authorized <strong>{ret.returnCarrier}</strong> location.
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] font-semibold text-blue-900">
                        Return Code:
                      </span>
                      <code className="bg-white px-2 py-0.5 font-mono text-xs font-bold border border-blue-300 text-dark">
                        {ret.returnTrackingCode}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(ret.returnTrackingCode!)}
                        className="text-primary hover:underline text-[11px] font-bold flex items-center gap-0.5"
                      >
                        {copiedCode === ret.returnTrackingCode ? (
                          <>
                            <Check size={12} className="text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Returned Items & Details */}
                <div className="p-4 space-y-3 text-xs bg-surface">
                  <div className="divide-y divide-surface-border">
                    {ret.items.map((it) => (
                      <div
                        key={it.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={it.image}
                            alt={it.title}
                            className="w-11 h-11 object-contain bg-surface-gray border border-surface-border p-0.5 shrink-0"
                          />
                          <div>
                            <span className="font-bold text-xs text-dark block line-clamp-1">
                              {it.title}
                            </span>
                            <span className="text-[11px] text-dark-light block">
                              Qty: {it.quantity} • {formatPrice(it.price)} each
                              {it.color && ` • Color: ${it.color}`}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-dark-light block uppercase font-bold">
                            Refund Value
                          </span>
                          <span className="font-bold text-xs text-primary">
                            {formatPrice(it.price * it.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reason & Comments */}
                  <div className="p-3 bg-surface-gray border border-surface-border text-[11px] space-y-1">
                    <div className="flex items-center gap-1.5 text-dark">
                      <AlertCircle size={13} className="text-primary shrink-0" />
                      <span>
                        <strong>Reason:</strong> {ret.reason}
                      </span>
                    </div>
                    <p className="text-dark-muted pl-4">
                      <strong>Customer Notes:</strong> &ldquo;{ret.comments}&rdquo;
                    </p>
                  </div>

                  {/* Actions & Refund Total */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-surface-border">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-dark">Total Expected Refund:</span>
                      <span className="text-sm font-black text-primary">
                        {formatPrice(ret.refundAmount)}
                      </span>
                      <span className="text-[10px] text-dark-light">
                        (Via{' '}
                        {ret.resolution === 'refund_wallet'
                          ? 'Store Wallet'
                          : ret.resolution === 'replacement'
                          ? 'Product Replacement'
                          : 'Original Payment'}
                        )
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      {(ret as { remoteUuid?: string; rawStatus?: string }).remoteUuid &&
                        ['rejected', 'qc_failed'].includes((ret as { rawStatus?: string }).rawStatus || '') && (
                          <button
                            type="button"
                            onClick={() => handleDisputeRemote((ret as { remoteUuid: string }).remoteUuid, ret.id)}
                            className="sqr-btn-outline !px-2.5 !py-1 text-[11px] font-semibold"
                          >
                            Escalate Dispute
                          </button>
                        )}
                      {!isCompleted && !isCancelled && !(ret as { remoteUuid?: string }).remoteUuid && (
                        <button
                          type="button"
                          onClick={() => handleCancelReturn(ret.id, ret.vendorName)}
                          className="text-xs text-dark-muted hover:text-primary transition-colors flex items-center gap-1"
                        >
                          <Trash2 size={12} />
                          <span>Cancel Request</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
