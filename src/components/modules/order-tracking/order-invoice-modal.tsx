'use client';

import * as React from 'react';
import Image from 'next/image';
import { MarketplaceOrder } from '@/types/order';
import { Modal } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import {
  Printer,
  Download,
  Store,
  MapPin,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  QrCode,
  Check,
  Share2,
} from 'lucide-react';
import { notifyAlert } from '@/lib/sweetalert';

interface OrderInvoiceModalProps {
  order: MarketplaceOrder | null;
  isOpen: boolean;
  onClose: () => void;
}

export const OrderInvoiceModal: React.FC<OrderInvoiceModalProps> = ({
  order,
  isOpen,
  onClose,
}) => {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    notifyAlert({
      title: 'Invoice Downloaded',
      text: `Tax Invoice for #${order.id} has been downloaded.`,
      icon: 'success',
      timer: 2000,
    });
  };

  const packages = order.packages || [];

  return (
    <Modal
      open={isOpen}
      isOpen={isOpen}
      onClose={onClose}
      onOpenChange={(val) => !val && onClose()}
      title={`Official Tax Invoice — #${order.id}`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6 text-xs max-h-[78vh] overflow-y-auto pr-1">
        {/* Top Print & Action Controls (Hidden on Print) */}
        <div className="flex items-center justify-between p-3 bg-surface-gray border border-surface-border print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-bold text-dark text-xs">Official Marketplace Receipt</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase">
              {order.paymentStatus === 'Paid' ? 'Paid & Verified' : order.paymentStatus}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="sqr-btn !py-1.5 !px-3 text-xs inline-flex items-center gap-1.5 shadow-2xs"
            >
              <Printer size={13} />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="sqr-btn-outline !py-1.5 !px-3 text-xs inline-flex items-center gap-1.5"
            >
              <Download size={13} />
              <span>Save PDF</span>
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div className="p-6 sm:p-8 bg-surface border border-surface-border shadow-xs space-y-6 text-dark print:border-none print:shadow-none print:p-0">
          {/* 1. Header with Logo, Metadata & Official Stamp */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b-2 border-dark gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-primary tracking-tight">Z-SHOP</span>
                <span className="text-xs uppercase font-extrabold tracking-widest text-dark bg-dark text-white px-1.5 py-0.5">
                  Marketplace
                </span>
              </div>
              <p className="text-[11px] text-dark-light">
                Z-Shop Global E-Commerce Ltd. • BIN/VAT: 003928174-0101
              </p>
              <p className="text-[11px] text-dark-light">
                Level 14, Silicon Center, Gulshan-2, Dhaka-1212, Bangladesh
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <h2 className="text-base font-black uppercase text-dark">Tax Invoice / Bill</h2>
              <div className="font-mono text-xs">
                <span className="text-dark-light">Invoice No: </span>
                <strong className="text-dark">INV-{order.id}</strong>
              </div>
              <div className="text-[11px] text-dark-light">
                <span>Date: </span>
                <strong className="text-dark">{order.createdAt}</strong>
              </div>
              <div className="inline-block mt-1 px-2.5 py-0.5 border-2 border-emerald-600 text-emerald-700 font-black uppercase text-[10px] tracking-wider rounded-xs rotate-[-2deg]">
                ✓ ESCROW VERIFIED
              </div>
            </div>
          </div>

          {/* 2. Billing & Shipping Address Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 bg-surface-gray/50 border border-surface-border">
            {/* Bill To */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-dark-light tracking-wider block">
                Customer Details
              </span>
              <strong className="text-dark font-bold text-xs block">
                {order.customerName}
              </strong>
              <span className="text-dark-light text-[11px] block">{order.customerEmail}</span>
              <span className="text-dark-light text-[11px] block">{order.customerPhone}</span>
              <div className="pt-1 text-[11px] text-dark-light">
                Payment Method: <strong className="text-dark">{order.paymentMethod}</strong>
              </div>
            </div>

            {/* Ship To */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-dark-light tracking-wider block">
                Delivery Destination
              </span>
              <strong className="text-dark font-bold text-xs block">
                {order.shippingAddress?.fullName}
              </strong>
              <span className="text-dark-light text-[11px] block">
                {order.shippingAddress?.street}
              </span>
              <span className="text-dark-light text-[11px] block">
                {order.shippingAddress?.city}, {order.shippingAddress?.region} {order.shippingAddress?.zipCode}
              </span>
              <span className="text-dark-light text-[11px] block">
                Phone: {order.shippingAddress?.phone}
              </span>
            </div>
          </div>

          {/* 3. Multi-Vendor Packages Breakdown Table */}
          <div className="space-y-5">
            <h4 className="font-bold uppercase tracking-wider text-xs text-dark border-b border-surface-border pb-1.5 flex items-center justify-between">
              <span>Order Items & Multi-Vendor Packaging</span>
              <span className="text-[10px] font-normal text-dark-light">
                {packages.length} Independent Vendor Packages
              </span>
            </h4>

            {packages.map((pkg) => (
              <div
                key={pkg.packageId}
                className="border border-surface-border overflow-hidden"
              >
                {/* Package Vendor Header */}
                <div className="p-2.5 bg-surface-gray border-b border-surface-border flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Store size={14} className="text-primary" />
                    <span className="font-bold text-dark">
                      Package {pkg.packageNumber} of {pkg.totalPackages}: {pkg.vendorName}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-dark-light">
                    Tracking: <strong>{pkg.trackingNumber}</strong> ({pkg.carrierName})
                  </span>
                </div>

                {/* Items Table */}
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-gray/40 border-b border-surface-border text-[10px] uppercase font-bold text-dark-muted">
                    <tr>
                      <th className="p-2.5">Item Description</th>
                      <th className="p-2.5 text-center">Qty</th>
                      <th className="p-2.5 text-right">Unit Price</th>
                      <th className="p-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border">
                    {pkg.items.map((item) => (
                      <tr key={item.id}>
                        <td className="p-2.5 flex items-center gap-2.5">
                          <div className="relative w-9 h-9 rounded-2xs overflow-hidden border border-surface-border bg-surface-gray shrink-0">
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-bold text-dark block line-clamp-1">
                              {item.title}
                            </span>
                            {(item.color || item.size) && (
                              <span className="text-[10px] text-dark-light">
                                {item.color} {item.size && `• ${item.size}`}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-2.5 text-center font-bold text-dark">
                          {item.quantity}
                        </td>
                        <td className="p-2.5 text-right font-medium text-dark-muted">
                          {formatPrice(item.price)}
                        </td>
                        <td className="p-2.5 text-right font-bold text-dark">
                          {formatPrice(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* 4. Financial Calculation Summary */}
          <div className="pt-4 border-t-2 border-surface-border flex flex-col sm:flex-row justify-between items-start gap-6">
            {/* Barcode & Security QR */}
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-3 bg-surface-gray border border-surface-border rounded-2xs">
                <div className="w-12 h-12 bg-white border border-surface-border flex items-center justify-center text-dark shrink-0">
                  <QrCode size={36} />
                </div>
                <div>
                  <span className="font-bold text-[10px] uppercase text-dark block">
                    Scan for Delivery Proof
                  </span>
                  <span className="font-mono text-[10px] text-dark-light block">
                    #{order.id}
                  </span>
                  <span className="text-[9px] text-emerald-700 font-semibold block">
                    Official Z-Shop Escrow
                  </span>
                </div>
              </div>

              <p className="text-[10px] text-dark-light max-w-xs italic leading-tight">
                This is a system generated tax invoice and does not require a physical signature. Returns are honored within 14 days under standard platform policy.
              </p>
            </div>

            {/* Totals Table */}
            <div className="w-full sm:w-72 space-y-1.5 text-xs">
              <div className="flex justify-between text-dark-muted">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-dark">{formatPrice(order.subtotal)}</span>
              </div>

              {order.totalDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discounts / Vouchers:</span>
                  <span>-{formatPrice(order.totalDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between text-dark-muted">
                <span>Multi-Vendor Shipping:</span>
                <span className="font-semibold text-dark">
                  {order.shippingTotal === 0 ? 'FREE' : formatPrice(order.shippingTotal)}
                </span>
              </div>

              <div className="flex justify-between text-dark-muted">
                <span>VAT / Tax (Included):</span>
                <span className="font-semibold text-dark">
                  {formatPrice(Math.round(order.grandTotal * 0.05 * 100) / 100)}
                </span>
              </div>

              <div className="flex justify-between text-sm font-bold text-dark pt-2 border-t-2 border-dark">
                <span>Grand Total Paid:</span>
                <span className="text-primary text-base font-black">
                  {formatPrice(order.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
