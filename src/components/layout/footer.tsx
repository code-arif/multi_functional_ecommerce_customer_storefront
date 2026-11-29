'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Send,
  CheckCircle,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = React.useState('');
  const [subscribed, setSubscribed] = React.useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="mt-auto bg-surface border-t border-surface-border">
      {/* Footer Top Newsletter Bar (Black background matching Z-SHOP) */}
      <div className="bg-dark text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Newsletter Title */}
            <div className="flex items-center gap-4 text-center lg:text-left">
              <div className="w-12 h-12 bg-primary/20 text-primary flex items-center justify-center shrink-0">
                <Mail size={24} />
              </div>
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                  Sign Up For Newsletter
                </h4>
                <p className="text-xs text-gray-400 mt-0.5">
                  Get instant updates on daily deals, flash sales, and new vendor launches.
                </p>
              </div>
            </div>

            {/* Newsletter Form */}
            <div className="w-full lg:max-w-md">
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 h-10 px-4 text-xs text-dark bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 px-6 bg-primary text-white hover:bg-primary-hover transition-colors font-bold uppercase text-xs tracking-wider flex items-center gap-1.5 focus:outline-none"
                >
                  <span>Subscribe</span>
                  <Send size={12} />
                </button>
              </form>
              {subscribed && (
                <div className="flex items-center gap-1.5 text-xs text-accent mt-2 animate-fadeIn font-semibold">
                  <CheckCircle size={14} />
                  <span>Thank you for subscribing to Z-SHOP updates!</span>
                </div>
              )}
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {[
                { icon: <Facebook size={16} />, label: 'Facebook', href: '#' },
                { icon: <Twitter size={16} />, label: 'Twitter', href: '#' },
                { icon: <Instagram size={16} />, label: 'Instagram', href: '#' },
                { icon: <Youtube size={16} />, label: 'Youtube', href: '#' },
              ].map((s, idx) => (
                <a
                  key={idx}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary text-white flex items-center justify-center transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Widget Area */}
      <div className="py-12 bg-surface text-xs">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Widget 1: Contact Us */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5">
                Contact Us
              </h4>
              <ul className="space-y-2.5 text-dark-light">
                <li className="flex items-start gap-2.5">
                  <MapPin size={15} className="text-primary shrink-0 mt-0.5" />
                  <span>1234 Tech Blvd, Suite 500, San Jose, CA, USA</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone size={15} className="text-primary shrink-0" />
                  <span>+1 (800) 123-4567</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail size={15} className="text-primary shrink-0" />
                  <span>support@zshop.com</span>
                </li>
              </ul>
              <div>
                <Link
                  href="/contact-us"
                  className="inline-block text-[11px] font-bold uppercase text-primary hover:underline"
                >
                  Open in Google Maps →
                </Link>
              </div>
            </div>

            {/* Widget 2: My Account */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5">
                My Account
              </h4>
              <ul className="space-y-2 text-dark-light capitalize">
                <li>
                  <Link href="/my-account" className="hover:text-primary transition-colors">
                    Dashboard & Orders
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-primary transition-colors">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-primary transition-colors">
                    Checkout
                  </Link>
                </li>
                <li>
                  <Link href="/my-account?tab=wishlist" className="hover:text-primary transition-colors">
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="hover:text-primary transition-colors">
                    Compare Products
                  </Link>
                </li>
              </ul>
            </div>

            {/* Widget 3: Marketplace & Vendors */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5">
                Marketplace
              </h4>
              <ul className="space-y-2 text-dark-light capitalize">
                <li>
                  <Link href="/vendors" className="hover:text-primary transition-colors">
                    All Vendors Directory
                  </Link>
                </li>
                <li>
                  <Link href="/vendor-register" className="hover:text-primary transition-colors font-semibold text-primary">
                    Become a Vendor (Sell on Z-SHOP)
                  </Link>
                </li>
                <li>
                  <Link href="/about-us" className="hover:text-primary transition-colors">
                    About Our Platform
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-primary transition-colors">
                    Tech & News Blog
                  </Link>
                </li>
                <li>
                  <Link href="/contact-us" className="hover:text-primary transition-colors">
                    Help & Customer Support
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-primary transition-colors">
                    Terms & Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Widget 4: Product Categories */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2.5">
                Top Categories
              </h4>
              <ul className="space-y-2 text-dark-light capitalize">
                <li>
                  <Link href="/shop?category=computer-laptops" className="hover:text-primary transition-colors">
                    Computers & Laptops
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=smartphones-tablets" className="hover:text-primary transition-colors">
                    Smartphones & Tablets
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=cameras-photography" className="hover:text-primary transition-colors">
                    Cameras & Photography
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=headphones-audio" className="hover:text-primary transition-colors">
                    Headphones & Audio
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=smartwatches" className="hover:text-primary transition-colors">
                    Smartwatches & Wearables
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="bg-surface-gray py-4 border-t border-surface-border text-xs text-dark-light">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-center sm:text-left">
              &copy; {new Date().getFullYear()} <span className="font-bold text-dark">Z-SHOP</span>. All Rights Reserved. Built with Next.js & Tailwind CSS.
            </p>

            <div className="relative w-64 h-6">
              <Image
                src="/images/payment.png"
                alt="Supported Payment Methods"
                fill
                sizes="256px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
