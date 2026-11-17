'use client';

import * as React from 'react';
import Link from 'next/link';
import { Mail, Phone, ChevronDown, User, Heart, ShoppingBag, ShieldCheck } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useUIStore } from '@/store/ui-store';

export const TopBar: React.FC = () => {
  const { selectedCurrency, setCurrency, selectedLanguage, setLanguage } = useUIStore();

  return (
    <div className="bg-surface-gray border-b border-surface-border text-xs text-dark-muted hidden md:block">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-9">
          {/* Left contact info */}
          <div className="flex items-center gap-6">
            <a
              href="mailto:support@zshop.com"
              className="flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Mail size={13} className="text-primary" />
              <span>support@zshop.com</span>
            </a>
            <a
              href="tel:0123456789"
              className="flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Phone size={13} className="text-primary" />
              <span>+1 (800) 123-4567</span>
            </a>
          </div>

          {/* Right menus */}
          <div className="flex items-center gap-5">
            {/* Currency Selector */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-1 uppercase hover:text-primary transition-colors focus:outline-none">
                  <span>{selectedCurrency}</span>
                  <ChevronDown size={12} />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="z-50 min-w-[90px] bg-surface p-1 shadow-dropdown border border-surface-border text-xs animate-fadeIn">
                  {['USD', 'EUR', 'GBP'].map((curr) => (
                    <DropdownMenu.Item
                      key={curr}
                      onClick={() => setCurrency(curr)}
                      className="px-3 py-1.5 cursor-pointer hover:bg-surface-gray hover:text-primary outline-none"
                    >
                      {curr}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <span className="text-surface-border">|</span>

            {/* Language Selector */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-1 uppercase hover:text-primary transition-colors focus:outline-none">
                  <span>{selectedLanguage}</span>
                  <ChevronDown size={12} />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="z-50 min-w-[100px] bg-surface p-1 shadow-dropdown border border-surface-border text-xs animate-fadeIn">
                  {['English', 'Spanish', 'French'].map((lang) => (
                    <DropdownMenu.Item
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      className="px-3 py-1.5 cursor-pointer hover:bg-surface-gray hover:text-primary outline-none"
                    >
                      {lang}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <span className="text-surface-border">|</span>

            {/* User Account Dropdown */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-1 uppercase hover:text-primary transition-colors font-medium focus:outline-none">
                  <User size={13} />
                  <span>My Account</span>
                  <ChevronDown size={12} />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="z-50 min-w-[160px] bg-surface py-2 shadow-dropdown border border-surface-border text-xs animate-fadeIn">
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/my-account"
                      className="block px-4 py-2 hover:bg-surface-gray hover:text-primary cursor-pointer capitalize"
                    >
                      My Profile & Orders
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/login"
                      className="block px-4 py-2 hover:bg-surface-gray hover:text-primary cursor-pointer capitalize"
                    >
                      Login
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/register"
                      className="block px-4 py-2 hover:bg-surface-gray hover:text-primary cursor-pointer capitalize"
                    >
                      Register
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="h-px bg-surface-border my-1" />
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/vendor-register"
                      className="flex items-center gap-1.5 px-4 py-2 text-primary font-semibold hover:bg-primary-light cursor-pointer"
                    >
                      <ShieldCheck size={14} />
                      <span>Become a Vendor</span>
                    </Link>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <span className="text-surface-border">|</span>

            {/* Quick Links */}
            <Link
              href="/wishlist"
              className="flex items-center gap-1 uppercase hover:text-primary transition-colors"
            >
              <Heart size={13} />
              <span>Wishlist</span>
            </Link>

            <Link
              href="/checkout"
              className="flex items-center gap-1 uppercase hover:text-primary transition-colors"
            >
              <ShoppingBag size={13} />
              <span>Checkout</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
