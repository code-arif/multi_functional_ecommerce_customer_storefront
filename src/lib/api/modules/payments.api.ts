import { apiClient } from '../client';
import { ApiSuccessResponse } from '@/types/auth';

export interface PaymentProcessDto {
  uuid: string;
  order_uuid: string | null;
  transaction_id: string | null;
  payment_method: string;
  payment_status: string;
  amount: number;
  fee: number;
  net: number;
  currency: string;
  gateway: string | null;
  paid_at: string | null;
  /** Hosted gateways answer with the provider page the customer must be sent to. */
  redirect_url: string | null;
  session_key: string | null;
  provider_status: string | null;
  created_at?: string;
}

export const paymentsApi = {
  /**
   * Create (or reuse) a payment for an order.
   *
   * Returns the payment resource; for a hosted gateway `data.redirect_url` is
   * the provider's checkout page. For an inline driver the payment is already
   * attempted and `payment_status` carries the outcome.
   */
  process(
    token: string,
    payload: { order_uuid: string; payment_method: string }
  ): Promise<ApiSuccessResponse<PaymentProcessDto>> {
    return apiClient<ApiSuccessResponse<PaymentProcessDto>>('payments/process', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },
};
