'use client';

import * as React from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart-store';
import { formatPrice } from '@/lib/utils';
import Swal from '@/lib/sweetalert';
import { useVoucherStore } from '@/store/voucher-store';
import { useDeliveryStore } from '@/store/delivery-store';
import { useOrderStore } from '@/store/order-store';
import { useAuthStore } from '@/store/auth-store';
import { MarketplaceOrder } from '@/types/order';
import { PaymentGatewayType, PaymentDetails } from '@/types/payment';
import { PaymentGatewaySelector } from '@/components/modules/checkout';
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
  Ticket,
  Tag,
  Check,
  MapPin,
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
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentGatewayType>('bkash');
  const [paymentDetails, setPaymentDetails] = React.useState<PaymentDetails>({
    method: 'bkash',
    walletNumber: '01712345678',
  });
  const [agreedTerms, setAgreedTerms] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [orderComplete, setOrderComplete] = React.useState<{
    orderId: string;
    total: number;
  } | null>(null);

  // Voucher Store Integration
  const {
    vouchers,
    appliedVendorVouchers,
    appliedPlatformVoucherId,
    applyVendorVoucher,
    applyPlatformVoucher,
    calculateVendorDiscount,
    calculatePlatformDiscount,
    getVouchersForVendor,
    getPlatformVouchers,
    isCollected,
    markVouchersAsUsed,
  } = useVoucherStore();

  // Order Store Integration
  const createOrder = useOrderStore((state) => state.createOrder);

  // Delivery Location Sync
  const currentLocation = useDeliveryStore((state) => state.currentLocation);
  const authUser = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [billingFirstName, setBillingFirstName] = React.useState('');
  const [billingLastName, setBillingLastName] = React.useState('');
  const [billingEmail, setBillingEmail] = React.useState('');
  const [billingPhone, setBillingPhone] = React.useState('');

  React.useEffect(() => {
    if (authUser) {
      const parts = (authUser.name || '').trim().split(/\s+/);
      setBillingFirstName((prev) => prev || parts[0] || '');
      setBillingLastName((prev) => prev || parts.slice(1).join(' ') || '');
      setBillingEmail((prev) => prev || authUser.email || '');
      setBillingPhone((prev) => prev || authUser.phone || '');
    }
  }, [authUser]);

  const vendorGroups = getItemsByVendor();
  const subtotal = getSubtotal();
  const cartCouponDiscount = getDiscount();
  const shipping = getShippingTotal();

  // Compute vendor voucher savings per vendor
  const vendorVoucherDiscounts = React.useMemo(() => {
    const discounts: Record<string, number> = {};
    vendorGroups.forEach((group) => {
      discounts[group.vendor.id] = calculateVendorDiscount(group.vendor.id, group.subtotal);
    });
    return discounts;
  }, [vendorGroups, calculateVendorDiscount, appliedVendorVouchers]);

  const totalVendorVoucherDiscount = Object.values(vendorVoucherDiscounts).reduce((a, b) => a + b, 0);
  const platformVoucherDiscount = calculatePlatformDiscount(subtotal);
  const totalCombinedDiscount = cartCouponDiscount + totalVendorVoucherDiscount + platformVoucherDiscount;
  const finalGrandTotal = Math.max(0, subtotal - totalCombinedDiscount + shipping);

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
      const appliedVoucherIds = [
        ...Object.values(appliedVendorVouchers),
        ...(appliedPlatformVoucherId ? [appliedPlatformVoucherId] : []),
      ];
      markVouchersAsUsed(appliedVoucherIds);

      // Create rich multi-vendor order
      const fullCustomerName =
        `${billingFirstName} ${billingLastName}`.trim() || authUser?.name || 'Customer';
      const newOrder: MarketplaceOrder = {
        id: orderId,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        customerName: fullCustomerName,
        customerEmail: billingEmail || authUser?.email || 'guest@example.com',
        customerPhone: billingPhone || authUser?.phone || 'N/A',
        shippingAddress: {
          fullName: fullCustomerName,
          phone: billingPhone || authUser?.phone || 'N/A',
          street: '1234 Tech Blvd, Apt 4B',
          city: currentLocation?.city || 'Dhaka - North',
          region: currentLocation?.region || 'Dhaka',
          zipCode: currentLocation?.zipCode || '1216',
        },
        paymentMethod: (() => {
          switch (paymentMethod) {
            case 'bkash':
              return `bKash Online Payment (${paymentDetails.walletNumber || '017XXXXXXXX'})`;
            case 'nagad':
              return `Nagad Mobile Payment (${paymentDetails.walletNumber || '018XXXXXXXX'})`;
            case 'card':
              return `Credit / Debit Card (${paymentDetails.cardNumber ? '•••• ' + paymentDetails.cardNumber.slice(-4) : 'Visa/MC'})`;
            case 'cod':
              return 'Cash on Delivery (COD)';
            case 'emi':
              return `0% EMI (${paymentDetails.emiTenureMonths || 6} Months - ${paymentDetails.emiBank || 'Bank'})`;
            case 'bank':
              return 'Escrow Bank Wire Transfer';
            default:
              return 'Online Payment';
          }
        })(),
        paymentStatus: paymentMethod === 'cod' ? 'Pending Cash on Delivery' : paymentMethod === 'bank' ? 'Pending Verification' : 'Paid',
        subtotal,
        totalDiscount: totalCombinedDiscount,
        shippingTotal: shipping,
        grandTotal: finalGrandTotal,
        packages: vendorGroups.map((g, idx) => ({
          packageId: `PKG-${orderId}-${idx + 1}`,
          packageNumber: idx + 1,
          totalPackages: vendorGroups.length,
          vendorId: g.vendor.id,
          vendorName: g.vendor.name,
          vendorSlug: g.vendor.slug,
          vendorLogo: g.vendor.logo,
          status: 'Order Placed',
          stepIndex: 0,
          carrierName: 'Steadfast Express',
          trackingNumber: `SF-${Math.floor(100000 + Math.random() * 900000)}-BD`,
          estimatedDeliveryDate: 'In 2-4 business days',
          subtotal: g.subtotal,
          shippingFee: g.shippingFee,
          items: g.items.map((it) => ({
            id: it.id,
            productId: it.product.id,
            title: it.product.title,
            slug: it.product.slug,
            image: it.product.images[0] || '/images/product/1.jpg',
            quantity: it.quantity,
            price: it.unitPrice,
          })),
          checkpoints: [
            {
              title: 'Order Placed & Verified',
              description: 'Order confirmed and routed to seller warehouse for packaging.',
              date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isCompleted: true,
            },
          ],
        })),
      };

      createOrder(newOrder);
      setOrderComplete({ orderId, total: finalGrandTotal });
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
                <span className="font-semibold text-dark">
                  {paymentMethod === 'bkash'
                    ? 'bKash Online Payment'
                    : paymentMethod === 'nagad'
                    ? 'Nagad Mobile Payment'
                    : paymentMethod === 'card'
                    ? 'Credit / Debit Card'
                    : paymentMethod === 'cod'
                    ? 'Cash on Delivery (COD)'
                    : paymentMethod === 'emi'
                    ? '0% EMI Installment'
                    : 'Escrow Bank Wire Transfer'}
                </span>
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
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-border pb-3">
                  <h2 className="text-base font-bold uppercase tracking-wider text-dark">
                    Billing Details
                  </h2>
                  {!isAuthenticated ? (
                    <Link
                      href="/login?redirect=/checkout"
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Already have an account? Sign In →
                    </Link>
                  ) : (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5">
                      Signed in as {authUser?.name}
                    </span>
                  )}
                </div>

                {/* Destination info from Product Page Location Selector */}
                {currentLocation && (
                  <div className="p-2.5 bg-primary-light/40 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-dark gap-2">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-primary shrink-0" />
                      <span>
                        Estimated Shipping Destination: <strong>{currentLocation.city}, {currentLocation.area}</strong> ({currentLocation.region})
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 uppercase self-start sm:self-auto shrink-0">
                      COD Available
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={billingFirstName}
                      onChange={(e) => setBillingFirstName(e.target.value)}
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
                      value={billingLastName}
                      onChange={(e) => setBillingLastName(e.target.value)}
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
                      value={billingEmail}
                      onChange={(e) => setBillingEmail(e.target.value)}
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
                      value={billingPhone}
                      onChange={(e) => setBillingPhone(e.target.value)}
                      placeholder="+880 1712-345678"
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
                  {vendorGroups.map((group) => {
                    const availableForVendor = getVouchersForVendor(group.vendor.id).filter((v) => isCollected(v.id));
                    const selectedVoucherId = appliedVendorVouchers[group.vendor.id] || '';
                    const discountVal = vendorVoucherDiscounts[group.vendor.id] || 0;

                    return (
                      <div
                        key={group.vendor.id}
                        className="border border-surface-border p-3.5 bg-surface-gray/50 space-y-2.5 text-xs"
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

                        {/* Store Voucher Selector for this Vendor */}
                        <div className="pt-2 border-t border-surface-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 text-[11px] text-dark font-semibold">
                            <Ticket size={12} className="text-primary" />
                            <span>Store Voucher:</span>
                          </div>

                          {availableForVendor.length > 0 ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={selectedVoucherId}
                                onChange={(e) => applyVendorVoucher(group.vendor.id, e.target.value || null)}
                                className="text-[11px] h-7 px-2 border border-surface-border bg-surface text-dark font-medium focus:border-primary focus:outline-none"
                              >
                                <option value="">No Store Voucher</option>
                                {availableForVendor.map((v) => (
                                  <option key={v.id} value={v.id}>
                                    {v.code} - {v.discountType === 'fixed' ? `$${v.discountValue} OFF` : `${v.discountValue}% OFF`} (Min ${v.minSpend})
                                  </option>
                                ))}
                              </select>
                              {discountVal > 0 && (
                                <span className="text-[11px] font-bold text-emerald-600 whitespace-nowrap">
                                  -{formatPrice(discountVal)}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-dark-light italic">
                              No store voucher collected
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Calculation breakdown */}
                <div className="space-y-2 text-xs border-t border-surface-border pt-4">
                  <div className="flex justify-between text-dark-muted">
                    <span>Items Subtotal:</span>
                    <span className="font-semibold text-dark">{formatPrice(subtotal)}</span>
                  </div>

                  {cartCouponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Cart Coupon Discount:</span>
                      <span>-{formatPrice(cartCouponDiscount)}</span>
                    </div>
                  )}

                  {totalVendorVoucherDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Store Vouchers Savings:</span>
                      <span>-{formatPrice(totalVendorVoucherDiscount)}</span>
                    </div>
                  )}

                  {platformVoucherDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Platform Voucher Savings:</span>
                      <span>-{formatPrice(platformVoucherDiscount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-dark-muted">
                    <span>Combined Shipping (All Vendors):</span>
                    <span className="font-semibold text-dark">
                      {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                    </span>
                  </div>

                  {/* Platform Voucher Selector */}
                  <div className="py-2 px-3 bg-surface-gray border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 my-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-dark">
                      <Ticket size={13} className="text-primary" />
                      <span>Marketplace Platform Voucher:</span>
                    </div>
                    {getPlatformVouchers().filter((v) => isCollected(v.id)).length > 0 ? (
                      <select
                        value={appliedPlatformVoucherId || ''}
                        onChange={(e) => applyPlatformVoucher(e.target.value || null)}
                        className="text-[11px] h-7 px-2 border border-surface-border bg-surface text-dark font-medium focus:border-primary focus:outline-none"
                      >
                        <option value="">Select Platform Voucher</option>
                        {getPlatformVouchers()
                          .filter((v) => isCollected(v.id))
                          .map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.code} - {v.discountType === 'fixed' ? `$${v.discountValue} OFF` : `${v.discountValue}% OFF`} (Min ${v.minSpend})
                            </option>
                          ))}
                      </select>
                    ) : (
                      <span className="text-[10px] text-dark-light italic">None collected</span>
                    )}
                  </div>

                  <div className="flex justify-between text-base font-bold text-dark pt-2 border-t border-surface-border">
                    <span>Grand Total:</span>
                    <span className="text-primary text-xl font-black">
                      {formatPrice(finalGrandTotal)}
                    </span>
                  </div>
                </div>

                {/* Multi-Gateway Payment Selector (bKash, Nagad, Cards, COD, 0% EMI, Bank Escrow) */}
                <PaymentGatewaySelector
                  grandTotal={finalGrandTotal}
                  selectedMethod={paymentMethod}
                  onMethodChange={setPaymentMethod}
                  paymentDetails={paymentDetails}
                  onDetailsChange={setPaymentDetails}
                />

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
