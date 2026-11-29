'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Heart,
  ArrowRight,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { useAuthStore } from '@/store/auth-store';
import { useAuthModalStore } from '@/store/auth-modal-store';
import { ApiError } from '@/lib/api/client';

export const QuickLoginModal: React.FC = () => {
  const pathname = usePathname();
  const login = useAuthStore((state) => state.login);
  const { isOpen, title, message, closeQuickLogin, completeQuickLogin } =
    useAuthModalStore();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setError(null);
      setFieldErrors({});
    }
  }, [isOpen]);

  const currentUrl =
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}`
      : pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login(
        {
          email: email.trim(),
          password,
          device_name: 'customer-web',
        },
        rememberMe
      );

      setPassword('');
      await completeQuickLogin();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.errors) {
          setFieldErrors(err.errors);
        }
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          closeQuickLogin();
        }
      }}
      maxWidth="max-w-md"
    >
      <div className="space-y-5">
        {/* Header */}
        <div className="text-center border-b border-surface-border pb-4">
          <div className="w-11 h-11 mx-auto mb-3 bg-primary-light border border-primary/20 text-primary rounded-full flex items-center justify-center">
            <Heart size={20} className="fill-primary/20" />
          </div>
          <h2 className="text-lg font-extrabold text-dark uppercase tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-dark-light mt-1 leading-relaxed">
            {message}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Quick Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-[11px] uppercase text-dark block mb-1.5">
              Email Address <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light"
              />
              <input
                type="email"
                required
                autoFocus
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className="w-full h-10 pl-9 pr-4 border border-surface-border text-xs bg-surface focus:outline-none focus:border-primary disabled:opacity-60"
              />
            </div>
            {fieldErrors.email?.[0] && (
              <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.email[0]}</p>
            )}
          </div>

          <div>
            <label className="font-bold text-[11px] uppercase text-dark block mb-1.5">
              Password <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="w-full h-10 pl-9 pr-10 border border-surface-border text-xs bg-surface focus:outline-none focus:border-primary disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-light hover:text-dark focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {fieldErrors.password?.[0] && (
              <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.password[0]}</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer text-dark-muted select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-primary w-3.5 h-3.5"
              />
              <span>Remember me</span>
            </label>

            <Link
              href={`/login?redirect=${encodeURIComponent(currentUrl)}`}
              onClick={closeQuickLogin}
              className="text-primary font-semibold hover:underline"
            >
              Open Full Login
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="sqr-btn w-full h-10 flex items-center justify-center gap-2 font-bold text-xs tracking-wider disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>SIGNING IN...</span>
              </>
            ) : (
              <>
                <span>SIGN IN & CONTINUE</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* Footer links */}
        <div className="pt-3 border-t border-surface-border text-center space-y-2 text-xs">
          <p className="text-dark-muted">
            New to Z-SHOP?{' '}
            <Link
              href={`/register?redirect=${encodeURIComponent(currentUrl)}`}
              onClick={closeQuickLogin}
              className="text-primary font-bold hover:underline"
            >
              Create Account
            </Link>
          </p>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-dark-light">
            <ShieldCheck size={13} className="text-emerald-600" />
            <span>Encrypted authentication · Stay right on this page</span>
          </div>
        </div>
      </div>
    </Modal>
  );
};
