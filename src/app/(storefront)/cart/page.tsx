'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cart-store';
import { QuantityInput } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import {
  Home,
  ChevronRight,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Store,
  ShieldCheck,
  Tag,
  CheckCircle2,
  AlertCircle,
  Truck,
} from 'lucide-react';

export default function CartPage() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const {
    items,
    getItemsByVendor,
    updateQuantity,
    removeItem,
    clearCart,
    getSubtotal,
    getDiscount,
    getShippingTotal,
    getGrandTotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCartStore();

  const [couponInput, setCouponInput] = React.useState('');
  const [couponFeedback, setCouponFeedback] = React.useState<{
    success: boolean;
    message: string;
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

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.success) {
      setCouponInput('');
    }
  };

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
            <span className="text-dark font-semibold">Shopping Cart</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        {items.length === 0 ? (
          <div className="bg-surface p-16 text-center border border-surface-border shadow-sm space-y-4 max-w-2xl mx-auto">
            <div className="w-16 h-16 mx-auto bg-surface-gray text-dark-light flex items-center justify-center rounded-full">
              <ShoppingBag size={32} />
            </div>
            <h2 className="text-xl font-bold uppercase tracking-tight text-dark">
              Your Shopping Cart is Empty
            </h2>
            <p className="text-xs text-dark-light max-w-sm mx-auto">
              Looks like you haven&apos;t added any items to your cart yet. Check out our latest products and deals.
            </p>
            <Link href="/shop" className="sqr-btn inline-flex items-center gap-2">
              <span>Continue Shopping</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header info */}
            <div className="flex items-center justify-between border-b border-surface-border pb-4 bg-surface p-6 shadow-sm">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-dark">
                  Shopping Cart ({items.length} items)
                </h1>
                <p className="text-xs text-dark-light mt-1">
                  Items grouped by independent marketplace vendor for transparent shipping and fulfillment.
                </p>
              </div>
              <button
                onClick={clearCart}
                className="text-xs font-semibold text-dark-light hover:text-primary uppercase transition-colors"
              >
                Clear Cart
              </button>
            </div>

            {/* Multi-Vendor Cart Groups */}
            <div className="space-y-6">
              {vendorGroups.map((group) => {
                const isFreeShipping = group.subtotal > 300;
                return (
                  <div
                    key={group.vendor.id}
                    className="bg-surface border border-surface-border shadow-sm overflow-hidden"
                  >
                    {/* Vendor Group Header */}
                    <div className="p-4 bg-surface-gray border-b border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        <Store size={18} className="text-primary shrink-0" />
                        <div>
                          <div className="flex items-center gap-1.5 font-bold text-dark text-sm">
                            <Link
                              href={`/vendors/${group.vendor.slug}`}
                              className="hover:text-primary transition-colors"
                            >
                              {group.vendor.name}
                            </Link>
                            {group.vendor.verified && (
                              <span title="Verified Seller">
                                <ShieldCheck size={14} className="text-emerald-600" />
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-dark-light block">
                            Seller Rating: {group.vendor.rating} ★
                          </span>
                        </div>
                      </div>

                      {/* Vendor Shipping Notice */}
                      <div className="flex items-center gap-2 text-dark-muted font-medium bg-surface px-3 py-1.5 border border-surface-border">
                        <Truck size={14} className="text-primary" />
                        <span>
                          Shipping:{' '}
                          {isFreeShipping ? (
                            <strong className="text-emerald-600 uppercase text-[11px]">Free</strong>
                          ) : (
                            <strong className="text-dark">{formatPrice(group.shippingFee)}</strong>
                          )}
                          <span className="text-dark-light text-[10px] ml-1">
                            {isFreeShipping ? '(Over $300)' : '(Flat rate)'}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Table of items from this Vendor */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-surface-gray/50 uppercase font-bold text-[10px] text-dark-muted border-b border-surface-border">
                          <tr>
                            <th className="p-3.5 text-center w-24">Thumbnail</th>
                            <th className="p-3.5">Product</th>
                            <th className="p-3.5 text-center">Unit Price</th>
                            <th className="p-3.5 text-center">Quantity</th>
                            <th className="p-3.5 text-center">Subtotal</th>
                            <th className="p-3.5 text-center w-16">Remove</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-border">
                          {group.items.map((item) => (
                            <tr key={item.id} className="hover:bg-surface-gray/30 transition-colors">
                              {/* Thumbnail */}
                              <td className="p-3.5 text-center">
                                <Link
                                  href={`/products/${item.product.slug}`}
                                  className="relative w-16 h-16 block mx-auto bg-surface-gray border border-surface-border overflow-hidden"
                                >
                                  <Image
                                    src={item.product.images[0]}
                                    alt={item.product.title}
                                    fill
                                    sizes="64px"
                                    className="object-cover"
                                  />
                                </Link>
                              </td>

                              {/* Title */}
                              <td className="p-3.5">
                                <Link
                                  href={`/products/${item.product.slug}`}
                                  className="font-semibold text-dark text-sm hover:text-primary transition-colors block line-clamp-1"
                                >
                                  {item.product.title}
                                </Link>
                                <span className="text-[11px] text-dark-light uppercase font-normal block mt-0.5">
                                  SKU: {item.product.sku}
                                </span>
                              </td>

                              {/* Price */}
                              <td className="p-3.5 text-center font-bold text-dark">
                                {formatPrice(item.unitPrice)}
                              </td>

                              {/* Quantity */}
                              <td className="p-3.5 text-center">
                                <div className="inline-block">
                                  <QuantityInput
                                    value={item.quantity}
                                    onChange={(newQty) => updateQuantity(item.id, newQty)}
                                  />
                                </div>
                              </td>

                              {/* Subtotal */}
                              <td className="p-3.5 text-center font-bold text-primary text-sm">
                                {formatPrice(item.subtotal)}
                              </td>

                              {/* Remove */}
                              <td className="p-3.5 text-center">
                                <button
                                  onClick={() => removeItem(item.id)}
                                  className="text-dark-light hover:text-primary p-2 transition-colors focus:outline-none"
                                  title="Remove item"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Vendor Subtotal Bar */}
                    <div className="p-3 bg-surface-gray/60 border-t border-surface-border flex items-center justify-between text-xs font-semibold px-4">
                      <span className="text-dark-light">
                        Vendor Total ({group.items.length} items):
                      </span>
                      <span className="font-bold text-dark text-sm">
                        {formatPrice(group.subtotal)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions & Summary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Coupon Code & Continue Shopping */}
              <div className="lg:col-span-7 bg-surface p-6 border border-surface-border shadow-sm space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2 flex items-center gap-2">
                  <Tag size={14} className="text-primary" />
                  <span>Promotional Coupon Code</span>
                </h3>

                <form onSubmit={handleApplyCoupon} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Enter Coupon Code (e.g. ZSHOP10, SAVE20)..."
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 h-10 px-4 text-xs text-dark border border-surface-border focus:border-primary focus:outline-none uppercase"
                  />
                  <button type="submit" className="sqr-btn h-10 px-6 shrink-0">
                    Apply Coupon
                  </button>
                </form>

                {/* Feedback */}
                {couponFeedback && (
                  <div
                    className={`flex items-center gap-2 p-3 text-xs font-semibold ${
                      couponFeedback.success
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {couponFeedback.success ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <AlertCircle size={15} />
                    )}
                    <span>{couponFeedback.message}</span>
                  </div>
                )}

                {/* Active Coupon Tag */}
                {appliedCoupon && (
                  <div className="flex items-center justify-between p-3 bg-primary-light border border-primary/20 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold uppercase text-primary">
                        Active: {appliedCoupon.code}
                      </span>
                      <span className="text-dark-muted">
                        ({appliedCoupon.type === 'percent' ? `${appliedCoupon.value}% Off` : `$${appliedCoupon.value} Off`})
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-primary hover:underline font-bold text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="pt-2">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase text-dark hover:text-primary transition-colors"
                  >
                    <span>← Continue Shopping</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Cart Totals Calculation */}
              <div className="lg:col-span-5 bg-surface p-6 border border-surface-border shadow-sm space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-dark border-b border-surface-border pb-2">
                  Order Summary
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-dark-muted">
                    <span>Items Subtotal:</span>
                    <span className="font-semibold text-dark">{formatPrice(subtotal)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600 font-semibold">
                      <span>Coupon Discount:</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-dark-muted">
                    <span>Shipping Total (All Vendors):</span>
                    <span className="font-semibold text-dark">
                      {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-surface-border flex items-baseline justify-between text-base font-bold text-dark">
                    <span>Grand Total:</span>
                    <span className="text-xl text-primary font-black">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="sqr-btn w-full text-center py-3 flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
