'use client';

import * as React from 'react';
import {
  Banknote,
  Building,
  CheckCircle2,
  CreditCard,
  Info,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
  AlertCircle,
} from 'lucide-react';
import { formatPrice, cn } from '@/lib/utils';
import {
  PaymentDetails,
  PaymentGatewayType,
  PublicPaymentGatewayDto,
} from '@/types/payment';

interface PaymentGatewaySelectorProps {
  grandTotal: number;
  selectedMethod: PaymentGatewayType;
  onMethodChange: (method: PaymentGatewayType) => void;
  paymentDetails: PaymentDetails;
  onDetailsChange: (details: PaymentDetails) => void;
  gateways?: PublicPaymentGatewayDto[];
  loading?: boolean;
}

function GatewayIcon({ icon, category }: { icon?: string | null; category?: string }) {
  if (icon === 'banknote' || category === 'cod') {
    return <Banknote size={18} />;
  }
  if (icon === 'wallet' || icon === 'zap') {
    return <Smartphone size={18} />;
  }
  if (icon === 'landmark' || category === 'manual') {
    return <Building size={18} />;
  }
  if (icon === 'shield-check') {
    return <ShieldCheck size={18} />;
  }
  return <CreditCard size={18} />;
}

export const PaymentGatewaySelector: React.FC<PaymentGatewaySelectorProps> = ({
  grandTotal,
  selectedMethod,
  onMethodChange,
  paymentDetails,
  onDetailsChange,
  gateways = [],
  loading = false,
}) => {
  React.useEffect(() => {
    onDetailsChange({
      ...paymentDetails,
      method: selectedMethod,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMethod]);

  return (
    <div className="space-y-4 pt-4 border-t border-surface-border">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xs uppercase tracking-wider text-dark flex items-center gap-1.5">
          <CreditCard size={15} className="text-primary" />
          <span>Select Payment Method</span>
        </h3>
        <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-2xs font-semibold flex items-center gap-1">
          <Lock size={10} />
          <span>Verified Checkout</span>
        </span>
      </div>

      {loading ? (
        <div className="p-4 border border-surface-border bg-surface-gray/50 text-xs text-dark-light">
          Loading available payment methods...
        </div>
      ) : gateways.length === 0 ? (
        <div className="p-4 border border-amber-300 bg-amber-50 text-xs text-amber-800 flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>No payment methods are currently active. Please contact support.</span>
        </div>
      ) : (
        <div className="space-y-2.5 text-xs">
          {gateways.map((gw) => {
            const isSelected = selectedMethod === gw.code;
            const disabled = !gw.eligible;
            const bankName = typeof gw.settings?.bank_name === 'string' ? gw.settings.bank_name : '';
            const accountName = typeof gw.settings?.account_name === 'string' ? gw.settings.account_name : '';
            const accountNumber = typeof gw.settings?.account_number === 'string' ? gw.settings.account_number : '';

            return (
              <div
                key={gw.uuid}
                className={cn(
                  'border transition-all overflow-hidden rounded-xs',
                  disabled
                    ? 'border-surface-border bg-surface-gray/50 opacity-60'
                    : isSelected
                    ? 'border-primary bg-surface shadow-xs'
                    : 'border-surface-border bg-surface hover:border-primary/40'
                )}
              >
                <label
                  className={cn(
                    'flex items-center justify-between p-3.5',
                    disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment_gateway"
                      value={gw.code}
                      checked={isSelected}
                      disabled={disabled}
                      onChange={() => !disabled && onMethodChange(gw.code)}
                      className="accent-primary w-4 h-4"
                    />
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                          isSelected ? 'bg-primary text-white' : 'bg-surface-gray text-dark'
                        )}
                      >
                        <GatewayIcon icon={gw.icon} category={gw.category} />
                      </div>
                      <div>
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-bold text-dark text-xs">{gw.name}</span>
                          {gw.is_default && (
                            <span className="text-[9px] bg-primary/10 text-primary border border-primary/20 font-bold px-1.5 py-0.5 rounded-2xs">
                              Recommended
                            </span>
                          )}
                          {gw.calculated_fee > 0 && (
                            <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200 font-semibold px-1.5 py-0.5 rounded-2xs">
                              +{formatPrice(gw.calculated_fee)} Fee
                            </span>
                          )}
                          {disabled && gw.ineligible_reason && (
                            <span className="text-[9px] bg-red-50 text-red-700 border border-red-200 font-semibold px-1.5 py-0.5 rounded-2xs">
                              {gw.ineligible_reason}
                            </span>
                          )}
                        </div>
                        {gw.description && (
                          <span className="text-[11px] text-dark-light block mt-0.5">
                            {gw.description}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] font-semibold text-primary hidden sm:block shrink-0">
                    {gw.category === 'cod' ? 'Pay at Doorstep' : gw.requires_online_action ? 'Online' : 'Manual'}
                  </span>
                </label>

                {isSelected && !disabled && (
                  <div className="p-3.5 bg-surface-gray/70 border-t border-surface-border space-y-2 text-[11px] text-dark-muted">
                    {gw.instructions && (
                      <div className="flex items-start gap-2">
                        {gw.category === 'cod' ? (
                          <Truck size={14} className="text-primary shrink-0 mt-0.5" />
                        ) : (
                          <Info size={14} className="text-primary shrink-0 mt-0.5" />
                        )}
                        <p>{gw.instructions}</p>
                      </div>
                    )}

                    {gw.category === 'cod' && (
                      <div className="flex items-center justify-between pt-1 text-[11px] font-semibold text-dark">
                        <span className="flex items-center gap-1.5 text-emerald-700">
                          <CheckCircle2 size={13} />
                          <span>No advance payment required now</span>
                        </span>
                        <span>Payable on delivery: {formatPrice(grandTotal)}</span>
                      </div>
                    )}

                    {gw.category === 'manual' && (bankName || accountName || accountNumber) && (
                      <div className="p-2.5 bg-surface border border-surface-border space-y-1 text-[11px]">
                        {bankName && (
                          <div>
                            <strong>Bank / Provider:</strong> {bankName}
                          </div>
                        )}
                        {accountName && (
                          <div>
                            <strong>Account Name:</strong> {accountName}
                          </div>
                        )}
                        {accountNumber && (
                          <div>
                            <strong>Account Number:</strong> {accountNumber}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
