export type VoucherDiscountType = 'fixed' | 'percentage';
export type VoucherScope = 'vendor' | 'platform';

export interface Voucher {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: VoucherDiscountType;
  discountValue: number; // e.g. 15 for $15, or 10 for 10%
  minSpend: number; // minimum order amount required
  maxDiscount?: number; // max discount cap for percentage vouchers
  scope: VoucherScope;
  vendorId?: string; // set if scope === 'vendor'
  vendorName?: string;
  vendorSlug?: string;
  validUntil: string;
  isCollected?: boolean;
  isUsed?: boolean;
}
