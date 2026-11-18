'use client';

import * as React from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart-store';
import { formatPrice } from '@/lib/utils';
import Swal from '@/lib/sweetalert';
import {
  Home,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Store,
  CreditCard,
  Truck,
  ArrowRight,
  Lock,
} from 'lucide-react';

export default function CheckoutPage() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const {
    items,
    getItemsByVendor,
    getSubtotal,
    getDiscount,
    getShippingTotal,
    getGrandTotal,
    appliedCoupon,
    clearCart,
  } = useCartStore();

  const [shipDifferent, setShipDifferent] = React.useState(false);
  const [paymentMethod, setPaymentMethod] = React.useState<'cash' | 'card' | 'bank' | 'paypal'>('cash');
  const [agreedTerms, setAgreedTerms] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [orderComplete, setOrderComplete] = React.useState<{
    orderId: string;
    total: number;
  } | null>(null);

  const vendorGroups = getItemsByVendor();
  const subtotal = getSubtotal();
  const discount = getDiscount();
  const shipping = getShippingTotal();
  const grandTotal = getGrandTotal();

  if (!mounted) {
    return (
      <div className="bg-surface-gray min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms) {
      Swal.fire({
        icon: 'warning',
        title: 'Terms & Conditions',
        text: 'Please agree to the Terms & Conditions to place your order.',
        confirmButtonColor: '#d8373e',
        confirmButtonText: 'I Understand',
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderComplete({ orderId, total: grandTotal });
      clearCart();
      setIsSubmitting(false);
    }, 1500);
  };

  if (orderComplete) {
    return (
      <div className="bg-surface-gray py-16">
        <div className="container mx-auto px-4 max-w-xl">
          <div className="bg-surface p-8 sm:p-12 border border-surface-border shadow-sm text-center space-y-5">
            <div className="w-16 h-16 mx-auto bg-emerald-100 text-emerald-600 flex items-center justify-center rounded-full">
              <CheckCircle2 size={36} />
            </div>

            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block">
              Order Confirmed & Placed!
            </span>

            <h1 className="text-2xl font-extrabold text-dark uppercase">
              Thank You For Your Order
            </h1>

            <div className="p-4 bg-surface-gray border border-surface-border text-xs text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-dark-light">Order Reference:</span>
                <span className="font-bold text-dark">{orderComplete.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-light">Total Amount Paid:</span>
                <span className="font-bold text-primary">{formatPrice(orderComplete.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-light">Payment Method:</span>
                <span className="font-semibold text-dark capitalize">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-light">Estimated Delivery:</span>
                <span className="font-semibold text-dark">2 - 4 Business Days</span>
              </div>
            </div>

            <p className="text-xs text-dark-light leading-relaxed">
              We have dispatched your order details to the respective marketplace vendors for fulfillment. You will receive tracking numbers via email.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link href="/my-account" className="sqr-btn-outline flex-1 text-center py-2.5">
                View in My Account
              </Link>
              <Link href="/shop" className="sqr-btn flex-1 text-center py-2.5">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-surface-gray py-20">
        <div className="container mx-auto px-4 text-center max-w-md bg-surface p-10 border border-surface-border shadow-sm space-y-4">
          <h2 className="text-lg font-bold uppercase text-dark">Your Cart is Empty</h2>
          <p className="text-xs text-dark-light">
            You must add items to your cart before proceeding to checkout.
          </p>
          <Link href="/shop" className="sqr-btn inline-block">
            Browse Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-gray pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <Link href="/cart" className="hover:text-primary transition-colors">
              Cart
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">Checkout</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Billing & Shipping Forms */}
            <div className="lg:col-span-7 space-y-6">
              {/* Billing Details */}
              <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-4">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Billing Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="John"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Doe"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="john.doe@example.com"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 000-0000"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                    Country / Region *
                  </label>
                  <select
                    required
                    className="w-full h-9 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none cursor-pointer"
                  >
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="GB">United Kingdom</option>
                    <option value="AU">Australia</option>
                  </select>
                </div>

                <div className="text-xs">
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="House number and street name"
                    className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none mb-2"
                  />
                  <input
                    type="text"
                    placeholder="Apartment, suite, unit, etc. (optional)"
                    className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Town / City *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="San Jose"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      State / Province *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="California"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Postal Code / ZIP *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="95112"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                {/* Ship to Different Address Checkbox */}
                <div className="pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-dark cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shipDifferent}
                      onChange={(e) => setShipDifferent(e.target.checked)}
                      className="accent-primary w-4 h-4"
                    />
                    <span>Ship to a different address?</span>
                  </label>
                </div>

                {/* Optional Different Shipping Address Accordion */}
                {shipDifferent && (
                  <div className="pt-4 border-t border-surface-border space-y-4 animate-fadeIn">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-dark">
                      Shipping Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <input
                        type="text"
                        placeholder="Recipient Name"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Recipient Phone"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Shipping Street Address"
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none text-xs"
                    />
                  </div>
                )}

                {/* Order Notes */}
                <div className="pt-2 text-xs">
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                    Order Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Notes about your order, e.g. special instructions for delivery."
                    className="w-full p-3 border border-surface-border focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Order Review & Multi-Vendor Breakdown */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Your Order Review
                </h2>

                {/* Multi-Vendor Items List */}
                <div className="space-y-4">
                  {vendorGroups.map((group) => (
                    <div
                      key={group.vendor.id}
                      className="border border-surface-border p-3.5 bg-surface-gray/50 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-dark border-b border-surface-border pb-1.5">
                        <div className="flex items-center gap-1.5">
                          <Store size={14} className="text-primary" />
                          <span>{group.vendor.name}</span>
                        </div>
                        <span className="text-[11px] text-dark-light font-normal">
                          Shipping: {group.subtotal > 300 ? 'FREE' : formatPrice(group.shippingFee)}
                        </span>
                      </div>

                      <ul className="divide-y divide-surface-border/50">
                        {group.items.map((item) => (
                          <li key={item.id} className="py-2 flex items-center justify-between">
                            <div className="pr-2">
                              <span className="font-semibold text-dark block line-clamp-1">
                                {item.product.title}
                              </span>
                              <span className="text-[11px] text-dark-light">
                                Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                              </span>
                            </div>
                            <span className="font-bold text-dark shrink-0">
                              {formatPrice(item.subtotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Calculation breakdown */}
                <div className="space-y-2 text-xs border-t border-surface-border pt-4">
                  <div className="flex justify-between text-dark-muted">
                    <span>Items Subtotal:</span>
                    <span className="font-semibold text-dark">{formatPrice(subtotal)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Coupon Discount:</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-dark-muted">
                    <span>Combined Shipping (All Vendors):</span>
                    <span className="font-semibold text-dark">
                      {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                    </span>
                  </div>

                  <div className="flex justify-between text-base font-bold text-dark pt-2 border-t border-surface-border">
                    <span>Grand Total:</span>
                    <span className="text-primary text-xl font-black">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-3 pt-4 border-t border-surface-border">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-dark">
                    Payment Method
                  </h3>

                  <div className="space-y-2 text-xs">
                    {/* COD */}
                    <label className="flex items-start gap-2.5 p-3 border border-surface-border cursor-pointer hover:bg-surface-gray transition-colors">
                      <input
                        type="radio"
                        name="payment"
                        value="cash"
                        checked={paymentMethod === 'cash'}
                        onChange={() => setPaymentMethod('cash')}
                        className="accent-primary mt-0.5"
                      />
                      <div>
                        <span className="font-bold text-dark block">Cash on Delivery (COD)</span>
                        <span className="text-[11px] text-dark-light">
                          Pay cash upon receiving products from our courier partner.
                        </span>
                      </div>
                    </label>

                    {/* Credit Card */}
                    <label className="flex items-start gap-2.5 p-3 border border-surface-border cursor-pointer hover:bg-surface-gray transition-colors">
                      <input
                        type="radio"
                        name="payment"
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                        className="accent-primary mt-0.5"
                      />
                      <div className="w-full">
                        <span className="font-bold text-dark flex items-center gap-1.5">
                          <CreditCard size={14} className="text-primary" />
                          <span>Credit / Debit Card</span>
                        </span>
                        {paymentMethod === 'card' && (
                          <div className="mt-2 space-y-2 text-xs animate-fadeIn">
                            <input
                              type="text"
                              placeholder="Card Number (4444 4444 4444 4444)"
                              className="w-full h-8 px-2.5 border border-surface-border bg-surface text-xs focus:outline-none"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="MM / YY"
                                className="h-8 px-2.5 border border-surface-border bg-surface text-xs focus:outline-none"
                              />
                              <input
                                type="text"
                                placeholder="CVC"
                                className="h-8 px-2.5 border border-surface-border bg-surface text-xs focus:outline-none"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </label>

                    {/* Direct Bank Transfer */}
                    <label className="flex items-start gap-2.5 p-3 border border-surface-border cursor-pointer hover:bg-surface-gray transition-colors">
                      <input
                        type="radio"
                        name="payment"
                        value="bank"
                        checked={paymentMethod === 'bank'}
                        onChange={() => setPaymentMethod('bank')}
                        className="accent-primary mt-0.5"
                      />
                      <div>
                        <span className="font-bold text-dark block">Direct Bank Transfer</span>
                        <span className="text-[11px] text-dark-light">
                          Transfer directly into our escrow bank account. Order is shipped upon clearance.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Terms Acceptance */}
                <div className="pt-2">
                  <label className="inline-flex items-start gap-2 text-xs text-dark-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="accent-primary w-4 h-4 mt-0.5"
                    />
                    <span>
                      I have read and agree to the website{' '}
                      <Link href="/terms" className="text-primary underline">
                        Terms and Conditions
                      </Link>{' '}
                      and Privacy Policy.
                    </span>
                  </label>
                </div>

                {/* Submit Place Order Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="sqr-btn w-full py-3.5 text-center flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <Lock size={16} />
                  <span>{isSubmitting ? 'Processing Order...' : 'Place Order Now'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
