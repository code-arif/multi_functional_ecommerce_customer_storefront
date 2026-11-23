export type PaymentGatewayType =
  | 'bkash'
  | 'nagad'
  | 'rocket'
  | 'card'
  | 'cod'
  | 'emi'
  | 'bank';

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

export interface EmiBankOption {
  id: string;
  name: string;
  tenures: number[]; // e.g. [3, 6, 9, 12]
  minAmount: number;
  interestRate: number; // 0 for 0% EMI
}
