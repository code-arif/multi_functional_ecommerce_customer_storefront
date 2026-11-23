'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  CreditCard,
  Truck,
  Building,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Lock,
  Smartphone,
  Info,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { formatPrice, cn } from '@/lib/utils';
import { PaymentGatewayType, PaymentDetails } from '@/types/payment';
import { notifyAlert } from '@/lib/sweetalert';

interface PaymentGatewaySelectorProps {
  grandTotal: number;
  selectedMethod: PaymentGatewayType;
  onMethodChange: (method: PaymentGatewayType) => void;
  paymentDetails: PaymentDetails;
  onDetailsChange: (details: PaymentDetails) => void;
}

const EMI_BANKS = [
  { id: 'city', name: 'The City Bank (CityGem / Amex / Visa)', minAmount: 50 },
  { id: 'brac', name: 'BRAC Bank Limited', minAmount: 50 },
  { id: 'scb', name: 'Standard Chartered Bank', minAmount: 100 },
  { id: 'ebl', name: 'Eastern Bank Limited (EBL)', minAmount: 50 },
  { id: 'dbbl', name: 'Dutch-Bangla Bank (DBBL Nexus / Visa)', minAmount: 50 },
];

export const PaymentGatewaySelector: React.FC<PaymentGatewaySelectorProps> = ({
  grandTotal,
  selectedMethod,
  onMethodChange,
  paymentDetails,
  onDetailsChange,
}) => {
  // Mobile Wallet State
  const [walletPhone, setWalletPhone] = React.useState(paymentDetails.walletNumber || '01712345678');
  const [isOtpSent, setIsOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState('');

  // Card State
  const [cardName, setCardName] = React.useState(paymentDetails.cardName || 'Alex Thorne');
  const [cardNumber, setCardNumber] = React.useState(paymentDetails.cardNumber || '4444 8291 9301 2841');
  const [cardExpiry, setCardExpiry] = React.useState(paymentDetails.cardExpiry || '08/28');
  const [cardCvv, setCardCvv] = React.useState(paymentDetails.cardCvv || '382');
  const [saveCard, setSaveCard] = React.useState(paymentDetails.saveCard ?? true);

  // EMI State
  const [selectedEmiBank, setSelectedEmiBank] = React.useState(
    paymentDetails.emiBank || EMI_BANKS[0].name
  );
  const [emiTenure, setEmiTenure] = React.useState<number>(paymentDetails.emiTenureMonths || 6);

  const calculateMonthlyEmi = (months: number) => {
    return Math.round((grandTotal / months) * 100) / 100;
  };

  const handleSendOtp = (gateway: string) => {
    if (!walletPhone || walletPhone.length < 11) {
      notifyAlert({
        title: 'Invalid Account Number',
        text: `Please enter a valid 11-digit ${gateway} mobile number.`,
        icon: 'warning',
      });
      return;
    }

    setIsOtpSent(true);
    notifyAlert({
      title: `${gateway} Verification Code Sent!`,
      text: `A 6-digit OTP has been sent to ${walletPhone}. (For testing, enter 123456).`,
      icon: 'info',
      timer: 3500,
    });
  };

  // Sync internal details to parent whenever state changes
  React.useEffect(() => {
    onDetailsChange({
      method: selectedMethod,
      walletNumber: walletPhone,
      cardName,
      cardNumber,
      cardExpiry,
      cardCvv,
      saveCard,
      emiBank: selectedEmiBank,
      emiTenureMonths: emiTenure,
      emiMonthlyAmount: calculateMonthlyEmi(emiTenure),
    });
  }, [
    selectedMethod,
    walletPhone,
    cardName,
    cardNumber,
    cardExpiry,
    cardCvv,
    saveCard,
    selectedEmiBank,
    emiTenure,
  ]);

  return (
    <div className="space-y-4 pt-4 border-t border-surface-border">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xs uppercase tracking-wider text-dark flex items-center gap-1.5">
          <CreditCard size={15} className="text-primary" />
          <span>Select Payment Gateway</span>
        </h3>
        <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-2xs font-semibold flex items-center gap-1">
          <Lock size={10} />
          <span>100% Escrow Protected</span>
        </span>
      </div>

      {/* Gateway Radio Options Grid */}
      <div className="space-y-2.5 text-xs">
        {/* 1. bKash (বিকাশ) Online Payment */}
        <div
          className={cn(
            'border transition-all overflow-hidden rounded-xs',
            selectedMethod === 'bkash'
              ? 'border-[#E2136E] bg-surface shadow-xs'
              : 'border-surface-border bg-surface hover:border-surface-border/80'
          )}
        >
          <label className="flex items-center justify-between p-3.5 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="payment_gateway"
                value="bkash"
                checked={selectedMethod === 'bkash'}
                onChange={() => onMethodChange('bkash')}
                className="accent-[#E2136E] w-4 h-4"
              />
              <div className="flex items-center gap-2.5">
                {/* bKash Icon Badge */}
                <div className="w-8 h-8 rounded-full bg-[#E2136E] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  ৳
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-dark text-xs">bKash Online Payment</span>
                    <span className="text-[9px] bg-[#E2136E]/10 text-[#E2136E] border border-[#E2136E]/20 font-bold px-1.5 py-0.2 rounded-2xs">
                      5% Cashback
                    </span>
                  </div>
                  <span className="text-[11px] text-dark-light block">
                    Instant automated checkout via bKash mobile account
                  </span>
                </div>
              </div>
            </div>

            <span className="text-[11px] font-bold text-[#E2136E] hidden sm:block">
              Fast & Secure
            </span>
          </label>

          {/* bKash Expanded Input Form */}
          {selectedMethod === 'bkash' && (
            <div className="p-4 bg-[#E2136E]/5 border-t border-[#E2136E]/20 space-y-3 animate-fadeIn text-xs">
              <div className="p-2.5 bg-white border border-[#E2136E]/20 flex items-center justify-between gap-2">
                <span className="text-[11px] text-dark-muted">
                  You will be paying <strong className="text-[#E2136E]">{formatPrice(grandTotal)}</strong> securely.
                </span>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
                  Zero Gateway Fee
                </span>
              </div>

              <div>
                <label className="block font-bold text-[10px] uppercase text-dark mb-1">
                  bKash Account Number *
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="tel"
                      value={walletPhone}
                      onChange={(e) => setWalletPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full h-9 px-3 border border-surface-border bg-white text-xs text-dark focus:border-[#E2136E] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendOtp('bKash')}
                    className="px-3 py-1 bg-[#E2136E] hover:bg-[#c70f60] text-white text-xs font-bold transition-colors shrink-0 rounded-none shadow-2xs"
                  >
                    {isOtpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                </div>
              </div>

              {isOtpSent && (
                <div className="space-y-1 animate-fadeIn">
                  <label className="block font-bold text-[10px] uppercase text-dark">
                    Enter 6-Digit OTP *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter OTP (e.g. 123456)"
                    className="w-full h-9 px-3 border border-surface-border bg-white text-xs text-dark tracking-widest font-mono focus:border-[#E2136E] focus:outline-none"
                  />
                  <span className="text-[10px] text-dark-light">
                    Enter the code sent to your mobile phone to authorize the transaction.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. Nagad (নগদ) Mobile Payment */}
        <div
          className={cn(
            'border transition-all overflow-hidden rounded-xs',
            selectedMethod === 'nagad'
              ? 'border-[#F7941D] bg-surface shadow-xs'
              : 'border-surface-border bg-surface hover:border-surface-border/80'
          )}
        >
          <label className="flex items-center justify-between p-3.5 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="payment_gateway"
                value="nagad"
                checked={selectedMethod === 'nagad'}
                onChange={() => onMethodChange('nagad')}
                className="accent-[#F7941D] w-4 h-4"
              />
              <div className="flex items-center gap-2.5">
                {/* Nagad Icon Badge */}
                <div className="w-8 h-8 rounded-full bg-[#F7941D] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  ন
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-dark text-xs">Nagad (নগদ) Payment</span>
                    <span className="text-[9px] bg-[#F7941D]/10 text-[#F7941D] border border-[#F7941D]/20 font-bold px-1.5 py-0.2 rounded-2xs">
                      Instant
                    </span>
                  </div>
                  <span className="text-[11px] text-dark-light block">
                    Govt. Post Office digital mobile financial service
                  </span>
                </div>
              </div>
            </div>

            <span className="text-[11px] font-bold text-[#F7941D] hidden sm:block">
              0% Charge
            </span>
          </label>

          {/* Nagad Expanded Form */}
          {selectedMethod === 'nagad' && (
            <div className="p-4 bg-[#F7941D]/5 border-t border-[#F7941D]/20 space-y-3 animate-fadeIn text-xs">
              <div>
                <label className="block font-bold text-[10px] uppercase text-dark mb-1">
                  Nagad Account Number *
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={walletPhone}
                    onChange={(e) => setWalletPhone(e.target.value)}
                    placeholder="018XXXXXXXX"
                    className="w-full h-9 px-3 border border-surface-border bg-white text-xs text-dark focus:border-[#F7941D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendOtp('Nagad')}
                    className="px-3 py-1 bg-[#F7941D] hover:bg-[#e08316] text-white text-xs font-bold transition-colors shrink-0 rounded-none shadow-2xs"
                  >
                    Verify
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Debit / Credit Cards (Visa, MasterCard, Amex, NexusPay) */}
        <div
          className={cn(
            'border transition-all overflow-hidden rounded-xs',
            selectedMethod === 'card'
              ? 'border-primary bg-surface shadow-xs'
              : 'border-surface-border bg-surface hover:border-surface-border/80'
          )}
        >
          <label className="flex items-center justify-between p-3.5 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="payment_gateway"
                value="card"
                checked={selectedMethod === 'card'}
                onChange={() => onMethodChange('card')}
                className="accent-primary w-4 h-4"
              />
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-surface-gray border border-surface-border text-primary flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  <CreditCard size={15} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-dark text-xs">Credit or Debit Card</span>
                    <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-200 font-bold px-1.5 py-0.2 rounded-2xs">
                      Visa / MC / Amex
                    </span>
                  </div>
                  <span className="text-[11px] text-dark-light block">
                    Local & International bank cards via 256-Bit SSL gateway
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 opacity-80 hidden sm:flex">
              <span className="text-[9px] font-black tracking-wider text-blue-800 bg-blue-100 px-1 py-0.5 rounded">VISA</span>
              <span className="text-[9px] font-black tracking-wider text-orange-800 bg-orange-100 px-1 py-0.5 rounded">MC</span>
              <span className="text-[9px] font-black tracking-wider text-indigo-800 bg-indigo-100 px-1 py-0.5 rounded">AMEX</span>
            </div>
          </label>

          {/* Card Input Form */}
          {selectedMethod === 'card' && (
            <div className="p-4 bg-surface-gray/50 border-t border-surface-border space-y-3 animate-fadeIn text-xs">
              <div>
                <label className="block font-bold text-[10px] uppercase text-dark-light mb-1">
                  Name on Card *
                </label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="e.g. Alex Thorne"
                  className="w-full h-9 px-3 border border-surface-border bg-white text-xs text-dark focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[10px] uppercase text-dark-light mb-1">
                  Card Number *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4444 8291 9301 2841"
                    className="w-full h-9 px-3 pr-10 border border-surface-border bg-white text-xs text-dark font-mono focus:border-primary focus:outline-none"
                  />
                  <CreditCard size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-light" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[10px] uppercase text-dark-light mb-1">
                    Expiration Date *
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM / YY"
                    className="w-full h-9 px-3 border border-surface-border bg-white text-xs text-dark font-mono focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[10px] uppercase text-dark-light mb-1">
                    Security Code (CVV) *
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    placeholder="123"
                    className="w-full h-9 px-3 border border-surface-border bg-white text-xs text-dark font-mono focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 pt-1 text-[11px] text-dark-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveCard}
                  onChange={(e) => setSaveCard(e.target.checked)}
                  className="accent-primary"
                />
                <span>Save card securely for 1-click checkout (PCI-DSS tokenized)</span>
              </label>
            </div>
          )}
        </div>

        {/* 4. Cash on Delivery (COD) */}
        <div
          className={cn(
            'border transition-all overflow-hidden rounded-xs',
            selectedMethod === 'cod'
              ? 'border-emerald-600 bg-surface shadow-xs'
              : 'border-surface-border bg-surface hover:border-surface-border/80'
          )}
        >
          <label className="flex items-center justify-between p-3.5 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="payment_gateway"
                value="cod"
                checked={selectedMethod === 'cod'}
                onChange={() => onMethodChange('cod')}
                className="accent-emerald-600 w-4 h-4"
              />
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  <Truck size={15} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-dark text-xs">Cash on Delivery (COD)</span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-1.5 py-0.2 rounded-2xs">
                      Popular
                    </span>
                  </div>
                  <span className="text-[11px] text-dark-light block">
                    Pay in cash when our courier rider delivers your package at your door
                  </span>
                </div>
              </div>
            </div>

            <span className="text-[11px] font-bold text-emerald-700 hidden sm:block">
              Pay at Doorstep
            </span>
          </label>

          {/* COD Notice */}
          {selectedMethod === 'cod' && (
            <div className="p-3 bg-emerald-50/60 border-t border-emerald-200 text-xs text-dark-muted space-y-1 animate-fadeIn">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-[11px]">
                <CheckCircle2 size={13} />
                <span>Zero Advance Payment Required</span>
              </div>
              <p className="text-[11px] text-dark-light">
                Please keep exact cash amount (<strong>{formatPrice(grandTotal)}</strong>) ready at delivery to help our courier rider complete your handover quickly.
              </p>
            </div>
          )}
        </div>

        {/* 5. 0% EMI Installments (Daraz Style) */}
        <div
          className={cn(
            'border transition-all overflow-hidden rounded-xs',
            selectedMethod === 'emi'
              ? 'border-indigo-600 bg-surface shadow-xs'
              : 'border-surface-border bg-surface hover:border-surface-border/80'
          )}
        >
          <label className="flex items-center justify-between p-3.5 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="payment_gateway"
                value="emi"
                checked={selectedMethod === 'emi'}
                onChange={() => onMethodChange('emi')}
                className="accent-indigo-600 w-4 h-4"
              />
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  <Calendar size={15} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-dark text-xs">0% Interest EMI</span>
                    <span className="text-[9px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.2 rounded-2xs">
                      Up to 12 Mos
                    </span>
                  </div>
                  <span className="text-[11px] text-dark-light block">
                    Split payment with major Bangladeshi credit cards with zero markup
                  </span>
                </div>
              </div>
            </div>

            <span className="text-[11px] font-bold text-indigo-700 hidden sm:block">
              {formatPrice(calculateMonthlyEmi(6))}/mo
            </span>
          </label>

          {/* EMI Configuration Panel */}
          {selectedMethod === 'emi' && (
            <div className="p-4 bg-indigo-50/50 border-t border-indigo-200 space-y-3.5 animate-fadeIn text-xs">
              <div>
                <label className="block font-bold text-[10px] uppercase text-dark mb-1">
                  Select Participating Bank *
                </label>
                <select
                  value={selectedEmiBank}
                  onChange={(e) => setSelectedEmiBank(e.target.value)}
                  className="w-full h-9 px-3 border border-surface-border bg-white text-xs text-dark focus:border-indigo-600 focus:outline-none"
                >
                  {EMI_BANKS.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} (0% Interest)
                    </option>
                  ))}
                </select>
              </div>

              {/* Tenure Selection Pills */}
              <div>
                <label className="block font-bold text-[10px] uppercase text-dark mb-1.5">
                  Select Installment Tenure *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[3, 6, 9, 12].map((months) => {
                    const monthly = calculateMonthlyEmi(months);
                    const isSelected = emiTenure === months;

                    return (
                      <button
                        type="button"
                        key={months}
                        onClick={() => setEmiTenure(months)}
                        className={cn(
                          'p-2.5 border rounded-2xs text-center transition-all',
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold'
                            : 'bg-white border-surface-border text-dark hover:border-indigo-400'
                        )}
                      >
                        <span className="text-xs block font-bold">
                          {months} Months
                        </span>
                        <span
                          className={cn(
                            'text-[10px] block mt-0.5',
                            isSelected ? 'text-indigo-100' : 'text-primary font-bold'
                          )}
                        >
                          {formatPrice(monthly)} / mo
                        </span>
                        <span
                          className={cn(
                            'text-[9px] block uppercase',
                            isSelected ? 'text-indigo-200' : 'text-emerald-700'
                          )}
                        >
                          0% Interest
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 6. Direct Escrow Bank Transfer */}
        <div
          className={cn(
            'border transition-all overflow-hidden rounded-xs',
            selectedMethod === 'bank'
              ? 'border-dark bg-surface shadow-xs'
              : 'border-surface-border bg-surface hover:border-surface-border/80'
          )}
        >
          <label className="flex items-center justify-between p-3.5 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="payment_gateway"
                value="bank"
                checked={selectedMethod === 'bank'}
                onChange={() => onMethodChange('bank')}
                className="accent-dark w-4 h-4"
              />
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-surface-gray border border-surface-border text-dark flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  <Building size={15} />
                </div>
                <div>
                  <span className="font-bold text-dark text-xs block">
                    Escrow Bank Wire Transfer
                  </span>
                  <span className="text-[11px] text-dark-light block">
                    Transfer directly to our marketplace audited bank account
                  </span>
                </div>
              </div>
            </div>
          </label>

          {/* Bank Details */}
          {selectedMethod === 'bank' && (
            <div className="p-4 bg-surface-gray/50 border-t border-surface-border text-xs space-y-2 animate-fadeIn">
              <div className="p-3 bg-white border border-surface-border space-y-1 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-dark-light font-sans">Bank Name:</span>
                  <strong className="text-dark font-bold font-sans">The City Bank PLC</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-light font-sans">Account Title:</span>
                  <strong className="text-dark font-sans">Z-Shop Marketplace Escrow</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-light font-sans">Account Number:</span>
                  <strong className="text-primary font-bold">110-2394-82910-01</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-light font-sans">Routing Number:</span>
                  <strong className="text-dark">225272183</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-light font-sans">Branch:</span>
                  <strong className="text-dark font-sans">Gulshan-2 Corporate Branch, Dhaka</strong>
                </div>
              </div>
              <p className="text-[11px] text-dark-light italic">
                * Please input your Order ID as deposit reference. Orders dispatch immediately after payment validation.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Escrow & Security Trust Ribbon */}
      <div className="p-3 bg-surface-gray border border-surface-border flex items-center justify-between gap-3 text-[11px] text-dark-light">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
          <span>
            Payment is held safely in escrow until you receive and inspect your multi-vendor packages.
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-1 font-mono text-[10px] text-dark font-bold uppercase shrink-0">
          <Lock size={11} className="text-primary" />
          <span>256-Bit SSL</span>
        </div>
      </div>
    </div>
  );
};
