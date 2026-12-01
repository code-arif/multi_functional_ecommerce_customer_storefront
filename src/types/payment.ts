export type PaymentGatewayType =
  | 'cod'
  | 'stripe'
  | 'sslcommerz'
  | 'bkash'
  | 'nagad'
  | 'rocket'
  | 'bank_transfer'
  | string;

export interface PublicPaymentGatewayDto {
  uuid: string;
  code: string;
  driver: string;
  name: string;
  category: 'cod' | 'online' | 'manual' | string;
  description: string | null;
  instructions: string | null;
  icon: string | null;
  mode: 'sandbox' | 'live' | string;
  is_default: boolean;
  requires_online_action: boolean;
  fee_type: 'none' | 'fixed' | 'percentage' | string;
  fee_amount: number;
  min_order_amount: number | null;
  max_order_amount: number | null;
  supported_currencies: string[];
  public_config?: Record<string, unknown>;
  settings?: Record<string, unknown>;
  sort_order: number;
  eligible: boolean;
  ineligible_reason: string | null;
  calculated_fee: number;
}

export interface PaymentDetails {
  method: PaymentGatewayType;
  walletNumber?: string;
  transactionId?: string;
  cardName?: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  saveCard?: boolean;
  emiBank?: string;
  emiTenureMonths?: number;
  emiMonthlyAmount?: number;
}
