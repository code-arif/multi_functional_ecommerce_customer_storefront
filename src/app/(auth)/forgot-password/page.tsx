'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
  ChevronRight,
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { authApi } from '@/lib/api/modules/auth.api';
import { ApiError } from '@/lib/api/client';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = React.useState<'email' | 'reset'>('email');

  const [email, setEmail] = React.useState('');
  const [code, setCode] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);

  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsLoading(true);

    try {
      const res = await authApi.forgotPassword(email.trim());
      setMessage(res.message || 'If that email is registered, you will receive a password reset OTP.');
      setStep('reset');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not send reset code. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: email.trim(),
        code: code.trim(),
        password,
        password_confirmation: confirmPassword,
      });
      setMessage(res.message || 'Password reset successfully! Redirecting to login...');
      setTimeout(() => {
        router.replace('/login');
      }, 1200);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not reset password. Please verify the OTP code and try again.');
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
            <Link href="/login" className="hover:text-primary transition-colors">
              Sign In
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">Reset Password</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          {message && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold animate-fadeIn shadow-sm flex items-start gap-2">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold animate-fadeIn shadow-sm flex items-start gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
            <div className="border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-8 h-8 rounded-none bg-surface-gray border border-surface-border text-primary flex items-center justify-center">
                  <KeyRound size={16} />
                </div>
                <h1 className="text-lg font-bold uppercase tracking-wider text-dark leading-none">
                  {step === 'email' ? 'Forgot Password' : 'Reset Password'}
                </h1>
              </div>
              <p className="text-xs text-dark-light">
                {step === 'email'
                  ? 'Enter your registered email address to receive a 6-digit verification OTP.'
                  : `Enter the 6-digit OTP sent to ${email} and choose a new password.`}
              </p>
            </div>

            {step === 'email' ? (
              <form onSubmit={handleSendOtp} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                    Registered Email *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark"
                    />
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="sqr-btn w-full py-2.5 text-center text-xs tracking-wider flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isLoading && <Loader2 size={14} className="animate-spin" />}
                  <span>{isLoading ? 'Sending OTP...' : 'Send Reset OTP'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                    6-Digit OTP Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full h-10 px-3.5 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark tracking-widest font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder="Minimum 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 px-3.5 pl-9 pr-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark"
                    />
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-light hover:text-dark"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-10 px-3.5 pl-9 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark"
                    />
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep('email')}
                    className="sqr-btn-outline px-4 py-2.5 text-xs"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="sqr-btn flex-1 py-2.5 text-center text-xs tracking-wider flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isLoading && <Loader2 size={14} className="animate-spin" />}
                    <span>{isLoading ? 'Resetting...' : 'Reset Password'}</span>
                  </button>
                </div>
              </form>
            )}

            <div className="pt-4 border-t border-surface-border text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-dark-light hover:text-primary transition-colors"
              >
                <ArrowLeft size={13} />
                <span>Return to Sign In</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
