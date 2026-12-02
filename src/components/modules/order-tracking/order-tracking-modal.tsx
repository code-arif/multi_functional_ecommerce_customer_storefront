'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  X,
  Package,
  Store,
  Truck,
  Copy,
  Check,
  MapPin,
  CreditCard,
  Printer,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  ShieldCheck,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { Modal } from '@/components/ui';
import { MarketplaceOrder, OrderPackage } from '@/types/order';
import { PackageTimelineStepper } from './package-timeline-stepper';
import { formatPrice } from '@/lib/utils';
import { useChatStore } from '@/store/chat-store';
import { notifyAlert } from '@/lib/sweetalert';
import { ReturnRequestModal } from '@/components/modules/returns/return-request-modal';
import { OrderInvoiceModal } from './order-invoice-modal';

interface OrderTrackingModalProps {
  order: MarketplaceOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestReturn?: (order: MarketplaceOrder, pkg: OrderPackage) => void;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order,
  isOpen,
  onClose,
  onRequestReturn,
}) => {
  const [copiedTracking, setCopiedTracking] = React.useState<string | null>(null);
  const [expandedLogs, setExpandedLogs] = React.useState<Record<string, boolean>>({});
  const [returnModalPkg, setReturnModalPkg] = React.useState<OrderPackage | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = React.useState(false);

  const openChatWidget = useChatStore((state) => state.openWidget);

  if (!order) return null;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedTracking(code);
    setTimeout(() => setCopiedTracking(null), 2000);
  };

  const toggleLogs = (pkgId: string) => {
    setExpandedLogs((prev) => ({
      ...prev,
      [pkgId]: !prev[pkgId],
    }));
  };

  const handleChatWithSeller = (vendorId: string) => {
    onClose();
    openChatWidget(vendorId);
  };

  const handlePrintInvoice = () => {
    setIsInvoiceOpen(true);
  };

  return (
    <>
      <Modal
        open={isOpen}
        isOpen={isOpen}
        onClose={onClose}
        onOpenChange={(val) => !val && onClose()}
        title={`Order Tracking & Multi-Vendor Details — #${order.id}`}
        maxWidth="max-w-5xl"
        className="p-4 sm:p-6 md:p-8"
      >
      <div className="space-y-5 text-xs max-h-[78vh] overflow-y-auto pr-1">
        {/* 1. Order Summary Header Ribbon */}
        <div className="p-3.5 sm:p-4 bg-gradient-to-r from-surface-gray to-surface border border-surface-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-black text-dark">#{order.id}</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 uppercase ${
                  order.paymentStatus === 'Paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {order.paymentStatus}
              </span>
              <span className="text-dark-light">• Placed on {order.createdAt}</span>
            </div>
            <p className="text-[11px] text-dark-light mt-1">
              Payment Method: <strong>{order.paymentMethod}</strong> • {(order.packages || []).length} Multi-Vendor Packages
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              type="button"
              onClick={handlePrintInvoice}
              className="sqr-btn-outline !px-3 !py-1.5 text-xs inline-flex items-center gap-1.5 font-bold"
            >
              <Printer size={13} />
              <span>Print Invoice</span>
            </button>
          </div>
        </div>

        {/* 2. Delivery Destination Card */}
        <div className="p-3.5 bg-surface border border-surface-border flex items-start gap-3">
          <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="text-[10px] uppercase font-bold text-dark-light block">
              Shipping Destination
            </span>
            <span className="text-xs font-bold text-dark block">
              {order.shippingAddress?.fullName} ({order.shippingAddress?.phone})
            </span>
            <span className="text-dark-light block text-[11px]">
              {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.region} {order.shippingAddress?.zipCode}
            </span>
          </div>
        </div>

        {/* 3. Multi-Vendor Packages Timeline (The Core Daraz Feature) */}
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-surface-border pb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-dark flex items-center gap-2">
              <Package size={16} className="text-primary" />
              <span>Multi-Vendor Packages ({(order.packages || []).length})</span>
            </h3>
            <span className="text-[11px] text-dark-light">
              Each vendor packages and ships items independently
            </span>
          </div>

          {(order.packages || []).map((pkg) => {
            const isLogOpen = !!expandedLogs[pkg.packageId];

            return (
              <div
                key={pkg.packageId}
                className="border border-surface-border bg-surface shadow-xs overflow-hidden"
              >
                {/* Package Header */}
                <div className="p-3.5 bg-surface-gray/60 border-b border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-black bg-dark text-white px-2 py-0.5 uppercase tracking-wider">
                      Package {pkg.packageNumber} of {pkg.totalPackages}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <Store size={14} className="text-primary" />
                      <span className="text-xs font-bold text-dark">
                        Sold by {pkg.vendorName}
                      </span>
                      <ShieldCheck size={14} className="text-emerald-600" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleChatWithSeller(pkg.vendorId)}
                      className="text-primary hover:underline flex items-center gap-1 font-semibold"
                    >
                      <MessageSquare size={12} />
                      <span>Chat Seller</span>
                    </button>
                    <span>•</span>
                    <Link
                      href={`/vendors/${pkg.vendorSlug}`}
                      className="text-dark-light hover:text-dark flex items-center gap-0.5"
                    >
                      <span>Store</span>
                      <ExternalLink size={11} />
                    </Link>
                  </div>
                </div>

                {/* Courier & Tracking Bar */}
                <div className="px-4 py-2.5 bg-surface border-b border-surface-border/50 flex flex-wrap items-center justify-between gap-3 text-[11px]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-dark font-medium">
                      <Truck size={14} className="text-dark-light" />
                      <span>Carrier: <strong>{pkg.carrierName}</strong></span>
                    </div>

                    <div className="flex items-center gap-1 text-dark-muted">
                      <span>Tracking:</span>
                      <code className="bg-surface-gray px-1.5 py-0.5 font-mono text-[10px] text-dark font-bold border border-surface-border">
                        {pkg.trackingNumber}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(pkg.trackingNumber)}
                        className="p-1 hover:text-primary transition-colors"
                        title="Copy Tracking Number"
                      >
                        {copiedTracking === pkg.trackingNumber ? (
                          <Check size={12} className="text-emerald-600" />
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-dark-light">
                      Estimated Delivery: <strong>{pkg.estimatedDeliveryDate}</strong>
                    </span>
                    <span
                      className={`font-bold px-2 py-0.5 text-[10px] uppercase rounded-xs ${
                        pkg.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : pkg.status === 'Shipped'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {pkg.status}
                    </span>
                  </div>
                </div>

                {/* 5-Step Visual Stepper */}
                <div className="px-4 sm:px-8 py-3 bg-surface-light/30 border-b border-surface-border">
                  <PackageTimelineStepper pkg={pkg} />
                </div>

                {/* Items Inside Package */}
                <div className="p-4 space-y-3 bg-surface">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-dark-light block">
                    Items in this package:
                  </span>

                  <div className="divide-y divide-surface-border">
                    {pkg.items.map((item) => (
                      <div
                        key={item.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-12 h-12 object-contain bg-surface-gray border border-surface-border p-1 shrink-0"
                          />
                          <div>
                            <Link
                              href={`/products/${item.slug}`}
                              className="font-bold text-xs text-dark hover:text-primary transition-colors line-clamp-1"
                            >
                              {item.title}
                            </Link>
                            <span className="text-[11px] text-dark-light block">
                              Qty: {item.quantity} • {formatPrice(item.price)} each
                              {item.color && ` • Color: ${item.color}`}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-bold text-xs text-dark block">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tracking Checkpoint Toggle & Return Action */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-surface-border text-[11px]">
                    <button
                      type="button"
                      onClick={() => toggleLogs(pkg.packageId)}
                      className="font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <span>
                        {isLogOpen ? 'Hide Tracking History' : 'View Full Tracking Logs'}
                      </span>
                      {isLogOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {pkg.status === 'Delivered' && (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestReturn
                            ? onRequestReturn(order, pkg)
                            : setReturnModalPkg(pkg)
                        }
                        className="text-dark-muted hover:text-primary font-semibold flex items-center gap-1"
                      >
                        <RotateCcw size={12} />
                        <span>Request Return / Refund</span>
                      </button>
                    )}
                  </div>

                  {/* Expanded Live Checkpoint Logs */}
                  {isLogOpen && (
                    <div className="mt-3 p-3.5 bg-surface-gray border border-surface-border rounded-none space-y-3 animate-fadeIn">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-dark block mb-2">
                        Courier Checkpoint Logs:
                      </span>
                      <div className="relative pl-5 space-y-3 border-l-2 border-primary/40">
                        {pkg.checkpoints.map((cp, idx) => (
                          <div key={idx} className="relative">
                            <span className="absolute -left-[27px] top-1 w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-surface" />
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-dark text-xs">{cp.title}</span>
                              <span className="text-[10px] text-dark-light">
                                {cp.date} • {cp.time}
                              </span>
                            </div>
                            <p className="text-[11px] text-dark-muted mt-0.5 leading-relaxed">
                              {cp.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 4. Financial Breakdown */}
        <div className="p-4 bg-surface-gray border border-surface-border space-y-1.5 text-xs">
          <div className="flex justify-between text-dark-muted">
            <span>Items Subtotal:</span>
            <span className="font-semibold text-dark">{formatPrice(order.subtotal)}</span>
          </div>

          {order.totalDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Total Discounts / Vouchers Applied:</span>
              <span>-{formatPrice(order.totalDiscount)}</span>
            </div>
          )}

          <div className="flex justify-between text-dark-muted">
            <span>Total Multi-Vendor Shipping:</span>
            <span className="font-semibold text-dark">
              {order.shippingTotal === 0 ? 'FREE' : formatPrice(order.shippingTotal)}
            </span>
          </div>

          <div className="flex justify-between text-sm font-bold text-dark pt-2 border-t border-surface-border">
            <span>Grand Total:</span>
            <span className="text-primary text-base font-black">
              {formatPrice(order.grandTotal)}
            </span>
          </div>
        </div>
      </div>
    </Modal>

    {/* Return Request Modal */}
    <ReturnRequestModal
      isOpen={!!returnModalPkg}
      onClose={() => setReturnModalPkg(null)}
      order={order}
      pkg={returnModalPkg}
      onSuccess={() => {
        setReturnModalPkg(null);
        onClose();
      }}
    />

    {/* Official Tax Invoice & Cash Receipt Modal */}
    <OrderInvoiceModal
      order={order}
      isOpen={isInvoiceOpen}
      onClose={() => setIsInvoiceOpen(false)}
    />
  </>
  );
};
