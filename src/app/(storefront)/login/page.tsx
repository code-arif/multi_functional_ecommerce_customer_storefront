'use client';

import * as React from 'react';
import Link from 'next/link';
import { Home, ChevronRight, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, UserCheck } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('Signing in to your account...');
    setTimeout(() => {
      setMessage('Signed in successfully! Redirecting to My Account...');
      setTimeout(() => {
        window.location.href = '/my-account';
      }, 800);
    }, 600);
  };

  return (
    <div className="bg-surface-gray min-h-[calc(100vh-280px)] pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface border-b border-surface-border py-3.5 mb-8">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">Account Login</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          {/* Notification */}
          {message && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center animate-fadeIn shadow-sm flex items-center justify-center gap-2">
              <UserCheck size={16} className="text-emerald-600" />
              <span>{message}</span>
            </div>
          )}

          {/* Login Card */}
          <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
            <div className="border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-8 h-8 rounded-none bg-surface-gray border border-surface-border text-primary flex items-center justify-center">
                  <Lock size={16} />
                </div>
                <h1 className="text-lg font-bold uppercase tracking-wider text-dark leading-none">
                  Sign In
                </h1>
              </div>
              <p className="text-xs text-dark-light">
                Welcome back! Please enter your credentials to access your account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark placeholder:text-dark-light/50 transition-colors"
                  />
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block font-semibold uppercase text-[10px] text-dark-light">
                    Password *
                  </label>
                  <a href="#" className="text-[11px] text-primary hover:underline font-semibold">
                    Forgot Password?
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-10 px-3.5 pl-9 pr-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark placeholder:text-dark-light/50 transition-colors"
                  />
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-light hover:text-dark focus:outline-none transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-dark-muted select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-primary w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className="text-xs">Keep me signed in on this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="sqr-btn w-full py-2.5 text-center text-xs tracking-wider"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            {/* Switch to Register */}
            <div className="pt-5 border-t border-surface-border text-center space-y-3">
              <p className="text-xs text-dark-light">
                Don&apos;t have an account yet?
              </p>
              <Link
                href="/register"
                className="sqr-btn-outline w-full py-2.5 text-center text-xs flex items-center justify-center gap-1.5"
              >
                <span>Create New Account</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          {/* Vendor Notice */}
          <div className="mt-6 p-4 bg-surface border border-surface-border text-center flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 text-left">
              <ShieldCheck size={24} className="text-primary shrink-0" />
              <div>
                <h4 className="font-bold text-xs text-dark uppercase">Sell on Z-SHOP</h4>
                <p className="text-[11px] text-dark-light">Open your verified merchant storefront.</p>
              </div>
            </div>
            <Link
              href="/vendor-register"
              className="text-xs font-bold uppercase text-primary hover:underline shrink-0"
            >
              Become a Vendor →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
