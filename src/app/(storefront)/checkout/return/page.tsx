'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ordersApi, BackendOrderDto } from '@/lib/api/modules/orders.api';
import { useAuthStore } from '@/store/auth-store';
import { formatPrice } from '@/lib/utils';
import Swal from '@/lib/sweetalert';
import {
  loadOnlineGatewayCodes,
  redirectToHostedCheckout,
  startHostedPayment,
} from '@/lib/payments/hosted-payment';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  ShieldAlert,
  ShoppingBag,
  XCircle,
} from 'lucide-react';

type ReturnOutcome = 'success' | 'failed' | 'cancelled' | 'disputed' | 'pending';

interface OutcomeCopy {
  title: string;
  message: string;
  icon: React.ElementType;
  iconClass: string;
  labelClass: string;
  label: string;
}

const OUTCOMES: Record<ReturnOutcome, OutcomeCopy> = {
  success: {
    title: 'Payment Successful',
    message:
      'Your payment was confirmed by the provider. The order is now with the vendor and you can follow it from your account.',
    icon: CheckCircle2,
    iconClass: 'bg-emerald-100 text-emerald-600',
    labelClass: 'text-emerald-600',
    label: 'Payment Confirmed',
  },
  failed: {
    title: 'Payment Failed',
    message:
      'The provider did not complete this payment. Your order is saved but still unpaid — you can start the payment again below.',
    icon: XCircle,
    iconClass: 'bg-rose-100 text-rose-600',
    labelClass: 'text-rose-600',
    label: 'Payment Not Completed',
  },
  cancelled: {
    title: 'Payment Cancelled',
    message:
      'The payment was cancelled before it completed, so nothing was charged. Your order is saved and you can pay for it whenever you are ready.',
    icon: Ban,
    iconClass: 'bg-amber-100 text-amber-700',
    labelClass: 'text-amber-700',
    label: 'Payment Cancelled',
  },
  disputed: {
    title: 'Payment Under Review',
    message:
      "The provider's confirmation did not match this order's amount, so the payment was not settled. Our team will review it before the order is processed.",
    icon: ShieldAlert,
    iconClass: 'bg-amber-100 text-amber-700',
    labelClass: 'text-amber-700',
    label: 'Awaiting Review',
  },
  pending: {
    title: 'Payment Pending',
    message:
      "We have not received the provider's confirmation yet. If money left your account, the order will settle shortly — check the order in your account, or start the payment again.",
    icon: Clock,
    iconClass: 'bg-sky-100 text-sky-600',
    labelClass: 'text-sky-600',
    label: 'Awaiting Confirmation',
  },
};

function resolveOutcome(raw: string | null): ReturnOutcome {
  switch ((raw || '').toLowerCase()) {
    case 'success':
    case 'paid':
      return 'success';
    case 'failed':
    case 'fail':
      return 'failed';
    case 'cancelled':
    case 'canceled':
    case 'cancel':
      return 'cancelled';
    case 'disputed':
      return 'disputed';
    default:
      return 'pending';
  }
}

function CheckoutReturnResult() {
  const searchParams = useSearchParams();
  const token = useAuthStore((state) => state.token);

  const statusParam = searchParams.get('status');
  const orderNumber = searchParams.get('order');

  const outcome = resolveOutcome(statusParam);
  const copy = OUTCOMES[outcome];
  const Icon = copy.icon;

  const [order, setOrder] = React.useState<BackendOrderDto | null>(null);
  const [groupPending, setGroupPending] = React.useState<BackendOrderDto[]>([]);
  const [onlineCodes, setOnlineCodes] = React.useState<Set<string>>(new Set());
  const [busyUuid, setBusyUuid] = React.useState<string | null>(null);

  React.useEffect(() => {
    loadOnlineGatewayCodes().then(setOnlineCodes);
  }, []);

  React.useEffect(() => {
    if (!token || !orderNumber) return;

    let active = true;
    ordersApi
      .show(token, orderNumber)
      .then((res) => {
        if (active) setOrder(res.data ?? null);
      })
      .catch(() => {
        // The result is still shown from the query string if the order cannot be fetched.
      });

    return () => {
      active = false;
    };
  }, [token, orderNumber]);

  const groupId = order?.group_id || null;
  const currentUuid = order?.uuid || null;

  // A multi-vendor checkout creates one order per vendor, and each vendor's order
  // is paid separately; the ones this browser has not paid yet are listed below.
  React.useEffect(() => {
    if (!token || !groupId) {
      setGroupPending([]);
      return;
    }

    let active = true;
    ordersApi
      .list(token, 1)
      .then((res) => {
        if (!active) return;
        const pending = (res.data || []).filter(
          (candidate) =>
            candidate.group_id === groupId &&
            candidate.uuid !== currentUuid &&
            candidate.payment_status === 'pending' &&
            onlineCodes.has(candidate.payment_method)
        );
        setGroupPending(pending);
      })
      .catch(() => {
        if (active) setGroupPending([]);
      });

    return () => {
      active = false;
    };
  }, [token, groupId, currentUuid, onlineCodes]);

  const payForOrder = async (target: {
    uuid: string;
    order_number: string;
    payment_method: string;
  }) => {
    if (!token) return;

    setBusyUuid(target.uuid);
    try {
      const attempt = await startHostedPayment(token, target, target.payment_method);

      if (attempt.redirectUrl) {
        redirectToHostedCheckout(attempt.redirectUrl);
        return;
      }

      await Swal.fire({
        icon: 'error',
        title: 'Payment could not start',
        text: attempt.error || 'Please try again in a moment.',
        confirmButtonColor: '#d8373e',
      });
    } finally {
      setBusyUuid(null);
    }
  };

  const canRetry =
    Boolean(token) &&
    Boolean(order) &&
    order?.payment_status === 'pending' &&
    onlineCodes.has(order?.payment_method || '');

  return (
    <div className="bg-surface-gray pb-16 min-h-[60vh]">
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <Link href="/checkout" className="hover:text-primary transition-colors">
              Checkout
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">Payment Result</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-10 max-w-xl">
        <div className="bg-surface p-8 sm:p-12 border border-surface-border shadow-sm text-center space-y-5">
          <div
            className={`w-16 h-16 mx-auto flex items-center justify-center rounded-full ${copy.iconClass}`}
          >
            <Icon size={36} />
          </div>

          <span className={`text-xs font-bold uppercase tracking-widest block ${copy.labelClass}`}>
            {copy.label}
          </span>
          <h1 className="text-2xl font-extrabold text-dark uppercase">{copy.title}</h1>

          <p className="text-xs text-dark-light leading-relaxed">{copy.message}</p>

          {(orderNumber || order) && (
            <div className="p-4 bg-surface-gray border border-surface-border text-xs text-left space-y-2">
              <div className="flex justify-between gap-3">
                <span className="text-dark-light">Order:</span>
                <span className="font-mono font-bold text-dark">
                  {order?.order_number || orderNumber}
                </span>
              </div>
              {order && (
                <>
                  <div className="flex justify-between gap-3">
                    <span className="text-dark-light">Order Status:</span>
                    <span className="font-semibold text-dark capitalize">
                      {(order.status || '').replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-dark-light">Payment Status:</span>
                    <span className="font-semibold text-dark capitalize">
                      {order.payment_status || 'pending'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-surface-border pt-2">
                    <span className="text-dark-light">Order Total:</span>
                    <span className="font-bold text-primary">
                      {formatPrice(Number(order.total_amount || 0))}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {groupPending.length > 0 && (
            <div className="p-4 bg-surface border border-surface-border text-xs text-left space-y-3">
              <div className="flex items-center gap-2">
                <ShoppingBag size={14} className="text-primary shrink-0" />
                <strong className="text-dark">Also in this checkout</strong>
              </div>
              <p className="text-[11px] text-dark-light leading-relaxed">
                Each vendor&apos;s order is paid separately. These are still unpaid:
              </p>
              {groupPending.map((pending) => (
                <div
                  key={pending.uuid}
                  className="flex items-center justify-between gap-3 border-t border-surface-border pt-2"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-dark block truncate">
                      {pending.order_number}
                    </span>
                    <span className="text-[11px] text-dark-light block truncate capitalize">
                      {pending.vendor?.shop_name || pending.payment_method}
                    </span>
                  </div>
                  <span className="font-bold text-dark whitespace-nowrap">
                    {formatPrice(Number(pending.total_amount || 0))}
                  </span>
                  <button
                    type="button"
                    disabled={busyUuid === pending.uuid}
                    onClick={() =>
                      payForOrder({
                        uuid: pending.uuid,
                        order_number: pending.order_number,
                        payment_method: pending.payment_method,
                      })
                    }
                    className="sqr-btn !px-3 !py-1 text-[10px] whitespace-nowrap disabled:opacity-60"
                  >
                    {busyUuid === pending.uuid ? 'Starting…' : 'Pay Now'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {outcome !== 'success' && (
            <div className="flex items-start gap-2 text-[11px] text-dark-light text-left bg-primary-light/30 border border-primary/20 p-3">
              <AlertCircle size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                Nothing is charged unless the payment succeeds. You can open the order from your
                account and pay for it at any time.
              </span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            {canRetry ? (
              <button
                type="button"
                disabled={busyUuid === order?.uuid}
                onClick={() =>
                  order &&
                  payForOrder({
                    uuid: order.uuid,
                    order_number: order.order_number,
                    payment_method: order.payment_method,
                  })
                }
                className="sqr-btn flex-1 text-center py-2.5 disabled:opacity-60"
              >
                {busyUuid === order?.uuid ? 'Starting payment…' : 'Try Payment Again'}
              </button>
            ) : (
              <Link href="/my-account" className="sqr-btn flex-1 text-center py-2.5">
                {orderNumber ? 'View This Order' : 'Go to My Account'}
              </Link>
            )}
            <Link href="/my-account" className="sqr-btn-outline flex-1 text-center py-2.5">
              My Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutReturnPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container mx-auto px-4 py-20 text-center text-xs text-dark-light">
          Checking your payment status...
        </div>
      }
    >
      <CheckoutReturnResult />
    </React.Suspense>
  );
}
