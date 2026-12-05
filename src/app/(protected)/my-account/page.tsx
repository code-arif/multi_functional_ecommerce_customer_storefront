'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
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
  Eye,
  Plus,
  Pencil,
  Trash2,
  Check,
  Building,
  Phone,
  AlertCircle,
  MessageSquare,
  Ticket,
  RotateCcw,
  Truck,
  Store,
  Printer,
  ShieldCheck,
  Heart,
  CreditCard,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { Modal } from '@/components/ui';
import Swal, { confirmAlert, notifyAlert } from '@/lib/sweetalert';
import { AccountMessagesTab } from '@/components/modules/chat';
import { useChatStore } from '@/store/chat-store';
import { useVoucherStore } from '@/store/voucher-store';
import { VoucherCard } from '@/components/modules/voucher';
import { useOrderStore } from '@/store/order-store';
import { OrderTrackingModal, OrderInvoiceModal } from '@/components/modules/order-tracking';
import { MarketplaceOrder } from '@/types/order';
import { useReturnsStore } from '@/store/returns-store';
import { AccountReturnsTab, ReturnRequestModal } from '@/components/modules/returns';
import { OrderPackage } from '@/types/order';
import { useVendorStore } from '@/store/vendor-store';
import { AccountFollowedStoresTab, VendorOnboardingWizard } from '@/components/modules/vendor';
import { AccountWishlistTab } from '@/components/modules/wishlist';
import { useWishlistStore } from '@/store/wishlist-store';
import { useAuthStore } from '@/store/auth-store';
import { ApiError } from '@/lib/api/client';
import { ordersApi, mapBackendOrderToMarketplaceOrder } from '@/lib/api/modules/orders.api';
import {
  loadOnlineGatewayCodes,
  redirectToHostedCheckout,
  startHostedPayment,
} from '@/lib/payments/hosted-payment';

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

export interface UserAddress {
  id: string;
  title: string;
  type: 'billing' | 'shipping' | 'home' | 'office' | 'other';
  fullName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault?: boolean;
}

const DEFAULT_ADDRESSES: UserAddress[] = [
  {
    id: 'addr-1',
    title: 'Primary Billing Address',
    type: 'billing',
    fullName: 'Alex Thorne',
    phone: '+1 (555) 012-3456',
    street: '1234 Tech Blvd',
    apartment: 'Apt 4B',
    city: 'San Jose',
    state: 'CA',
    zipCode: '95112',
    country: 'United States',
    isDefault: true,
  },
  {
    id: 'addr-2',
    title: 'Primary Shipping Address',
    type: 'shipping',
    fullName: 'Alex Thorne',
    phone: '+1 (555) 012-3456',
    street: '1234 Tech Blvd',
    apartment: 'Apt 4B',
    city: 'San Jose',
    state: 'CA',
    zipCode: '95112',
    country: 'United States',
    isDefault: true,
  },
];

type TabKey = 'dashboard' | 'orders' | 'wishlist' | 'downloads' | 'messages' | 'vouchers' | 'returns' | 'followed-stores' | 'addresses' | 'details' | 'become-seller';
const VALID_TABS: TabKey[] = ['dashboard', 'orders', 'wishlist', 'downloads', 'messages', 'vouchers', 'returns', 'followed-stores', 'addresses', 'details', 'become-seller'];

function MyAccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read tab from URL query params or fallback to 'dashboard'
  const tabParam = searchParams.get('tab') as TabKey | null;
  const activeTab: TabKey = tabParam && VALID_TABS.includes(tabParam) ? tabParam : 'dashboard';

  const handleTabChange = (tab: TabKey) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', tab);
    router.push(`/my-account?${params.toString()}`, { scroll: false });
  };

  const [mounted, setMounted] = React.useState(false);
  const [addresses, setAddresses] = React.useState<UserAddress[]>(DEFAULT_ADDRESSES);
  const [addressNotice, setAddressNotice] = React.useState<string | null>(null);

  const authUser = useAuthStore((state) => state.user);
  const authToken = useAuthStore((state) => state.token);
  const authLogout = useAuthStore((state) => state.logout);
  const authUpdateProfile = useAuthStore((state) => state.updateProfile);

  const [profileName, setProfileName] = React.useState('');
  const [profilePhone, setProfilePhone] = React.useState('');
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmNewPassword, setConfirmNewPassword] = React.useState('');
  const [profileSaving, setProfileSaving] = React.useState(false);
  const [profileError, setProfileError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (authUser) {
      setProfileName(authUser.name || '');
      setProfilePhone(authUser.phone || '');
    }
  }, [authUser]);

  const handleLogout = async () => {
    await authLogout();
    notifyAlert({
      title: 'Signed Out',
      text: 'You have been logged out successfully.',
      icon: 'success',
      timer: 1500,
    });
    router.replace('/login');
  };

  // Chat store sync
  const chatConversations = useChatStore((state) => state.conversations);
  const totalUnreadMessages = React.useMemo(() => {
    return Object.values(chatConversations).reduce((acc, c) => acc + (c.unreadCount || 0), 0);
  }, [chatConversations]);

  // Voucher store sync
  const { getCollectedVouchers } = useVoucherStore();
  const userVouchers = getCollectedVouchers();
  const [voucherFilter, setVoucherFilter] = React.useState<'all' | 'available' | 'used'>('available');

  // Orders store sync + live API hydration
  const localOrders = useOrderStore((state) => state.orders);
  const [remoteOrders, setRemoteOrders] = React.useState<Array<ReturnType<typeof mapBackendOrderToMarketplaceOrder>>>([]);
  const orders = remoteOrders.length > 0 ? remoteOrders : localOrders;
  const [selectedOrderForTracking, setSelectedOrderForTracking] = React.useState<MarketplaceOrder | null>(null);
  const [returnTarget, setReturnTarget] = React.useState<{ order: MarketplaceOrder; pkg: OrderPackage } | null>(null);
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = React.useState<MarketplaceOrder | null>(null);
  const [payingOrderNumber, setPayingOrderNumber] = React.useState<string | null>(null);
  const [onlineGatewayCodes, setOnlineGatewayCodes] = React.useState<Set<string>>(new Set());

  // Gateway codes that must be finished on the provider's page, so an unpaid
  // order on one of them can be resumed from the order list.
  React.useEffect(() => {
    loadOnlineGatewayCodes().then(setOnlineGatewayCodes);
  }, []);

  const loadCustomerOrders = React.useCallback(async () => {
    if (!authToken) return;
    try {
      const res = await ordersApi.list(authToken, 1);
      if (Array.isArray(res.data)) {
        setRemoteOrders(res.data.map(mapBackendOrderToMarketplaceOrder));
      }
    } catch {
      // Keep fallback local orders if API request fails
    }
  }, [authToken]);

  React.useEffect(() => {
    if (mounted && authToken) {
      loadCustomerOrders();
    }
  }, [mounted, authToken, loadCustomerOrders]);

  const handleOpenTracking = async (order: MarketplaceOrder) => {
    setSelectedOrderForTracking(order);
    if (authToken) {
      try {
        const res = await ordersApi.show(authToken, order.id);
        if (res.data) {
          setSelectedOrderForTracking(mapBackendOrderToMarketplaceOrder(res.data));
        }
      } catch {}
    }
  };

  const handleRequestCancel = async (orderNumber: string) => {
    const result = await Swal.fire({
      title: `Cancel Order #${orderNumber}?`,
      input: 'text',
      inputLabel: 'Reason for cancellation',
      inputPlaceholder: 'Changed my mind / ordered wrong item',
      showCancelButton: true,
      confirmButtonText: 'Submit Cancel Request',
      confirmButtonColor: '#d8373e',
    });
    if (!result.isConfirmed || !authToken) return;
    try {
      await ordersApi.requestCancel(authToken, orderNumber, String(result.value || 'Customer requested cancellation'));
      notifyAlert({ title: 'Cancel Request Sent', text: 'Your seller or admin will review your request shortly.', icon: 'success' });
      loadCustomerOrders();
    } catch (e: unknown) {
      notifyAlert({ title: 'Unable to Cancel', text: e instanceof Error ? e.message : 'Request failed.', icon: 'error' });
    }
  };

  // An unpaid hosted-gateway order can be resumed: the backend reuses the live
  // provider session rather than creating a second payment for the order.
  const handlePayNow = async (
    order: MarketplaceOrder & { uuid?: string; paymentMethodRaw?: string }
  ) => {
    if (!authToken || !order.uuid || !order.paymentMethodRaw) return;

    setPayingOrderNumber(order.id);
    try {
      const attempt = await startHostedPayment(
        authToken,
        { uuid: order.uuid, order_number: order.id },
        order.paymentMethodRaw
      );

      if (attempt.redirectUrl) {
        redirectToHostedCheckout(attempt.redirectUrl);
        return;
      }

      notifyAlert({
        title: 'Payment Could Not Start',
        text: attempt.error || 'Please try again in a moment.',
        icon: 'error',
      });
    } finally {
      setPayingOrderNumber(null);
    }
  };

  // Returns store sync
  const returnRequests = useReturnsStore((state) => state.returns);
  const activeReturnsCount = returnRequests.filter(
    (r) => r.status !== 'Refund Completed' && r.status !== 'Cancelled'
  ).length;

  // Followed stores sync
  const followedVendorIds = useVendorStore((state) => state.followedVendorIds);

  // Wishlist count sync
  const wishlistRemoteUuids = useWishlistStore((state) => state.remoteUuids);
  const wishlistLocalItems = useWishlistStore((state) => state.items);
  const wishlistCount = authUser ? wishlistRemoteUuids.length : wishlistLocalItems.length;

  // Address Modal state (for Add / Edit)
  const [isAddressModalOpen, setIsAddressModalOpen] = React.useState(false);
  const [editingAddress, setEditingAddress] = React.useState<UserAddress | null>(null);

  // Form fields for Address
  const [formTitle, setFormTitle] = React.useState('');
  const [formType, setFormType] = React.useState<'billing' | 'shipping' | 'home' | 'office' | 'other'>('shipping');
  const [formFullName, setFormFullName] = React.useState('');
  const [formPhone, setFormPhone] = React.useState('');
  const [formStreet, setFormStreet] = React.useState('');
  const [formApartment, setFormApartment] = React.useState('');
  const [formCity, setFormCity] = React.useState('');
  const [formState, setFormState] = React.useState('');
  const [formZipCode, setFormZipCode] = React.useState('');
  const [formCountry, setFormCountry] = React.useState('United States');
  const [formIsDefault, setFormIsDefault] = React.useState(false);

  const [savedSuccess, setSavedSuccess] = React.useState(false);

  // Initialize and persist addresses in localStorage
  React.useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('zshop_user_addresses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAddresses(parsed);
        }
      } catch (e) {
        // use default
      }
    }
  }, []);

  const saveAddresses = (newAddresses: UserAddress[]) => {
    setAddresses(newAddresses);
    if (typeof window !== 'undefined') {
      localStorage.setItem('zshop_user_addresses', JSON.stringify(newAddresses));
    }
  };

  const showAddressNotice = (msg: string) => {
    setAddressNotice(msg);
    setTimeout(() => setAddressNotice(null), 3500);
  };

  // Open modal for Adding new address
  const handleOpenAddModal = () => {
    setEditingAddress(null);
    setFormTitle('New Address');
    setFormType('shipping');
    setFormFullName('');
    setFormPhone('');
    setFormStreet('');
    setFormApartment('');
    setFormCity('');
    setFormState('');
    setFormZipCode('');
    setFormCountry('United States');
    setFormIsDefault(false);
    setIsAddressModalOpen(true);
  };

  // Open modal for Editing existing address
  const handleOpenEditModal = (addr: UserAddress) => {
    setEditingAddress(addr);
    setFormTitle(addr.title);
    setFormType(addr.type);
    setFormFullName(addr.fullName);
    setFormPhone(addr.phone);
    setFormStreet(addr.street);
    setFormApartment(addr.apartment || '');
    setFormCity(addr.city);
    setFormState(addr.state);
    setFormZipCode(addr.zipCode);
    setFormCountry(addr.country);
    setFormIsDefault(Boolean(addr.isDefault));
    setIsAddressModalOpen(true);
  };

  // Submit Add or Edit Address
  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingAddress) {
      // Update existing address
      const updated = addresses.map((addr) => {
        if (addr.id === editingAddress.id) {
          return {
            ...addr,
            title: formTitle.trim() || 'Saved Address',
            type: formType,
            fullName: formFullName.trim(),
            phone: formPhone.trim(),
            street: formStreet.trim(),
            apartment: formApartment.trim() || undefined,
            city: formCity.trim(),
            state: formState.trim(),
            zipCode: formZipCode.trim(),
            country: formCountry.trim(),
            isDefault: formIsDefault,
          };
        }
        // If this one is set to default, unset other defaults of same type
        if (formIsDefault && addr.type === formType) {
          return { ...addr, isDefault: false };
        }
        return addr;
      });

      saveAddresses(updated);
      showAddressNotice('Address updated successfully!');
    } else {
      // Create new address
      const newAddr: UserAddress = {
        id: `addr-${Date.now()}`,
        title: formTitle.trim() || 'New Address',
        type: formType,
        fullName: formFullName.trim(),
        phone: formPhone.trim(),
        street: formStreet.trim(),
        apartment: formApartment.trim() || undefined,
        city: formCity.trim(),
        state: formState.trim(),
        zipCode: formZipCode.trim(),
        country: formCountry.trim(),
        isDefault: formIsDefault || addresses.length === 0,
      };

      const updated = formIsDefault
        ? addresses.map((a) => (a.type === formType ? { ...a, isDefault: false } : a)).concat(newAddr)
        : [...addresses, newAddr];

      saveAddresses(updated);
      showAddressNotice('New address added successfully!');
    }

    setIsAddressModalOpen(false);
  };

  // Delete address with SweetAlert2
  const handleDeleteAddress = async (id: string) => {
    if (addresses.length <= 1) {
      Swal.fire({
        icon: 'warning',
        title: 'Cannot Delete Address',
        text: 'You must have at least one saved address in your account.',
        confirmButtonColor: '#d8373e',
        confirmButtonText: 'Understood',
      });
      return;
    }

    const targetAddress = addresses.find((a) => a.id === id);
    const title = targetAddress?.title || 'this address';

    const result = await confirmAlert({
      title: 'Delete Address?',
      text: `Are you sure you want to remove "${title}"? This action cannot be undone.`,
      confirmText: 'Yes, Delete',
      cancelText: 'Cancel',
      icon: 'warning',
    });

    if (result.isConfirmed) {
      const filtered = addresses.filter((a) => a.id !== id);
      saveAddresses(filtered);
      showAddressNotice('Address removed.');
      notifyAlert({
        title: 'Deleted!',
        text: `"${title}" has been removed.`,
        icon: 'success',
      });
    }
  };

  // Set as default
  const handleSetDefault = (id: string) => {
    const target = addresses.find((a) => a.id === id);
    if (!target) return;

    const updated = addresses.map((a) => {
      if (a.id === id) return { ...a, isDefault: true };
      if (a.type === target.type) return { ...a, isDefault: false };
      return a;
    });

    saveAddresses(updated);
    showAddressNotice(`"${target.title}" set as default address.`);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setSavedSuccess(false);

    if (newPassword) {
      if (!currentPassword) {
        setProfileError('Current password is required to set a new password.');
        return;
      }
      if (newPassword.length < 8) {
        setProfileError('New password must be at least 8 characters long.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setProfileError('New password and confirmation do not match.');
        return;
      }
    }

    setProfileSaving(true);
    try {
      await authUpdateProfile({
        name: profileName.trim(),
        phone: profilePhone.trim() || undefined,
        ...(newPassword
          ? {
              current_password: currentPassword,
              password: newPassword,
              password_confirmation: confirmNewPassword,
            }
          : {}),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      if (err instanceof ApiError) {
        setProfileError(err.message);
      } else {
        setProfileError('Failed to update profile. Please try again.');
      }
    } finally {
      setProfileSaving(false);
    }
  };

  const displayAddresses = mounted ? addresses : DEFAULT_ADDRESSES;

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
            <ChevronRight size={12} />
            <span className="text-primary font-bold capitalize">{activeTab}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Tab Navigation Menu (Synchronized with ?tab= query parameter) */}
          <div className="md:col-span-4 lg:col-span-3 bg-surface border border-surface-border shadow-sm overflow-hidden">
            <div className="p-4 bg-primary text-white">
              <div className="font-bold uppercase text-xs tracking-wider flex items-center gap-2">
                <User size={16} />
                <span className="truncate">{authUser?.name || 'My Account'}</span>
              </div>
              {authUser?.email && (
                <p className="text-[11px] text-white/80 truncate mt-0.5 pl-6">
                  {authUser.email}
                </p>
              )}
            </div>

            <nav className="divide-y divide-surface-border text-xs font-semibold uppercase text-dark">
              <button
                type="button"
                onClick={() => handleTabChange('dashboard')}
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
                type="button"
                onClick={() => handleTabChange('orders')}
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
                type="button"
                onClick={() => handleTabChange('wishlist')}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'wishlist'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <div className="flex items-center gap-3">
                  <Heart size={15} />
                  <span>My Wishlist</span>
                </div>
                {mounted && wishlistCount > 0 && (
                  <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('downloads')}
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
                type="button"
                onClick={() => handleTabChange('messages')}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'messages'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare size={15} />
                  <span>Messages</span>
                </div>
                {totalUnreadMessages > 0 && (
                  <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {totalUnreadMessages}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('vouchers')}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'vouchers'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <div className="flex items-center gap-3">
                  <Ticket size={15} />
                  <span>Vouchers & Rewards</span>
                </div>
                {userVouchers.filter((v) => !v.isUsed).length > 0 && (
                  <span className="bg-dark text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {userVouchers.filter((v) => !v.isUsed).length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('returns')}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'returns'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <div className="flex items-center gap-3">
                  <RotateCcw size={15} />
                  <span>Returns & Refunds</span>
                </div>
                {activeReturnsCount > 0 && (
                  <span className="bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {activeReturnsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('followed-stores')}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'followed-stores'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <div className="flex items-center gap-3">
                  <Store size={15} />
                  <span>Followed Stores</span>
                </div>
                {mounted && followedVendorIds.length > 0 && (
                  <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {followedVendorIds.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('addresses')}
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
                type="button"
                onClick={() => handleTabChange('details')}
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

              <button
                type="button"
                onClick={() => handleTabChange('become-seller')}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 text-left transition-colors focus:outline-none',
                  activeTab === 'become-seller'
                    ? 'bg-surface-gray text-primary border-l-4 border-primary font-bold'
                    : 'hover:bg-surface-gray hover:text-primary'
                )}
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck size={15} className="text-primary" />
                  <span>{authUser?.vendor ? 'Seller Account' : 'Become a Seller'}</span>
                </div>
                {authUser?.vendor && (
                  <span
                    className={cn(
                      'text-[9px] font-bold px-1.5 py-0.5 uppercase',
                      authUser.vendor.status === 'active'
                        ? 'bg-emerald-100 text-emerald-700'
                        : authUser.vendor.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    )}
                  >
                    {authUser.vendor.status}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-rose-50 hover:text-rose-600 transition-colors text-dark cursor-pointer"
              >
                <LogOut size={15} />
                <span>Log Out</span>
              </button>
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
                    Hello, <strong className="text-dark">{authUser?.name || 'Customer'}</strong> (not {authUser?.name?.split(' ')[0] || 'you'}?{' '}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-primary underline cursor-pointer"
                    >
                      Log Out
                    </button>
                    )
                  </p>
                  <p className="text-dark-light mt-1">
                    From your marketplace dashboard you can view your recent orders, manage shipping and billing addresses, and edit your profile credentials.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                  <button
                    onClick={() => handleTabChange('orders')}
                    className="p-4 border border-surface-border bg-surface hover:border-primary text-center space-y-1 transition-colors group cursor-pointer"
                  >
                    <span className="text-[10px] uppercase font-bold text-dark-light group-hover:text-primary">
                      Active Orders
                    </span>
                    <span className="text-2xl font-black text-primary block">
                      {orders.length}
                    </span>
                  </button>

                  <button
                    onClick={() => handleTabChange('messages')}
                    className="p-4 border border-surface-border bg-surface hover:border-primary text-center space-y-1 transition-colors group cursor-pointer relative"
                  >
                    <span className="text-[10px] uppercase font-bold text-dark-light group-hover:text-primary">
                      Seller Chats
                    </span>
                    <span className="text-2xl font-black text-dark group-hover:text-primary block">
                      {Object.keys(chatConversations).length}
                    </span>
                    {totalUnreadMessages > 0 && (
                      <span className="absolute top-2 right-2 bg-primary text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                        {totalUnreadMessages} new
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => handleTabChange('addresses')}
                    className="p-4 border border-surface-border bg-surface hover:border-primary text-center space-y-1 transition-colors group cursor-pointer"
                  >
                    <span className="text-[10px] uppercase font-bold text-dark-light group-hover:text-primary">
                      Saved Addresses
                    </span>
                    <span className="text-2xl font-black text-dark group-hover:text-primary block">
                      {displayAddresses.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange('followed-stores')}
                    className="p-4 border border-surface-border bg-surface hover:border-primary text-center space-y-1 transition-colors group cursor-pointer"
                  >
                    <span className="text-[10px] uppercase font-bold text-dark-light group-hover:text-primary">
                      Followed Stores
                    </span>
                    <span className="text-2xl font-black text-accent block">
                      {mounted ? followedVendorIds.length : 1}
                    </span>
                  </button>
                </div>

                {/* Seller Upgrade / Status Card */}
                <div className="mt-4 p-4 bg-surface-gray border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <ShieldCheck size={18} />
                    </div>
                    <div className="text-xs">
                      {authUser?.vendor ? (
                        <>
                          <h4 className="font-bold uppercase text-dark">
                            Seller Storefront: {authUser.vendor.shop_name}
                          </h4>
                          <p className="text-dark-light mt-0.5">
                            Current status:{' '}
                            <strong className="uppercase text-dark">{authUser.vendor.status}</strong>
                          </p>
                        </>
                      ) : (
                        <>
                          <h4 className="font-bold uppercase text-dark">
                            Sell Your Products on Z-SHOP
                          </h4>
                          <p className="text-dark-light mt-0.5">
                            Upgrade your customer account to a verified merchant storefront with zero registration fees.
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTabChange('become-seller')}
                    className="sqr-btn !py-2 !px-4 text-xs shrink-0"
                  >
                    {authUser?.vendor ? 'View Seller Status' : 'Apply as Vendor'}
                  </button>
                </div>
              </div>
            )}

            {/* 2. Orders Tab (Multi-Vendor Split & Live Package Tracking) */}
            {activeTab === 'orders' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-surface-border gap-2">
                  <div>
                    <h2 className="text-base font-bold uppercase tracking-wider text-dark leading-none">
                      Marketplace Order History ({orders.length})
                    </h2>
                    <p className="text-xs text-dark-light mt-1">
                      Track packages, view delivery timelines per vendor, and manage your invoices.
                    </p>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="p-8 text-center bg-surface-gray border border-surface-border space-y-2">
                    <ShoppingBag size={28} className="mx-auto text-dark-light/50" />
                    <h4 className="text-xs font-bold uppercase text-dark">No orders placed yet</h4>
                    <p className="text-[11px] text-dark-light">
                      Browse verified tech stores and place your first order.
                    </p>
                    <Link href="/shop" className="sqr-btn text-xs py-2 px-4 inline-block mt-2">
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-surface-border">
                      <thead className="bg-surface-gray uppercase font-bold text-[10px] text-dark-muted border-b border-surface-border">
                        <tr>
                          <th className="p-3">Order ID</th>
                          <th className="p-3">Date</th>
                          <th className="p-3">Packages & Sellers</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Total</th>
                          <th className="p-3 text-center">Track & Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-border">
                        {orders.map((order) => {
                          const packages = order.packages || [];
                          const allDelivered = packages.length > 0 && packages.every((p) => p.status === 'Delivered');
                          const hasInTransit = packages.some(
                            (p) => p.status === 'Shipped' || p.status === 'Out for Delivery'
                          );
                          const isCancelled = (order as { rawStatus?: string }).rawStatus === 'cancelled';

                          const statusBadgeClass = allDelivered
                            ? 'bg-emerald-100 text-emerald-800'
                            : isCancelled
                            ? 'bg-red-100 text-red-700'
                            : hasInTransit
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800';

                          const statusText = (order as { statusLabel?: string }).statusLabel || (
                            allDelivered ? 'Delivered' : hasInTransit ? 'In Transit' : 'Processing'
                          );

                          const sellerNames = packages.length > 0
                            ? packages.map((p) => p.vendorName).join(', ')
                            : 'Main Store';

                          return (
                            <tr key={order.id} className="hover:bg-surface-gray/40 transition-colors">
                              <td className="p-3 font-bold text-dark">
                                <button
                                  type="button"
                                  onClick={() => handleOpenTracking(order)}
                                  className="hover:text-primary transition-colors hover:underline text-left"
                                >
                                  #{order.id}
                                </button>
                              </td>
                              <td className="p-3 text-dark-light whitespace-nowrap">
                                {order.createdAt}
                              </td>
                              <td className="p-3">
                                <span className="font-bold text-dark block">
                                  {packages.length} {packages.length === 1 ? 'Package' : 'Packages'}
                                </span>
                                <span className="text-[11px] text-dark-light block truncate max-w-[180px]">
                                  {sellerNames}
                                </span>
                              </td>
                              <td className="p-3 whitespace-nowrap">
                                <span
                                  className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded ${statusBadgeClass}`}
                                >
                                  {statusText}
                                </span>
                              </td>
                              <td className="p-3 font-bold text-primary whitespace-nowrap">
                                {formatPrice(order.grandTotal)}
                              </td>
                              <td className="p-3 text-center whitespace-nowrap space-x-1.5">
                                {(order as { paymentStatusRaw?: string }).paymentStatusRaw === 'pending' &&
                                  onlineGatewayCodes.has(
                                    (order as { paymentMethodRaw?: string }).paymentMethodRaw || ''
                                  ) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handlePayNow(
                                          order as MarketplaceOrder & {
                                            uuid?: string;
                                            paymentMethodRaw?: string;
                                          }
                                        )
                                      }
                                      disabled={payingOrderNumber === order.id}
                                      className="sqr-btn !px-3 !py-1 text-[10px] inline-flex items-center gap-1.5 shadow-2xs disabled:opacity-60"
                                      title="Resume the online payment for this order"
                                    >
                                      <CreditCard size={12} />
                                      <span>
                                        {payingOrderNumber === order.id ? 'Starting…' : 'Pay Now'}
                                      </span>
                                    </button>
                                  )}
                                <button
                                  type="button"
                                  onClick={() => handleOpenTracking(order)}
                                  className="sqr-btn !px-3 !py-1 text-[10px] inline-flex items-center gap-1.5 shadow-2xs"
                                  title="View Multi-Vendor Tracking & Details"
                                >
                                  <Truck size={12} />
                                  <span>Track Order</span>
                                </button>
                                {(order as { rawStatus?: string }).rawStatus === 'delivered' && order.packages?.[0] && (
                                  <button
                                    type="button"
                                    onClick={() => setReturnTarget({ order, pkg: order.packages[0] })}
                                    className="sqr-btn-outline !px-2.5 !py-1 text-[10px] inline-flex items-center"
                                  >
                                    Return Item
                                  </button>
                                )}
                                {(order as { canBeCancelled?: boolean }).canBeCancelled && (
                                  <button
                                    type="button"
                                    onClick={() => handleRequestCancel(order.id)}
                                    className="sqr-btn-outline !px-2.5 !py-1 text-[10px] inline-flex items-center"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 3. Downloads Tab (Official Multi-Vendor Tax Invoices) */}
            {activeTab === 'downloads' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="border-b border-surface-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold uppercase tracking-wider text-dark leading-none">
                      Invoices & Purchase Receipts
                    </h2>
                    <p className="text-xs text-dark-light mt-1">
                      Download official GST/VAT tax invoices, verify multi-vendor escrow payments, and print receipts.
                    </p>
                  </div>
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 border border-emerald-200 rounded font-semibold self-start sm:self-auto">
                    Verified Digital Receipts
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="p-8 text-center bg-surface-gray border border-surface-border text-xs text-dark-light">
                    No orders placed yet. When you place orders, official tax invoices will appear here.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-surface-border">
                      <thead className="bg-surface-gray uppercase font-bold text-[10px] text-dark-muted border-b border-surface-border">
                        <tr>
                          <th className="p-3">Invoice & Order Reference</th>
                          <th className="p-3">Date</th>
                          <th className="p-3">Total Amount</th>
                          <th className="p-3">Payment Method</th>
                          <th className="p-3 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-border">
                        {orders.map((order) => (
                          <tr key={order.id} className="hover:bg-surface-gray/40 transition-colors">
                            <td className="p-3">
                              <span className="font-bold text-dark block">
                                Invoice #INV-{order.id}
                              </span>
                              <span className="text-[11px] text-dark-light">
                                {(order.packages || []).length} Packages • Escrow Verified
                              </span>
                            </td>
                            <td className="p-3 text-dark-light whitespace-nowrap">
                              {order.createdAt}
                            </td>
                            <td className="p-3 font-bold text-primary whitespace-nowrap">
                              {formatPrice(order.grandTotal)}
                            </td>
                            <td className="p-3 text-dark-muted text-[11px] whitespace-nowrap">
                              {order.paymentMethod}
                            </td>
                            <td className="p-3 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedOrderForInvoice(order)}
                                className="sqr-btn px-3 py-1.5 text-[10px] inline-flex items-center gap-1.5 shadow-2xs"
                              >
                                <Printer size={12} />
                                <span>View & Print Invoice</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 4. Messages Tab (Seller Real-time Chat Management) */}
            {activeTab === 'messages' && <AccountMessagesTab />}

            {/* 5. Vouchers & Rewards Tab */}
            {activeTab === 'vouchers' && (
              <div className="space-y-5 animate-fadeIn">
                <div className="border-b border-surface-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold uppercase tracking-wider text-dark leading-none flex items-center gap-2">
                      <Ticket size={18} className="text-primary" />
                      <span>My Vouchers & Store Coupons ({userVouchers.length})</span>
                    </h2>
                    <p className="text-xs text-dark-light mt-1">
                      Collected platform coupons and exclusive seller discounts ready to apply at checkout.
                    </p>
                  </div>

                  <Link
                    href="/shop"
                    className="sqr-btn-outline text-xs py-1.5 px-3 self-start sm:self-auto shrink-0 flex items-center gap-1 font-semibold"
                  >
                    <span>Browse Deals</span>
                  </Link>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-2 border-b border-surface-border pb-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setVoucherFilter('available')}
                    className={`px-3 py-1.5 font-bold transition-colors ${
                      voucherFilter === 'available'
                        ? 'bg-dark text-white'
                        : 'bg-surface-gray text-dark-light hover:text-dark'
                    }`}
                  >
                    Available ({userVouchers.filter((v) => !v.isUsed).length})
                  </button>

                  <button
                    type="button"
                    onClick={() => setVoucherFilter('used')}
                    className={`px-3 py-1.5 font-bold transition-colors ${
                      voucherFilter === 'used'
                        ? 'bg-dark text-white'
                        : 'bg-surface-gray text-dark-light hover:text-dark'
                    }`}
                  >
                    Used ({userVouchers.filter((v) => v.isUsed).length})
                  </button>

                  <button
                    type="button"
                    onClick={() => setVoucherFilter('all')}
                    className={`px-3 py-1.5 font-bold transition-colors ${
                      voucherFilter === 'all'
                        ? 'bg-dark text-white'
                        : 'bg-surface-gray text-dark-light hover:text-dark'
                    }`}
                  >
                    All ({userVouchers.length})
                  </button>
                </div>

                {/* Vouchers Grid */}
                {(() => {
                  const filtered = userVouchers.filter((v) => {
                    if (voucherFilter === 'available') return !v.isUsed;
                    if (voucherFilter === 'used') return v.isUsed;
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="p-8 text-center bg-surface-gray border border-surface-border space-y-2">
                        <Ticket size={28} className="mx-auto text-dark-light/50" />
                        <h4 className="text-xs font-bold uppercase text-dark">
                          No {voucherFilter} vouchers found
                        </h4>
                        <p className="text-[11px] text-dark-light max-w-xs mx-auto">
                          Visit verified vendor stores or product detail pages to collect exclusive promotional discount vouchers.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {filtered.map((v) => (
                        <VoucherCard
                          key={v.id}
                          voucher={v}
                          showUseButton={!v.isUsed}
                          onUse={() =>
                            router.push(
                              v.vendorSlug ? `/vendors/${v.vendorSlug}` : '/shop'
                            )
                          }
                        />
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* 6. Returns & Refunds Tab (Daraz Dispute & Return Center) */}
            {activeTab === 'returns' && <AccountReturnsTab />}

            {/* 7. Followed Stores Tab (Daraz Vendor Follow & Scorecard) */}
            {activeTab === 'followed-stores' && <AccountFollowedStoresTab />}

            {/* Wishlist Tab */}
            {activeTab === 'wishlist' && <AccountWishlistTab />}

            {/* 7. Addresses Tab (With Add / Edit / Delete Features) */}
            {activeTab === 'addresses' && (
              <div className="space-y-5 animate-fadeIn">
                <div className="border-b border-surface-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold uppercase tracking-wider text-dark leading-none">
                      Saved Addresses ({displayAddresses.length})
                    </h2>
                    <p className="text-xs text-dark-light mt-1">
                      Manage your delivery destinations and billing information for faster checkout.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="sqr-btn text-xs py-2 px-3.5 flex items-center gap-1.5 self-start sm:self-auto shrink-0"
                  >
                    <Plus size={14} />
                    <span>Add New Address</span>
                  </button>
                </div>

                {/* Status notice */}
                {addressNotice && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn shadow-sm">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                    <span>{addressNotice}</span>
                  </div>
                )}

                {/* Addresses Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  {displayAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={cn(
                        'border p-4 bg-surface flex flex-col justify-between transition-all duration-200 relative group',
                        addr.isDefault
                          ? 'border-primary/80 shadow-sm'
                          : 'border-surface-border hover:border-dark-light/50'
                      )}
                    >
                      <div>
                        {/* Top Badge & Title Row */}
                        <div className="flex items-start justify-between gap-2 border-b border-surface-border pb-2.5 mb-2.5">
                          <div>
                            <span className="font-bold text-dark uppercase text-xs tracking-wider block">
                              {addr.title}
                            </span>
                            <span className="text-[10px] text-dark-light capitalize font-medium">
                              Type: {addr.type}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {addr.isDefault && (
                              <span className="bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5">
                                Default
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Address Details */}
                        <div className="text-dark-muted leading-relaxed space-y-0.5 text-xs">
                          <p className="font-bold text-dark text-[13px]">{addr.fullName}</p>
                          <p>{addr.street}</p>
                          {addr.apartment && <p>{addr.apartment}</p>}
                          <p>
                            {addr.city}, {addr.state} {addr.zipCode}
                          </p>
                          <p className="font-medium text-dark">{addr.country}</p>
                          <p className="flex items-center gap-1 text-dark-light pt-1">
                            <Phone size={11} />
                            <span>{addr.phone}</span>
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons Footer */}
                      <div className="pt-3 mt-3 border-t border-surface-border flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(addr)}
                            className="p-1.5 border border-surface-border bg-surface-gray hover:bg-primary hover:text-white hover:border-primary text-dark transition-colors flex items-center gap-1 text-[11px] font-semibold"
                            title="Edit Address"
                          >
                            <Pencil size={12} />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="p-1.5 border border-surface-border bg-surface-gray hover:bg-rose-600 hover:text-white hover:border-rose-600 text-dark-light hover:text-white transition-colors flex items-center gap-1 text-[11px]"
                            title="Delete Address"
                          >
                            <Trash2 size={12} />
                            <span>Delete</span>
                          </button>
                        </div>

                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(addr.id)}
                            className="text-[11px] font-semibold text-primary hover:underline"
                          >
                            Set as Default
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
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

                {profileError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle size={16} />
                    <span>{profileError}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        required
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="+880 1712-345678"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={authUser?.email || ''}
                      disabled
                      className="w-full h-9 px-3 border border-surface-border bg-surface-gray text-dark-light cursor-not-allowed"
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
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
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
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New password (min 8 chars)"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="Confirm new password"
                          className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" disabled={profileSaving} className="sqr-btn disabled:opacity-70">
                    {profileSaving ? 'Saving Changes...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}

            {/* 6. Become a Seller / Customer-to-Vendor Upgrade Tab */}
            {activeTab === 'become-seller' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="border-b border-surface-border pb-3">
                  <h2 className="text-base font-bold uppercase tracking-wider text-dark flex items-center gap-2">
                    <ShieldCheck size={18} className="text-primary" />
                    <span>{authUser?.vendor ? 'Seller Application & Store Status' : 'Apply as a Marketplace Seller'}</span>
                  </h2>
                  <p className="text-xs text-dark-light mt-1">
                    {authUser?.vendor
                      ? 'Track your merchant verification status and manage your storefront onboarding.'
                      : 'Complete the onboarding steps below to upgrade your existing customer account into a verified Z-SHOP seller.'}
                  </p>
                </div>

                <VendorOnboardingWizard mode="upgrade" embedded={true} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Address Modal */}
      <Modal
        open={isAddressModalOpen}
        onOpenChange={setIsAddressModalOpen}
        title={editingAddress ? 'Edit Address' : 'Add New Address'}
      >
        <form onSubmit={handleAddressSubmit} className="space-y-4 pt-1 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                Address Label / Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Home, Office, Billing"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                Address Type *
              </label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as any)}
                className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface uppercase font-medium"
              >
                <option value="shipping">Shipping Address</option>
                <option value="billing">Billing Address</option>
                <option value="home">Home</option>
                <option value="office">Office</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                Full Name (Recipient) *
              </label>
              <input
                type="text"
                required
                placeholder="John Doe"
                value={formFullName}
                onChange={(e) => setFormFullName(e.target.value)}
                className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                placeholder="+1 (555) 123-4567"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
              Street Address *
            </label>
            <input
              type="text"
              required
              placeholder="House #, Street name, Area"
              value={formStreet}
              onChange={(e) => setFormStreet(e.target.value)}
              className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
            />
          </div>

          <div>
            <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
              Apartment, Suite, Unit (Optional)
            </label>
            <input
              type="text"
              placeholder="Apt 4B, Floor 3"
              value={formApartment}
              onChange={(e) => setFormApartment(e.target.value)}
              className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="City"
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                State / Division *
              </label>
              <input
                type="text"
                required
                placeholder="State or Region"
                value={formState}
                onChange={(e) => setFormState(e.target.value)}
                className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                Postal / Zip Code *
              </label>
              <input
                type="text"
                required
                placeholder="12345"
                value={formZipCode}
                onChange={(e) => setFormZipCode(e.target.value)}
                className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
              Country *
            </label>
            <input
              type="text"
              required
              placeholder="United States, Bangladesh, etc."
              value={formCountry}
              onChange={(e) => setFormCountry(e.target.value)}
              className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
            />
          </div>

          <div className="pt-2">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-dark">
              <input
                type="checkbox"
                checked={formIsDefault}
                onChange={(e) => setFormIsDefault(e.target.checked)}
                className="accent-primary w-3.5 h-3.5 cursor-pointer"
              />
              <span className="font-semibold text-xs">Set as default {formType} address</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(false)}
              className="sqr-btn-outline py-2 px-4 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="sqr-btn py-2 px-5 text-xs flex items-center gap-1.5"
            >
              <Check size={14} />
              <span>{editingAddress ? 'Update Address' : 'Save Address'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Multi-Vendor Order Tracking & Package Details Modal (Daraz Style) */}
      <OrderTrackingModal
        order={selectedOrderForTracking}
        isOpen={!!selectedOrderForTracking}
        onClose={() => setSelectedOrderForTracking(null)}
      />

      {/* Official Tax Invoice & Cash Receipt Modal */}
      <OrderInvoiceModal
        order={selectedOrderForInvoice}
        isOpen={!!selectedOrderForInvoice}
        onClose={() => setSelectedOrderForInvoice(null)}
      />

      {/* Customer Return Request (RMA) Modal */}
      <ReturnRequestModal
        isOpen={!!returnTarget}
        order={returnTarget?.order || null}
        pkg={returnTarget?.pkg || null}
        onClose={() => setReturnTarget(null)}
        onSuccess={() => {
          loadCustomerOrders();
          handleTabChange('returns');
        }}
      />
    </div>
  );
}

export default function MyAccountPage() {
  return (
    <React.Suspense
      fallback={
        <div className="bg-surface-gray min-h-[400px] flex items-center justify-center text-xs text-dark-light">
          Loading account details...
        </div>
      }
    >
      <MyAccountContent />
    </React.Suspense>
  );
}
