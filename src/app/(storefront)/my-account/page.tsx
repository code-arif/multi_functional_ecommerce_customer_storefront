'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Home,
  ChevronRight,
  User,
  ShoppingBag,
  Download,
  MapPin,
  Lock,
  LogOut,
  CheckCircle2,
  PackageCheck,
  Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/utils';

interface OrderHistoryItem {
  id: string;
  date: string;
  status: 'Delivered' | 'Processing' | 'Shipped';
  itemsCount: number;
  total: number;
}

const MOCK_ORDERS: OrderHistoryItem[] = [
  { id: 'ORD-894102', date: 'Nov 14, 2026', status: 'Delivered', itemsCount: 2, total: 470.0 },
  { id: 'ORD-762391', date: 'Oct 28, 2026', status: 'Shipped', itemsCount: 1, total: 275.0 },
  { id: 'ORD-651209', date: 'Sep 15, 2026', status: 'Delivered', itemsCount: 3, total: 384.0 },
];

export default function MyAccountPage() {
  const [activeTab, setActiveTab] = React.useState<
    'dashboard' | 'orders' | 'downloads' | 'addresses' | 'details'
  >('dashboard');

  const [savedSuccess, setSavedSuccess] = React.useState(false);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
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
            <span className="text-dark font-semibold">My Account</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Tab Navigation Menu (Z-SHOP Style) */}
          <div className="md:col-span-4 lg:col-span-3 bg-surface border border-surface-border shadow-sm overflow-hidden">
            <div className="p-4 bg-primary text-white font-bold uppercase text-xs tracking-wider flex items-center gap-2">
              <User size={16} />
              <span>My Account</span>
            </div>

            <nav className="divide-y divide-surface-border text-xs font-semibold uppercase text-dark">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'dashboard'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <Home size={15} />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab('orders')}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'orders'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <ShoppingBag size={15} />
                <span>My Orders</span>
              </button>

              <button
                onClick={() => setActiveTab('downloads')}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'downloads'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <Download size={15} />
                <span>Invoices & Files</span>
              </button>

              <button
                onClick={() => setActiveTab('addresses')}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'addresses'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <MapPin size={15} />
                <span>Addresses</span>
              </button>

              <button
                onClick={() => setActiveTab('details')}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'details'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <User size={15} />
                <span>Account Details</span>
              </button>

              <Link
                href="/login"
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-gray hover:text-primary transition-colors text-dark"
              >
                <LogOut size={15} />
                <span>Log Out</span>
              </Link>
            </nav>
          </div>

          {/* Right Content Area */}
          <div className="md:col-span-8 lg:col-span-9 bg-surface p-6 sm:p-8 border border-surface-border shadow-sm min-h-[420px]">
            {/* 1. Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Account Dashboard
                </h2>
                <div className="p-4 bg-surface-gray border border-surface-border text-xs leading-relaxed">
                  <p>
                    Hello, <strong className="text-dark">Alex Thorne</strong> (not Alex?{' '}
                    <Link href="/login" className="text-primary underline">
                      Log Out
                    </Link>
                    )
                  </p>
                  <p className="text-dark-light mt-1">
                    From your marketplace dashboard you can view your recent orders, manage shipping and billing addresses, and edit your profile credentials.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                  <div className="p-4 border border-surface-border bg-surface text-center space-y-1">
                    <span className="text-[10px] uppercase font-bold text-dark-light">Active Orders</span>
                    <span className="text-2xl font-black text-primary block">3</span>
                  </div>
                  <div className="p-4 border border-surface-border bg-surface text-center space-y-1">
                    <span className="text-[10px] uppercase font-bold text-dark-light">Saved Addresses</span>
                    <span className="text-2xl font-black text-dark block">2</span>
                  </div>
                  <div className="p-4 border border-surface-border bg-surface text-center space-y-1">
                    <span className="text-[10px] uppercase font-bold text-dark-light">Reward Points</span>
                    <span className="text-2xl font-black text-accent block">240</span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Orders Tab */}
            {activeTab === 'orders' && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Order History
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-surface-border">
                    <thead className="bg-surface-gray uppercase font-bold text-[10px] text-dark-muted border-b border-surface-border">
                      <tr>
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Total</th>
                        <th className="p-3 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border">
                      {MOCK_ORDERS.map((order) => (
                        <tr key={order.id} className="hover:bg-surface-gray/40 transition-colors">
                          <td className="p-3 font-bold text-dark">{order.id}</td>
                          <td className="p-3 text-dark-light">{order.date}</td>
                          <td className="p-3">
                            <span
                              className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                                order.status === 'Delivered'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-primary">
                            {formatPrice(order.total)}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => alert(`Showing invoice for ${order.id}`)}
                              className="sqr-btn-outline px-3 py-1 text-[10px] inline-flex items-center gap-1"
                            >
                              <Eye size={12} />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. Downloads Tab */}
            {activeTab === 'downloads' && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Invoices & Digital Downloads
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-surface-border">
                    <thead className="bg-surface-gray uppercase font-bold text-[10px] text-dark-muted border-b border-surface-border">
                      <tr>
                        <th className="p-3">Document</th>
                        <th className="p-3">Date</th>
                        <th className="p-3 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border">
                      <tr>
                        <td className="p-3 font-semibold text-dark">
                          Invoice #ORD-894102 (PDF Receipt)
                        </td>
                        <td className="p-3 text-dark-light">Nov 14, 2026</td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => alert('Downloading invoice PDF...')}
                            className="sqr-btn px-3 py-1 text-[10px] inline-flex items-center gap-1"
                          >
                            <Download size={12} />
                            <span>Download PDF</span>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Saved Addresses
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  <div className="p-4 border border-surface-border bg-surface space-y-2">
                    <h3 className="font-bold text-dark uppercase text-[11px] border-b border-surface-border pb-1">
                      Billing Address
                    </h3>
                    <div className="text-dark-light leading-relaxed">
                      <p className="font-bold text-dark">Alex Thorne</p>
                      <p>1234 Tech Blvd, Apt 4B</p>
                      <p>San Jose, CA 95112</p>
                      <p>United States</p>
                      <p className="mt-1">Phone: +1 (555) 012-3456</p>
                    </div>
                  </div>

                  <div className="p-4 border border-surface-border bg-surface space-y-2">
                    <h3 className="font-bold text-dark uppercase text-[11px] border-b border-surface-border pb-1">
                      Shipping Address
                    </h3>
                    <div className="text-dark-light leading-relaxed">
                      <p className="font-bold text-dark">Alex Thorne</p>
                      <p>1234 Tech Blvd, Apt 4B</p>
                      <p>San Jose, CA 95112</p>
                      <p>United States</p>
                      <p className="mt-1">Phone: +1 (555) 012-3456</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. Account Details Tab */}
            {activeTab === 'details' && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
                  Account Details
                </h2>

                {savedSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 size={16} />
                    <span>Your account details have been updated successfully!</span>
                  </div>
                )}

                <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        defaultValue="Alex"
                        required
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        defaultValue="Thorne"
                        required
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      defaultValue="alex.thorne@example.com"
                      required
                      className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="pt-3 border-t border-surface-border space-y-3">
                    <h3 className="font-bold text-xs uppercase text-dark">Password Change</h3>
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        Current Password (leave blank to keep unchanged)
                      </label>
                      <input
                        type="password"
                        placeholder="Current password"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          New Password
                        </label>
                        <input
                          type="password"
                          placeholder="New password"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          placeholder="Confirm new password"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="sqr-btn">
                    Save Changes
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
