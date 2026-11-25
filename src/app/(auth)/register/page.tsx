'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Home,
  ChevronRight,
  Lock,
  Mail,
  User,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { ApiError } from '@/lib/api/client';

function getSafeRedirectPath(rawRedirect: string | null): string {
  if (!rawRedirect) return '/my-account';
  if (rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')) {
    return rawRedirect;
  }
  return '/my-account';
}

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registerCustomer = useAuthStore((state) => state.register);

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [agreeTerms, setAgreeTerms] = React.useState(true);
  const [subscribeNewsletter, setSubscribeNewsletter] = React.useState(true);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = React.useState(false);

  const redirectTarget = getSafeRedirectPath(searchParams.get('redirect'));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setFieldErrors({});

    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify both fields.');
      return;
    }

    if (!agreeTerms) {
      setError('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }

    setIsLoading(true);

    try {
      await registerCustomer({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() ? phone.trim() : undefined,
        password,
        password_confirmation: confirmPassword,
      });

      setMessage('Account created successfully! Welcome to Z-SHOP.');
      router.replace(redirectTarget);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.errors) {
          setFieldErrors(err.errors);
        }
      } else {
        setError('Failed to create account. Please try again.');
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface-gray pb-16">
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
              <UserCheck size={16} className="text-emerald-600 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {/* Error Notification */}
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold animate-fadeIn shadow-sm flex items-start gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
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
                    maxLength={100}
                    autoComplete="name"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark placeholder:text-dark-light/50 transition-colors"
                  />
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                </div>
                {fieldErrors.name?.[0] && (
                  <p className="mt-1 text-[11px] text-rose-600 font-medium">{fieldErrors.name[0]}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark placeholder:text-dark-light/50 transition-colors"
                  />
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                </div>
                {fieldErrors.email?.[0] && (
                  <p className="mt-1 text-[11px] text-rose-600 font-medium">{fieldErrors.email[0]}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Phone Number <span className="normal-case font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    maxLength={20}
                    autoComplete="tel"
                    placeholder="+880 1712-345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark placeholder:text-dark-light/50 transition-colors"
                  />
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                </div>
                {fieldErrors.phone?.[0] && (
                  <p className="mt-1 text-[11px] text-rose-600 font-medium">{fieldErrors.phone[0]}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Create a strong password (min 8 chars)"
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
                {fieldErrors.password?.[0] && (
                  <p className="mt-1 text-[11px] text-rose-600 font-medium">{fieldErrors.password[0]}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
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
                    <Link href="/about-us" className="text-primary hover:underline font-semibold">
                      Terms of Service
                    </Link>{' '}
                    &{' '}
                    <Link href="/about-us" className="text-primary hover:underline font-semibold">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="sqr-btn w-full py-2.5 text-center text-xs tracking-wider flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isLoading && <Loader2 size={14} className="animate-spin" />}
                <span>{isLoading ? 'Creating Account...' : 'Register Account'}</span>
              </button>
            </form>

            {/* Switch to Login */}
            <div className="pt-5 border-t border-surface-border text-center space-y-3">
              <p className="text-xs text-dark-light">
                Already registered with an account?
              </p>
              <Link
                href={
                  searchParams.get('redirect')
                    ? `/login?redirect=${encodeURIComponent(searchParams.get('redirect')!)}`
                    : '/login'
                }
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

export default function RegisterPage() {
  return (
    <React.Suspense
      fallback={
        <div className="bg-surface-gray min-h-[50vh] flex items-center justify-center">
          <Loader2 size={24} className="text-primary animate-spin" />
        </div>
      }
    >
      <RegisterFormContent />
    </React.Suspense>
  );
}
