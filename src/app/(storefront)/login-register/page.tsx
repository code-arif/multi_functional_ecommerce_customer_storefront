'use client';

import * as React from 'react';
import Link from 'next/link';
import { Home, ChevronRight, Lock, User, Mail, ShieldCheck } from 'lucide-react';

export default function LoginRegisterPage() {
  const [loginEmail, setLoginEmail] = React.useState('');
  const [loginPassword, setLoginPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);

  const [regName, setRegName] = React.useState('');
  const [regEmail, setRegEmail] = React.useState('');
  const [regPassword, setRegPassword] = React.useState('');
  const [regConfirmPassword, setRegConfirmPassword] = React.useState('');

  const [message, setMessage] = React.useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('Logged in successfully! Redirecting...');
    setTimeout(() => {
      window.location.href = '/my-account';
    }, 1000);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword !== regConfirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    setMessage('Account created successfully! Welcome to Z-SHOP.');
    setTimeout(() => {
      window.location.href = '/my-account';
    }, 1000);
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
            <span className="text-dark font-semibold">Login / Register</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        {message && (
          <div className="max-w-4xl mx-auto mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center animate-fadeIn">
            {message}
          </div>
        )}

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Sign In Form */}
          <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-4">
            <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
              Sign In to Your Account
            </h2>

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer text-dark-muted">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-primary"
                  />
                  <span>Remember Me</span>
                </label>
                <a href="#" className="text-primary hover:underline font-semibold">
                  Forgot Password?
                </a>
              </div>

              <button type="submit" className="sqr-btn w-full py-2.5 text-center">
                Sign In
              </button>
            </form>
          </div>

          {/* Registration Form */}
          <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-4">
            <h2 className="text-base font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-3">
              Create a New Account
            </h2>

            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Create password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Repeat password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-dark-muted">
                  <input type="checkbox" defaultChecked className="accent-primary" />
                  <span>Subscribe to newsletter and seller promo updates</span>
                </label>
              </div>

              <button type="submit" className="sqr-btn w-full py-2.5 text-center">
                Register Account
              </button>
            </form>
          </div>
        </div>

        {/* Vendor CTA card */}
        <div className="max-w-4xl mx-auto mt-8 p-6 bg-primary-light border border-primary/20 text-center flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-left">
            <ShieldCheck size={32} className="text-primary shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-dark uppercase">Want to sell on Z-SHOP?</h4>
              <p className="text-xs text-dark-light">
                Reach thousands of buyers by creating an authorized marketplace seller account.
              </p>
            </div>
          </div>
          <Link href="/vendor-register" className="sqr-btn shrink-0">
            Apply as a Vendor
          </Link>
        </div>
      </div>
    </div>
  );
}
