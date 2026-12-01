import { apiClient } from '../client';
import { ApiSuccessResponse } from '@/types/auth';
import { PublicPaymentGatewayDto } from '@/types/payment';

export interface CustomerAddressDto {
  uuid: string;
  label: string;
  recipient_name: string;
  phone: string;
  email?: string | null;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state?: string | null;
  postal_code?: string | null;
  country: string;
  is_default: boolean;
}

export interface CheckoutPreviewRequest {
  address_uuid?: string;
  shipping_address?: {
    recipient_name?: string;
    phone?: string;
    email?: string;
    address_line1?: string;
    address_line2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  shipping_method?: 'standard' | 'express' | string;
  shipping_rate_uuid?: string;
  payment_method?: string;
}

export interface CheckoutPreviewDto {
  items_by_vendor: Array<{
    vendor_id: number;
    vendor_name: string;
    subtotal: number;
    shipping_cost: number;
    tax_amount: number;
    discount: number;
    total: number;
  }>;
  subtotal: number;
  shipping_total: number;
  tax_total: number;
  discount_total: number;
  payment_fee: number;
  grand_total: number;
  coupon_code: string | null;
  tax_rate: number;
  item_count: number;
  payment_method: string;
  available_payment_methods: PublicPaymentGatewayDto[];
}

export interface CheckoutProcessRequest extends CheckoutPreviewRequest {
  billing_address?: Record<string, unknown> | string;
  notes?: string;
  idempotency_key?: string;
}

export interface CheckoutOrderSummaryDto {
  uuid: string;
  order_number: string;
  group_id: string;
  status: string;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  shipping_charge: number;
  tax_amount: number;
  payment_fee: number;
  discount_amount: number;
  total: number;
  tracking_token: string;
  created_at?: string;
}

export interface CheckoutProcessResponseDto {
  group_id: string;
  payment_method: string;
  payment_status: string;
  idempotent_replay: boolean;
  orders: CheckoutOrderSummaryDto[];
  message: string;
}

export const checkoutApi = {
  getPaymentGateways(
    amount?: number,
    currency?: string
  ): Promise<ApiSuccessResponse<PublicPaymentGatewayDto[]>> {
    const query = new URLSearchParams();
    if (amount !== undefined && !Number.isNaN(amount)) query.set('amount', String(amount));
    if (currency) query.set('currency', currency);
    const qs = query.toString();
    return apiClient<ApiSuccessResponse<PublicPaymentGatewayDto[]>>(
      `payments/gateways${qs ? `?${qs}` : ''}`,
      { method: 'GET' }
    );
  },

  preview(
    token: string,
    payload: CheckoutPreviewRequest
  ): Promise<ApiSuccessResponse<CheckoutPreviewDto>> {
    return apiClient<ApiSuccessResponse<CheckoutPreviewDto>>('checkout/preview', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  process(
    token: string,
    payload: CheckoutProcessRequest,
    idempotencyKey?: string
  ): Promise<ApiSuccessResponse<CheckoutProcessResponseDto>> {
    return apiClient<ApiSuccessResponse<CheckoutProcessResponseDto>>('checkout', {
      method: 'POST',
      token,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
      body: JSON.stringify(payload),
    });
  },

  listAddresses(token: string): Promise<ApiSuccessResponse<CustomerAddressDto[]>> {
    return apiClient<ApiSuccessResponse<CustomerAddressDto[]>>('addresses', {
      method: 'GET',
      token,
    });
  },

  createAddress(
    token: string,
    payload: Omit<CustomerAddressDto, 'uuid' | 'email'> & { email?: string }
  ): Promise<ApiSuccessResponse<CustomerAddressDto>> {
    return apiClient<ApiSuccessResponse<CustomerAddressDto>>('addresses', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },
};
