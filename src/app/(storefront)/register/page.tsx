'use client';

import * as React from 'react';
import Link from 'next/link';
import { Home, ChevronRight, Lock, Mail, User, Eye, EyeOff, ShieldCheck, ArrowRight, UserCheck } from 'lucide-react';

export default function RegisterPage() {
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [agreeTerms, setAgreeTerms] = React.useState(true);
  const [subscribeNewsletter, setSubscribeNewsletter] = React.useState(true);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify both fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (!agreeTerms) {
      setError('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }

    setIsLoading(true);
    setMessage('Creating your Z-SHOP account...');
    setTimeout(() => {
      setMessage('Account created successfully! Welcome to Z-SHOP.');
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
            <span className="text-dark font-semibold">Account Registration</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          {/* Success Notification */}
          {message && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center animate-fadeIn shadow-sm flex items-center justify-center gap-2">
              <UserCheck size={16} className="text-emerald-600" />
              <span>{message}</span>
            </div>
          )}

          {/* Error Notification */}
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold text-center animate-fadeIn shadow-sm">
              {error}
            </div>
          )}

          {/* Register Card */}
          <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
            <div className="border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-8 h-8 rounded-none bg-surface-gray border border-surface-border text-primary flex items-center justify-center">
                  <User size={16} />
                </div>
                <h1 className="text-lg font-bold uppercase tracking-wider text-dark leading-none">
                  Create Account
                </h1>
              </div>
              <p className="text-xs text-dark-light">
                Sign up today to track orders, save your wishlist, and enjoy faster checkout.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark placeholder:text-dark-light/50 transition-colors"
                  />
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                </div>
              </div>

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
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Create a strong password (min 6 chars)"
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

              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark placeholder:text-dark-light/50 transition-colors"
                  />
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-dark-muted select-none">
                  <input
                    type="checkbox"
                    checked={subscribeNewsletter}
                    onChange={(e) => setSubscribeNewsletter(e.target.checked)}
                    className="accent-primary w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className="text-xs">Subscribe to weekly deals & seller promotions</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-dark-muted select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="accent-primary w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className="text-xs">
                    I agree to Z-SHOP&apos;s{' '}
                    <a href="#" className="text-primary hover:underline font-semibold">Terms of Service</a> &{' '}
                    <a href="#" className="text-primary hover:underline font-semibold">Privacy Policy</a>
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="sqr-btn w-full py-2.5 text-center text-xs tracking-wider"
              >
                {isLoading ? 'Creating Account...' : 'Register Account'}
              </button>
            </form>

            {/* Switch to Login */}
            <div className="pt-5 border-t border-surface-border text-center space-y-3">
              <p className="text-xs text-dark-light">
                Already registered with an account?
              </p>
              <Link
                href="/login"
                className="sqr-btn-outline w-full py-2.5 text-center text-xs flex items-center justify-center gap-1.5"
              >
                <span>Sign In to Your Account</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          {/* Vendor Notice */}
          <div className="mt-6 p-4 bg-surface border border-surface-border text-center flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 text-left">
              <ShieldCheck size={24} className="text-primary shrink-0" />
              <div>
                <h4 className="font-bold text-xs text-dark uppercase">Interested in Selling?</h4>
                <p className="text-[11px] text-dark-light">Join as an authorized merchant and sell your products.</p>
              </div>
            </div>
            <Link
              href="/vendor-register"
              className="text-xs font-bold uppercase text-primary hover:underline shrink-0"
            >
              Apply as Vendor →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
