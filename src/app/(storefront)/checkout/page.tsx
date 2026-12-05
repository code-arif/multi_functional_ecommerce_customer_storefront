'use client';

import * as React from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart-store';
import { formatPrice } from '@/lib/utils';
import Swal from '@/lib/sweetalert';
import { useDeliveryStore } from '@/store/delivery-store';
import { useAuthStore } from '@/store/auth-store';
import {
  checkoutApi,
  CheckoutOrderSummaryDto,
  CheckoutPreviewDto,
  CustomerAddressDto,
} from '@/lib/api/modules/checkout.api';
import { redirectToHostedCheckout, startHostedPayment } from '@/lib/payments/hosted-payment';
import {
  PaymentDetails,
  PaymentGatewayType,
  PublicPaymentGatewayDto,
} from '@/types/payment';
import { PaymentGatewaySelector } from '@/components/modules/checkout';
import {
  Home,
  ChevronRight,
  CheckCircle2,
  Store,
  Truck,
  Lock,
  MapPin,
  Plus,
  LogIn,
} from 'lucide-react';

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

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
    hydrateCart,
  } = useCartStore();

  const currentLocation = useDeliveryStore((state) => state.currentLocation);
  const authUser = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Payment Gateways from Admin Registry (/api/v1/payments/gateways)
  const [gateways, setGateways] = React.useState<PublicPaymentGatewayDto[]>([]);
  const [loadingGateways, setLoadingGateways] = React.useState(true);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentGatewayType>('cod');
  const [paymentDetails, setPaymentDetails] = React.useState<PaymentDetails>({
    method: 'cod',
  });

  // Saved addresses & shipping form state
  const [savedAddresses, setSavedAddresses] = React.useState<CustomerAddressDto[]>([]);
  const [selectedAddressUuid, setSelectedAddressUuid] = React.useState<string>('new');
  const [saveNewAddress, setSaveNewAddress] = React.useState(true);

  const [recipientFirstName, setRecipientFirstName] = React.useState('');
  const [recipientLastName, setRecipientLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [country, setCountry] = React.useState('Bangladesh');
  const [addressLine1, setAddressLine1] = React.useState('');
  const [addressLine2, setAddressLine2] = React.useState('');
  const [city, setCity] = React.useState('');
  const [stateProvince, setStateProvince] = React.useState('');
  const [postalCode, setPostalCode] = React.useState('');
  const [orderNotes, setOrderNotes] = React.useState('');

  const [shippingMethod, setShippingMethod] = React.useState<'standard' | 'express'>('standard');
  const [preview, setPreview] = React.useState<CheckoutPreviewDto | null>(null);
  const [agreedTerms, setAgreedTerms] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [orderComplete, setOrderComplete] = React.useState<{
    orders: CheckoutOrderSummaryDto[];
    groupId: string;
    paymentMethodName: string;
    total: number;
  } | null>(null);

  const idempotencyKeyRef = React.useRef<string>(generateIdempotencyKey());

  React.useEffect(() => {
    if (authUser) {
      const parts = (authUser.name || '').trim().split(/\s+/);
      setRecipientFirstName((prev) => prev || parts[0] || '');
      setRecipientLastName((prev) => prev || parts.slice(1).join(' ') || '');
      setEmail((prev) => prev || authUser.email || '');
      setPhone((prev) => prev || authUser.phone || '');
    }
  }, [authUser]);

  React.useEffect(() => {
    if (currentLocation && !city) {
      setCity(currentLocation.city || '');
      setStateProvince(currentLocation.region || '');
      setPostalCode(currentLocation.zipCode || '');
    }
  }, [currentLocation, city]);

  // Hydrate server cart + saved addresses when logged in
  React.useEffect(() => {
    if (!mounted || !isAuthenticated || !token) return;

    hydrateCart(true);
    checkoutApi
      .listAddresses(token)
      .then((res) => {
        const list = res.data || [];
        setSavedAddresses(list);
        const def = list.find((a) => a.is_default) || list[0];
        if (def) {
          setSelectedAddressUuid(def.uuid);
        }
      })
      .catch(() => {
        // Silently ignore if user has no addresses yet
      });
  }, [mounted, isAuthenticated, token, hydrateCart]);

  const vendorGroups = getItemsByVendor();
  const fallbackSubtotal = getSubtotal();
  const fallbackDiscount = getDiscount();
  const fallbackShipping = getShippingTotal();

  // Fetch active payment gateways dynamically
  React.useEffect(() => {
    if (!mounted) return;
    let active = true;
    setLoadingGateways(true);

    const amountHint = Math.max(0, fallbackSubtotal - fallbackDiscount + fallbackShipping);
    checkoutApi
      .getPaymentGateways(amountHint)
      .then((res) => {
        if (!active) return;
        const list = res.data || [];
        setGateways(list);

        if (list.length > 0) {
          const currentExists = list.some((g) => g.code === paymentMethod && g.eligible);
          if (!currentExists) {
            const preferred =
              list.find((g) => g.is_default && g.eligible) ||
              list.find((g) => g.eligible) ||
              list[0];
            if (preferred) setPaymentMethod(preferred.code);
          }
        }
      })
      .catch(() => {
        if (active) setGateways([]);
      })
      .finally(() => {
        if (active) setLoadingGateways(false);
      });

    return () => {
      active = false;
    };
  }, [mounted, fallbackSubtotal, fallbackDiscount, fallbackShipping, paymentMethod]);

  // Build preview payload
  const buildShippingPayload = React.useCallback(() => {
    const fullName = `${recipientFirstName} ${recipientLastName}`.trim() || authUser?.name || '';
    if (selectedAddressUuid !== 'new') {
      return { address_uuid: selectedAddressUuid };
    }
    return {
      shipping_address: {
        recipient_name: fullName,
        phone,
        email,
        address_line1: addressLine1,
        address_line2: addressLine2,
        city,
        state: stateProvince,
        postal_code: postalCode,
        country,
      },
    };
  }, [
    selectedAddressUuid,
    recipientFirstName,
    recipientLastName,
    authUser?.name,
    phone,
    email,
    addressLine1,
    addressLine2,
    city,
    stateProvince,
    postalCode,
    country,
  ]);

  // Fetch authoritative server preview (shipping, tax, payment fee, grand total)
  React.useEffect(() => {
    if (!mounted || !isAuthenticated || !token || items.length === 0) {
      setPreview(null);
      return;
    }

    const timer = setTimeout(() => {
      checkoutApi
        .preview(token, {
          ...buildShippingPayload(),
          shipping_method: shippingMethod,
          payment_method: paymentMethod,
        })
        .then((res) => {
          setPreview(res.data);
          if (res.data?.available_payment_methods?.length) {
            setGateways(res.data.available_payment_methods);
          }
        })
        .catch(() => {
          // Keep local calculation fallback if preview temporarily fails
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [mounted, isAuthenticated, token, items.length, buildShippingPayload, shippingMethod, paymentMethod]);

  // Regenerate idempotency key when checkout inputs meaningfully change
  React.useEffect(() => {
    idempotencyKeyRef.current = generateIdempotencyKey();
  }, [buildShippingPayload, shippingMethod, paymentMethod, orderNotes, items.length]);

  const displaySubtotal = preview ? preview.subtotal : fallbackSubtotal;
  const displayDiscount = preview ? preview.discount_total : fallbackDiscount;
  const displayShipping = preview
    ? preview.shipping_total
    : shippingMethod === 'express'
    ? fallbackShipping + 30
    : fallbackShipping;
  const displayTax = preview ? preview.tax_total : 0;
  const displayPaymentFee = preview ? preview.payment_fee : 0;
  const displayGrandTotal = preview
    ? preview.grand_total
    : Math.max(0, displaySubtotal - displayDiscount + displayShipping + displayTax + displayPaymentFee);

  const selectedGatewayObj = gateways.find((g) => g.code === paymentMethod);

  if (!mounted) {
    return (
      <div className="bg-surface-gray min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !token) {
      Swal.fire({
        icon: 'info',
        title: 'Sign In Required',
        text: 'Please sign in to your account to complete checkout.',
        confirmButtonColor: '#d8373e',
        confirmButtonText: 'Go to Login',
      });
      return;
    }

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

    if (!selectedGatewayObj || !selectedGatewayObj.eligible) {
      Swal.fire({
        icon: 'warning',
        title: 'Payment Method Unavailable',
        text: selectedGatewayObj?.ineligible_reason || 'Please select an active payment method.',
        confirmButtonColor: '#d8373e',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      let addressPayload = buildShippingPayload();

      if (selectedAddressUuid === 'new') {
        const fullName = `${recipientFirstName} ${recipientLastName}`.trim();
        if (!fullName || !phone.trim() || !addressLine1.trim() || !city.trim()) {
          Swal.fire({
            icon: 'warning',
            title: 'Missing Delivery Information',
            text: 'Please fill in recipient name, phone number, street address, and city.',
            confirmButtonColor: '#d8373e',
          });
          setIsSubmitting(false);
          return;
        }

        if (saveNewAddress) {
          try {
            const saved = await checkoutApi.createAddress(token, {
              label: 'home',
              recipient_name: fullName,
              phone: phone.trim(),
              email: email.trim() || undefined,
              address_line1: addressLine1.trim(),
              address_line2: addressLine2.trim() || undefined,
              city: city.trim(),
              state: stateProvince.trim() || undefined,
              postal_code: postalCode.trim() || undefined,
              country: country || 'Bangladesh',
              is_default: savedAddresses.length === 0,
            });
            if (saved.data?.uuid) {
              addressPayload = { address_uuid: saved.data.uuid };
            }
          } catch {
            // Continue checkout with inline shipping_address snapshot if saving fails
          }
        }
      }

      const response = await checkoutApi.process(
        token,
        {
          ...addressPayload,
          shipping_method: shippingMethod,
          payment_method: paymentMethod,
          notes: orderNotes.trim() || undefined,
        },
        idempotencyKeyRef.current
      );

      const placedOrders = response.data?.orders || [];
      const primaryOrder = placedOrders[0];
      const computedOrderTotal = placedOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

      idempotencyKeyRef.current = generateIdempotencyKey();
      await hydrateCart(true);

      // Hosted gateways (SSLCommerz, cards) collect on the provider's own page, so
      // the orders are created first and every order in the group starts its own
      // provider session. One browser can only follow one redirect, so the first
      // payable order is opened now and the rest are listed on the return page.
      if (selectedGatewayObj.requires_online_action && placedOrders.length > 0) {
        const attempts = await Promise.all(
          placedOrders.map((order) => startHostedPayment(token, order, selectedGatewayObj.code))
        );

        const payable = attempts.filter((attempt) => attempt.redirectUrl);
        const notStarted = attempts.filter((attempt) => !attempt.redirectUrl);

        if (notStarted.length > 0) {
          const detail = notStarted
            .map((attempt) => `${attempt.orderNumber}: ${attempt.error}`)
            .join(' ');

          await Swal.fire({
            icon: 'warning',
            title:
              payable.length > 0
                ? 'Some payments could not be started'
                : 'Order placed, payment not started',
            text: `${detail} The ${
              notStarted.length === 1 ? 'order is' : 'orders are'
            } saved${payable.length > 0 ? '.' : ' — you can pay from My Account.'}`,
            confirmButtonColor: '#d8373e',
          });
        }

        if (payable.length > 0) {
          redirectToHostedCheckout(payable[0].redirectUrl as string);
          return;
        }
      }

      setOrderComplete({
        orders: placedOrders,
        groupId: response.data?.group_id || primaryOrder?.group_id || '',
        paymentMethodName: selectedGatewayObj.name,
        total: computedOrderTotal || displayGrandTotal,
      });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Unable to place your order. Please try again.';
      Swal.fire({
        icon: 'error',
        title: 'Checkout Failed',
        text: msg,
        confirmButtonColor: '#d8373e',
      });
    } finally {
      setIsSubmitting(false);
    }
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
              Order Placed Successfully!
            </span>

            <h1 className="text-2xl font-extrabold text-dark uppercase">
              Thank You For Your Order
            </h1>

            <div className="p-4 bg-surface-gray border border-surface-border text-xs text-left space-y-2">
              {orderComplete.groupId && (
                <div className="flex justify-between">
                  <span className="text-dark-light">Checkout Group:</span>
                  <span className="font-mono font-bold text-dark">{orderComplete.groupId}</span>
                </div>
              )}
              {orderComplete.orders.map((ord) => (
                <div
                  key={ord.order_number}
                  className="flex justify-between items-center border-t border-surface-border/60 pt-2"
                >
                  <div>
                    <span className="font-bold text-dark block">{ord.order_number}</span>
                    <span className="text-[11px] text-dark-light">
                      Tracking: {ord.tracking_token}
                    </span>
                  </div>
                  <span className="font-bold text-dark">{formatPrice(ord.total)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-surface-border pt-2">
                <span className="text-dark-light">Total Order Value:</span>
                <span className="font-bold text-primary">{formatPrice(orderComplete.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-light">Payment Method:</span>
                <span className="font-semibold text-dark">{orderComplete.paymentMethodName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-light">Payment Status:</span>
                <span className="font-semibold text-amber-700 capitalize">
                  {orderComplete.orders[0]?.payment_status || 'pending'}
                </span>
              </div>
            </div>

            <p className="text-xs text-dark-light leading-relaxed">
              Your order has been routed to fulfillment. You can track delivery progress from your account dashboard.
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
        {!isAuthenticated && (
          <div className="mb-6 bg-surface border border-primary/30 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs text-dark">
              <LogIn size={18} className="text-primary shrink-0" />
              <div>
                <strong className="block">Sign in to complete your checkout</strong>
                <span className="text-dark-light">
                  Your cart items will automatically transfer to your account after login.
                </span>
              </div>
            </div>
            <Link href="/login?redirect=/checkout" className="sqr-btn py-2 px-4 text-xs shrink-0">
              Sign In &amp; Continue
            </Link>
          </div>
        )}

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Delivery Address & Shipping */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-border pb-3">
                  <h2 className="text-base font-bold uppercase tracking-wider text-dark">
                    Shipping &amp; Delivery Details
                  </h2>
                  {isAuthenticated && (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5">
                      Signed in as {authUser?.name}
                    </span>
                  )}
                </div>

                {currentLocation && (
                  <div className="p-2.5 bg-primary-light/40 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-dark gap-2">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-primary shrink-0" />
                      <span>
                        Detected Area: <strong>{currentLocation.city}, {currentLocation.area}</strong>
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 uppercase self-start sm:self-auto shrink-0">
                      COD Supported
                    </span>
                  </div>
                )}

                {/* Saved Addresses */}
                {isAuthenticated && savedAddresses.length > 0 && (
                  <div className="space-y-2.5">
                    <label className="block font-semibold uppercase text-[10px] text-dark-light">
                      Choose Saved Address
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {savedAddresses.map((addr) => (
                        <label
                          key={addr.uuid}
                          className={`p-3 border cursor-pointer flex items-start gap-2.5 transition-colors ${
                            selectedAddressUuid === addr.uuid
                              ? 'border-primary bg-primary/5'
                              : 'border-surface-border hover:border-primary/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name="saved_address"
                            checked={selectedAddressUuid === addr.uuid}
                            onChange={() => setSelectedAddressUuid(addr.uuid)}
                            className="accent-primary mt-0.5"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-bold text-dark">
                              <span>{addr.recipient_name}</span>
                              <span className="text-[10px] uppercase px-1.5 py-0.2 bg-surface-gray border border-surface-border font-semibold">
                                {addr.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-dark-light mt-0.5 line-clamp-2">
                              {addr.address_line1}
                              {addr.address_line2 ? `, ${addr.address_line2}` : ''}, {addr.city}, {addr.country}
                            </p>
                            <p className="text-[11px] text-dark font-medium mt-0.5">{addr.phone}</p>
                          </div>
                        </label>
                      ))}

                      <label
                        className={`p-3 border cursor-pointer flex items-center gap-2.5 transition-colors ${
                          selectedAddressUuid === 'new'
                            ? 'border-primary bg-primary/5'
                            : 'border-surface-border hover:border-primary/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="saved_address"
                          checked={selectedAddressUuid === 'new'}
                          onChange={() => setSelectedAddressUuid('new')}
                          className="accent-primary"
                        />
                        <Plus size={14} className="text-primary" />
                        <span className="font-bold text-dark">Add New Delivery Address</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* New Address Form */}
                {selectedAddressUuid === 'new' && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          First Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={recipientFirstName}
                          onChange={(e) => setRecipientFirstName(e.target.value)}
                          placeholder="First name"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={recipientLastName}
                          onChange={(e) => setRecipientLastName(e.target.value)}
                          placeholder="Last name"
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
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="customer@example.com"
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
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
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
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full h-9 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none cursor-pointer"
                      >
                        <option value="Bangladesh">Bangladesh</option>
                        <option value="USA">United States</option>
                        <option value="UK">United Kingdom</option>
                        <option value="India">India</option>
                      </select>
                    </div>

                    <div className="text-xs">
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressLine1}
                        onChange={(e) => setAddressLine1(e.target.value)}
                        placeholder="House number and street name"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none mb-2"
                      />
                      <input
                        type="text"
                        value={addressLine2}
                        onChange={(e) => setAddressLine2(e.target.value)}
                        placeholder="Apartment, floor, landmark (optional)"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Dhaka"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          District / State
                        </label>
                        <input
                          type="text"
                          value={stateProvince}
                          onChange={(e) => setStateProvince(e.target.value)}
                          placeholder="Dhaka Division"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder="1205"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>

                    {isAuthenticated && (
                      <label className="inline-flex items-center gap-2 text-xs text-dark cursor-pointer">
                        <input
                          type="checkbox"
                          checked={saveNewAddress}
                          onChange={(e) => setSaveNewAddress(e.target.checked)}
                          className="accent-primary w-4 h-4"
                        />
                        <span>Save this address to my account</span>
                      </label>
                    )}
                  </div>
                )}

                {/* Shipping Speed Selector */}
                <div className="pt-3 border-t border-surface-border space-y-2 text-xs">
                  <label className="block font-semibold uppercase text-[10px] text-dark-light">
                    Delivery Method
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`p-3 border cursor-pointer flex items-center justify-between ${
                        shippingMethod === 'standard'
                          ? 'border-primary bg-primary/5'
                          : 'border-surface-border'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="shipping_method"
                          checked={shippingMethod === 'standard'}
                          onChange={() => setShippingMethod('standard')}
                          className="accent-primary"
                        />
                        <div>
                          <span className="font-bold text-dark block">Standard Delivery</span>
                          <span className="text-[11px] text-dark-light">3–5 business days</span>
                        </div>
                      </div>
                      <Truck size={15} className="text-primary" />
                    </label>

                    <label
                      className={`p-3 border cursor-pointer flex items-center justify-between ${
                        shippingMethod === 'express'
                          ? 'border-primary bg-primary/5'
                          : 'border-surface-border'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="shipping_method"
                          checked={shippingMethod === 'express'}
                          onChange={() => setShippingMethod('express')}
                          className="accent-primary"
                        />
                        <div>
                          <span className="font-bold text-dark block">Express Delivery</span>
                          <span className="text-[11px] text-dark-light">1–2 business days</span>
                        </div>
                      </div>
                      <Truck size={15} className="text-primary" />
                    </label>
                  </div>
                </div>

                {/* Order Notes */}
                <div className="pt-2 text-xs">
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                    Order Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Notes about your order, e.g. call before delivery."
                    className="w-full p-3 border border-surface-border focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Order Review & Payment Selection */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Your Order Review
                </h2>

                {/* Vendor Item Breakdown */}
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
                          {group.items.length} item(s)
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

                {/* Authoritative Price Summary */}
                <div className="space-y-2 text-xs border-t border-surface-border pt-4">
                  <div className="flex justify-between text-dark-muted">
                    <span>Items Subtotal:</span>
                    <span className="font-semibold text-dark">{formatPrice(displaySubtotal)}</span>
                  </div>

                  {displayDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Coupon Discount:</span>
                      <span>-{formatPrice(displayDiscount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-dark-muted">
                    <span>Shipping ({shippingMethod === 'express' ? 'Express' : 'Standard'}):</span>
                    <span className="font-semibold text-dark">
                      {displayShipping === 0 ? 'FREE' : formatPrice(displayShipping)}
                    </span>
                  </div>

                  {displayTax > 0 && (
                    <div className="flex justify-between text-dark-muted">
                      <span>Estimated Tax:</span>
                      <span className="font-semibold text-dark">{formatPrice(displayTax)}</span>
                    </div>
                  )}

                  {displayPaymentFee > 0 && (
                    <div className="flex justify-between text-dark-muted">
                      <span>Payment Fee ({selectedGatewayObj?.name}):</span>
                      <span className="font-semibold text-dark">{formatPrice(displayPaymentFee)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-base font-bold text-dark pt-2 border-t border-surface-border">
                    <span>Grand Total:</span>
                    <span className="text-primary text-xl font-black">
                      {formatPrice(displayGrandTotal)}
                    </span>
                  </div>
                </div>

                {/* Dynamic Admin-Controlled Payment Methods (COD Active, Future Gateways Configurable) */}
                <PaymentGatewaySelector
                  grandTotal={displayGrandTotal}
                  selectedMethod={paymentMethod}
                  onMethodChange={setPaymentMethod}
                  paymentDetails={paymentDetails}
                  onDetailsChange={setPaymentDetails}
                  gateways={gateways}
                  loading={loadingGateways}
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

                <button
                  type="submit"
                  disabled={isSubmitting || !isAuthenticated || gateways.length === 0}
                  className="sqr-btn w-full py-3.5 text-center flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <Lock size={16} />
                  <span>{isSubmitting ? 'Placing Order...' : 'Place Order Now'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
