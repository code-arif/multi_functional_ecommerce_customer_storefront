import { paymentsApi } from '@/lib/api/modules/payments.api';
import { checkoutApi } from '@/lib/api/modules/checkout.api';

export interface HostedPaymentAttempt {
  orderUuid: string;
  orderNumber: string;
  /** Provider checkout page the browser must be sent to; null when it could not start. */
  redirectUrl: string | null;
  error: string | null;
}

/**
 * Start (or resume) the payment for one order.
 *
 * The backend reuses a live pending hosted session rather than creating a second
 * one, so calling this again for an unpaid order is the retry path. It never
 * throws: a failure is reported in `error` so a multi-order checkout can carry on
 * with the orders that did start.
 */
export async function startHostedPayment(
  token: string,
  order: { uuid: string; order_number: string },
  paymentMethod: string
): Promise<HostedPaymentAttempt> {
  try {
    const initiated = await paymentsApi.process(token, {
      order_uuid: order.uuid,
      payment_method: paymentMethod,
    });
    const redirectUrl = initiated.data?.redirect_url ?? null;

    return {
      orderUuid: order.uuid,
      orderNumber: order.order_number,
      redirectUrl,
      error: redirectUrl ? null : 'The payment provider did not return a checkout page.',
    };
  } catch (error) {
    return {
      orderUuid: order.uuid,
      orderNumber: order.order_number,
      redirectUrl: null,
      error: error instanceof Error ? error.message : 'Could not start the online payment.',
    };
  }
}

export function redirectToHostedCheckout(url: string): void {
  window.location.assign(url);
}

/**
 * Gateway codes that must be completed on the provider's own page.
 *
 * Used to decide whether an unpaid order can be paid again from the UI, without
 * guessing from the method name.
 */
export async function loadOnlineGatewayCodes(): Promise<Set<string>> {
  try {
    const res = await checkoutApi.getPaymentGateways();
    return new Set(
      (res.data || []).filter((gateway) => gateway.requires_online_action).map((gateway) => gateway.code)
    );
  } catch {
    return new Set<string>();
  }
}
