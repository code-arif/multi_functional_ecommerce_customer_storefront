'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Phone,
  ChevronDown,
  User,
  Heart,
  ShoppingBag,
  ShoppingCart,
  ShieldCheck,
  LogIn,
  LogOut,
  UserPlus,
  HelpCircle,
  LifeBuoy,
  Headphones,
  Truck,
  Package,
  CreditCard,
  RotateCcw,
  MessageSquare,
  Ticket,
  Store,
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useAuthStore } from '@/store/auth-store';
import { notifyAlert } from '@/lib/sweetalert';

export const TopBar: React.FC = () => {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const isLoggedIn = hasHydrated && isAuthenticated && Boolean(user);
  const firstName = user?.name?.split(' ')[0] || 'Account';

  const handleLogout = async () => {
    await logout();
    notifyAlert({
      title: 'Signed Out',
      text: 'You have been logged out safely.',
      icon: 'success',
      timer: 1500,
    });
    router.push('/login');
  };

  return (
    <div className="bg-surface-gray border-b border-surface-border text-xs text-dark-muted hidden md:block">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-9">
          {/* Left contact info */}
          <div className="flex items-center gap-6">
            <a
              href="mailto:support@zshop.com"
              className="flex items-center gap-1.5 hover:text-primary transition-colors duration-300 ease-in-out outline-none focus:outline-none"
            >
              <Mail size={13} className="text-primary" />
              <span>support@zshop.com</span>
            </a>
            <a
              href="tel:0123456789"
              className="flex items-center gap-1.5 hover:text-primary transition-colors duration-300 ease-in-out outline-none focus:outline-none"
            >
              <Phone size={13} className="text-primary" />
              <span>+1 (800) 123-4567</span>
            </a>
            <span className="text-surface-border">|</span>
            <div className="flex items-center gap-4 text-dark-muted font-medium">
              <Link
                href="/about-us"
                className="hover:text-primary transition-colors duration-200"
              >
                About Us
              </Link>
              <Link
                href="/blog"
                className="hover:text-primary transition-colors duration-200"
              >
                Blog
              </Link>
              <Link
                href="/contact-us"
                className="hover:text-primary transition-colors duration-200"
              >
                Contact
              </Link>
            </div>
          </div>

          {/* Right menus */}
          <div className="flex items-center gap-4">
            {/* Help & Support Dropdown */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-1 uppercase hover:text-primary transition-all duration-300 ease-in-out font-medium outline-none focus:outline-none focus:ring-0 focus-visible:outline-none cursor-pointer">
                  <HelpCircle size={13} />
                  <span>Help & Support</span>
                  <ChevronDown size={12} />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="z-50 min-w-[200px] bg-surface py-2 shadow-dropdown border border-surface-border text-xs animate-fadeIn outline-none focus:outline-none focus:ring-0 focus-visible:outline-none">
                  {/* Help Center */}
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/contact-us"
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    >
                      <LifeBuoy size={14} className="text-primary" />
                      <span>Help Center</span>
                    </Link>
                  </DropdownMenu.Item>

                  {/* Contact Customer Care */}
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/contact-us"
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    >
                      <Headphones size={14} className="text-primary" />
                      <span>Contact Customer Care</span>
                    </Link>
                  </DropdownMenu.Item>

                  {/* Shipping & Delivery */}
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/about-us"
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    >
                      <Truck size={14} className="text-primary" />
                      <span>Shipping & Delivery</span>
                    </Link>
                  </DropdownMenu.Item>

                  {/* Order */}
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/my-account?tab=orders"
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    >
                      <Package size={14} className="text-primary" />
                      <span>Track & Manage Orders</span>
                    </Link>
                  </DropdownMenu.Item>

                  {/* Payment */}
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/checkout"
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    >
                      <CreditCard size={14} className="text-primary" />
                      <span>Payment</span>
                    </Link>
                  </DropdownMenu.Item>

                  {/* Returns & Refunds */}
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/my-account?tab=returns"
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    >
                      <RotateCcw size={14} className="text-primary" />
                      <span>Returns & Refunds</span>
                    </Link>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            {!isLoggedIn && (
              <>
                <span className="text-surface-border">|</span>

                {/* Become a Seller Button next to My Account */}
                <Link
                  href="/vendor-register"
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 hover:bg-primary hover:text-white transition-all duration-300 ease-in-out rounded-sm outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                >
                  <ShieldCheck size={13} />
                  <span>Become a Seller</span>
                </Link>
              </>
            )}

            <span className="text-surface-border">|</span>

            {/* Auth vs Unauth Account Controls */}
            {isLoggedIn ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="flex items-center gap-1.5 uppercase hover:text-primary transition-all duration-300 ease-in-out font-semibold text-dark outline-none focus:outline-none focus:ring-0 focus-visible:outline-none cursor-pointer">
                    <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center uppercase">
                      {firstName.charAt(0)}
                    </span>
                    <span>Hi, {firstName}</span>
                    <ChevronDown size={12} />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content className="z-50 min-w-[205px] bg-surface py-2 shadow-dropdown border border-surface-border text-xs animate-fadeIn outline-none focus:outline-none focus:ring-0 focus-visible:outline-none">
                    <div className="px-4 py-2 border-b border-surface-border mb-1">
                      <p className="font-bold text-dark truncate">{user?.name}</p>
                      <p className="text-[10px] text-dark-light truncate">{user?.email}</p>
                    </div>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/my-account"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <User size={13} className="text-dark-light" />
                        <span>My Profile & Orders</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/my-account?tab=messages"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <MessageSquare size={13} className="text-dark-light" />
                        <span>Messages & Chats</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/my-account?tab=vouchers"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <Ticket size={13} className="text-dark-light" />
                        <span>My Vouchers & Rewards</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/my-account?tab=returns"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <RotateCcw size={13} className="text-dark-light" />
                        <span>Returns & Refunds</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/my-account?tab=followed-stores"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <Store size={13} className="text-dark-light" />
                        <span>Followed Stores</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/cart"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <ShoppingCart size={13} className="text-dark-light" />
                        <span>Shopping Cart</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/my-account?tab=wishlist"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <Heart size={13} className="text-dark-light" />
                        <span>Wishlist</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <Link
                        href="/checkout"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface-gray hover:text-primary transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none"
                      >
                        <ShoppingBag size={13} className="text-dark-light" />
                        <span>Checkout</span>
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className="h-px bg-surface-border my-1.5" />

                    <DropdownMenu.Item asChild>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-1.5 hover:bg-rose-50 text-rose-600 font-semibold transition-all duration-300 ease-in-out cursor-pointer capitalize outline-none focus:outline-none text-left"
                      >
                        <LogOut size={13} />
                        <span>Log Out</span>
                      </button>
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="flex items-center gap-1 uppercase font-semibold hover:text-primary transition-colors"
                >
                  <LogIn size={13} />
                  <span>Login</span>
                </Link>
                <span className="text-surface-border">/</span>
                <Link
                  href="/register"
                  className="flex items-center gap-1 uppercase font-semibold text-primary hover:underline transition-colors"
                >
                  <UserPlus size={13} />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
