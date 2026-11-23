'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Home,
  ChevronRight,
  Store,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Building2,
  User,
  CreditCard,
  FileText,
  Upload,
  Check,
  Percent,
  Clock,
  HelpCircle,
  Download,
  AlertCircle,
  DollarSign,
  Truck,
  Sparkles,
} from 'lucide-react';
import { MOCK_CATEGORIES } from '@/data/mock-data';
import { cn } from '@/lib/utils';
import { notifyAlert } from '@/lib/sweetalert';

interface VendorApplicationData {
  // Step 1
  storeName: string;
  storeSlug: string;
  businessType: string;
  primaryCategory: string;
  expectedSkuCount: string;
  storeBio: string;
  // Step 2
  ownerFullName: string;
  businessEmail: string;
  businessPhone: string;
  nidOrPassport: string;
  tradeLicenseNumber: string;
  warehouseAddress: string;
  district: string;
  // Step 3
  payoutMethod: string;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  branchName: string;
  routingNumber: string;
  payoutFrequency: string;
  // Step 4
  agreedToTerms: boolean;
  agreedToCommission: boolean;
  tradeLicenseUploaded: boolean;
  nidUploaded: boolean;
}

const INITIAL_DATA: VendorApplicationData = {
  storeName: '',
  storeSlug: '',
  businessType: 'Sole Proprietorship / Individual',
  primaryCategory: MOCK_CATEGORIES[0]?.name || 'Cameras & Photography',
  expectedSkuCount: '50 - 200 Products',
  storeBio: '',
  ownerFullName: '',
  businessEmail: '',
  businessPhone: '',
  nidOrPassport: '',
  tradeLicenseNumber: '',
  warehouseAddress: '',
  district: 'Dhaka',
  payoutMethod: 'Bank Wire Transfer',
  bankName: 'City Bank',
  accountTitle: '',
  accountNumber: '',
  branchName: 'Gulshan Branch',
  routingNumber: '',
  payoutFrequency: 'Weekly (Every Monday)',
  agreedToTerms: false,
  agreedToCommission: false,
  tradeLicenseUploaded: true, // Seeded mock
  nidUploaded: true, // Seeded mock
};

const DISTRICTS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Gazipur',
  'Narayanganj',
];

const BD_BANKS = [
  'City Bank',
  'BRAC Bank',
  'Dutch-Bangla Bank',
  'Eastern Bank (EBL)',
  'Dhaka Bank',
  'Standard Chartered',
  'Islami Bank Bangladesh',
  'Mutual Trust Bank (MTB)',
];

export default function VendorRegisterPage() {
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [formData, setFormData] = React.useState<VendorApplicationData>(INITIAL_DATA);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submittedData, setSubmittedData] = React.useState<{
    refCode: string;
    submittedAt: string;
  } | null>(null);

  // Auto-generate slug when store name updates
  const handleStoreNameChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    setFormData((prev) => ({
      ...prev,
      storeName: val,
      storeSlug: slug,
    }));
  };

  const handleNext = () => {
    // Step validation
    if (currentStep === 1) {
      if (!formData.storeName.trim()) {
        notifyAlert({ title: 'Store Name Required', text: 'Please enter your unique store name.', icon: 'warning' });
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.ownerFullName.trim() || !formData.businessEmail.trim() || !formData.businessPhone.trim()) {
        notifyAlert({ title: 'Incomplete Details', text: 'Please complete all required owner and contact fields.', icon: 'warning' });
        return;
      }
    } else if (currentStep === 3) {
      if (!formData.accountTitle.trim() || !formData.accountNumber.trim()) {
        notifyAlert({ title: 'Bank Info Required', text: 'Please provide valid bank payout account credentials.', icon: 'warning' });
        return;
      }
    }

    setCurrentStep((prev) => Math.min(4, prev + 1));
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.agreedToTerms || !formData.agreedToCommission) {
      notifyAlert({
        title: 'Agreement Required',
        text: 'Please accept the marketplace seller agreement and commission terms.',
        icon: 'warning',
      });
      return;
    }

    setIsSubmitting(true);

    const refNumber = `ZSHOP-REG-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const submissionRecord = {
      refCode: refNumber,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      data: formData,
    };

    // Save to local storage for persistence
    try {
      const existing = JSON.parse(localStorage.getItem('VENDOR_APPLICATIONS') || '[]');
      localStorage.setItem('VENDOR_APPLICATIONS', JSON.stringify([submissionRecord, ...existing]));
    } catch {
      // ignore
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedData({
        refCode: refNumber,
        submittedAt: submissionRecord.submittedAt,
      });

      notifyAlert({
        title: 'Application Received!',
        text: `Your seller application ${refNumber} has been successfully submitted! Our merchant verification team will contact you within 24 hours.`,
        icon: 'success',
        timer: 4000,
      });
    }, 800);
  };

  return (
    <div className="bg-surface-gray min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <Link href="/vendors" className="hover:text-primary transition-colors">
              Vendors
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">Seller Onboarding</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8 max-w-4xl space-y-8">
        {/* Marketplace Value Proposition Banner */}
        <div className="bg-dark text-white p-6 sm:p-8 rounded-xs relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-primary text-white text-[10px] font-black uppercase tracking-wider rounded-2xs">
                <Sparkles size={12} />
                <span>Verified Seller Network</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
                Launch Your Brand on Z-SHOP
              </h1>
              <p className="text-xs text-white/80 leading-relaxed">
                Connect with 500,000+ ready shoppers across Bangladesh and global markets. Enjoy automated courier tracking, low 5% commissions, and direct weekly bank payouts.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center sm:text-left shrink-0">
              <div className="bg-white/10 p-3 rounded-2xs border border-white/10">
                <span className="block text-xl font-black text-amber-400">0%</span>
                <span className="text-[10px] uppercase font-bold text-white/70">Registration Fee</span>
              </div>
              <div className="bg-white/10 p-3 rounded-2xs border border-white/10">
                <span className="block text-xl font-black text-amber-400">24h</span>
                <span className="text-[10px] uppercase font-bold text-white/70">Fast Approvals</span>
              </div>
            </div>
          </div>
        </div>

        {submittedData ? (
          /* Success Screen */
          <div className="bg-surface p-8 sm:p-12 border border-surface-border shadow-xs text-center space-y-6 animate-fadeIn">
            <div className="w-20 h-20 mx-auto bg-emerald-100 text-emerald-600 flex items-center justify-center rounded-full shadow-inner">
              <CheckCircle2 size={44} />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 border border-emerald-200 rounded-2xs inline-block">
                Application Successfully Logged
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-dark">
                Welcome to the Seller Family!
              </h2>
              <p className="text-xs text-dark-light max-w-lg mx-auto leading-relaxed">
                We have received your vendor onboarding application for{' '}
                <strong className="text-dark font-bold">{formData.storeName}</strong>. Our merchant compliance team will verify your trade and identity credentials within 24 business hours.
              </p>
            </div>

            {/* Reference Tracking Card */}
            <div className="max-w-md mx-auto p-5 bg-surface-gray border border-surface-border rounded-xs text-left space-y-3">
              <div className="flex items-center justify-between border-b border-surface-border pb-2.5">
                <span className="text-[10px] font-bold uppercase text-dark-light">Application Code:</span>
                <span className="font-mono font-black text-primary text-sm tracking-wider">
                  {submittedData.refCode}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-muted">Store URL Preview:</span>
                <span className="font-bold text-dark">zshop.com/vendors/{formData.storeSlug}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-muted">Submitted At:</span>
                <span className="text-dark font-medium">{submittedData.submittedAt}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-muted">Current Status:</span>
                <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold uppercase rounded-2xs">
                  Pending Document Verification
                </span>
              </div>
            </div>

            {/* Onboarding Next Steps Timeline */}
            <div className="max-w-md mx-auto pt-2 text-left space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark">What Happens Next?</h4>
              <div className="space-y-2.5 text-xs text-dark-muted">
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <strong className="text-dark block">Compliance Check:</strong>
                    Our agents verify your Trade License and NID against national databases.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-surface-border text-dark-light font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <strong className="text-dark block">Phone & WhatsApp Verification:</strong>
                    A dedicated onboarding manager will contact you at {formData.businessPhone}.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-surface-border text-dark-light font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <strong className="text-dark block">Store Activation & SKU Upload:</strong>
                    Your store goes live with full multi-vendor search visibility and buyer reviews!
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-center gap-4 flex-wrap">
              <Link href="/" className="sqr-btn !py-2.5 !px-6 text-xs flex items-center gap-2">
                <span>Return to Homepage</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/shop"
                className="sqr-btn !bg-surface-gray !text-dark hover:!bg-surface-border !border-surface-border !py-2.5 !px-6 text-xs"
              >
                Browse Marketplace
              </Link>
            </div>
          </div>
        ) : (
          /* Multi-Step Application Card */
          <div className="bg-surface border border-surface-border shadow-xs">
            {/* Step Progress Bar (Daraz / Amazon Seller Central Style) */}
            <div className="border-b border-surface-border bg-surface-gray p-4 sm:p-6">
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {[
                  { num: 1, title: 'Store Identity', icon: Store },
                  { num: 2, title: 'Owner & Legal', icon: User },
                  { num: 3, title: 'Bank Payout', icon: CreditCard },
                  { num: 4, title: 'Review & Terms', icon: FileText },
                ].map((step) => {
                  const isDone = currentStep > step.num;
                  const isActive = currentStep === step.num;
                  const StepIcon = step.icon;

                  return (
                    <div
                      key={step.num}
                      className={cn(
                        'flex items-center gap-2 p-2 border-b-2 transition-all',
                        isActive
                          ? 'border-primary text-primary font-bold'
                          : isDone
                          ? 'border-emerald-600 text-emerald-700'
                          : 'border-transparent text-dark-light'
                      )}
                    >
                      <div
                        className={cn(
                          'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                          isActive
                            ? 'bg-primary text-white'
                            : isDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-surface-border text-dark-light'
                        )}
                      >
                        {isDone ? <Check size={14} /> : step.num}
                      </div>

                      <div className="hidden sm:block min-w-0">
                        <span className="block text-[9px] uppercase tracking-wider text-dark-light font-medium">
                          Step {step.num}
                        </span>
                        <span className="block text-xs font-bold truncate">{step.title}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step Forms */}
            <form onSubmit={handleSubmitApplication} className="p-6 sm:p-10 space-y-6 text-xs">
              {/* STEP 1: Store & Business Identity */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-surface-border pb-3">
                    <h3 className="text-base font-bold uppercase tracking-tight text-dark flex items-center gap-2">
                      <Store size={18} className="text-primary" />
                      <span>Step 1: Store Information & Brand Identity</span>
                    </h3>
                    <p className="text-xs text-dark-light mt-0.5">
                      Enter your public marketplace brand name and customer-facing store details.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Store / Brand Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Nova Audio Labs"
                        value={formData.storeName}
                        onChange={(e) => handleStoreNameChange(e.target.value)}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Auto-Generated Store URL
                      </label>
                      <div className="h-10 px-3 bg-surface-gray border border-surface-border flex items-center text-dark-light truncate rounded-2xs">
                        zshop.com/vendors/
                        <span className="font-bold text-dark ml-0.5">
                          {formData.storeSlug || 'your-brand-slug'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Legal Business Entity Type *
                      </label>
                      <select
                        value={formData.businessType}
                        onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs cursor-pointer"
                      >
                        <option value="Sole Proprietorship / Individual">Sole Proprietorship / Individual</option>
                        <option value="Registered Private Limited Company">Registered Private Limited Company</option>
                        <option value="Partnership Business">Partnership Business</option>
                        <option value="Official Authorized Brand Distributor">Official Authorized Brand Distributor</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Primary Product Category *
                      </label>
                      <select
                        value={formData.primaryCategory}
                        onChange={(e) => setFormData({ ...formData, primaryCategory: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs cursor-pointer"
                      >
                        {MOCK_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Estimated Ready-to-Ship Inventory (SKUs)
                      </label>
                      <select
                        value={formData.expectedSkuCount}
                        onChange={(e) => setFormData({ ...formData, expectedSkuCount: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs cursor-pointer"
                      >
                        <option value="1 - 20 Products (Emerging Seller)">1 - 20 Products (Emerging Seller)</option>
                        <option value="50 - 200 Products (Medium Store)">50 - 200 Products (Medium Store)</option>
                        <option value="200+ Products (Enterprise / Wholesaler)">200+ Products (Enterprise / Wholesaler)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Primary Fulfillment Model
                      </label>
                      <div className="h-10 px-3 bg-surface-gray border border-surface-border flex items-center justify-between text-xs text-dark rounded-2xs">
                        <span className="font-semibold">Drop-shipping / Merchant Fulfillment</span>
                        <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-2xs font-bold">
                          Free Courier Integration
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                      Store Bio & Brand Introduction
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Tell customers about your product quality, brand heritage, and dispatch warranty..."
                      value={formData.storeBio}
                      onChange={(e) => setFormData({ ...formData, storeBio: e.target.value })}
                      className="w-full p-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: Owner & Legal Details */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-surface-border pb-3">
                    <h3 className="text-base font-bold uppercase tracking-tight text-dark flex items-center gap-2">
                      <User size={18} className="text-primary" />
                      <span>Step 2: Business Representative & Legal Compliance</span>
                    </h3>
                    <p className="text-xs text-dark-light mt-0.5">
                      Required by Bangladesh trade laws and marketplace trust & safety regulations.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Owner / Representative Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="As shown on National ID"
                        value={formData.ownerFullName}
                        onChange={(e) => setFormData({ ...formData, ownerFullName: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        National ID (NID) / Passport Number *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="10 or 17 digit NID number"
                        value={formData.nidOrPassport}
                        onChange={(e) => setFormData({ ...formData, nidOrPassport: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Official Business Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="seller@yourcompany.com"
                        value={formData.businessEmail}
                        onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Official Contact Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+880 1700-000000"
                        value={formData.businessPhone}
                        onChange={(e) => setFormData({ ...formData, businessPhone: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Trade License / TIN Registration Number *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="TRAD/DNCC/012948/2026"
                        value={formData.tradeLicenseNumber}
                        onChange={(e) => setFormData({ ...formData, tradeLicenseNumber: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Warehouse District / City *
                      </label>
                      <select
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs cursor-pointer"
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                      Warehouse / Courier Pickup & Return Address *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Road / House / Area for courier parcel pickup"
                      value={formData.warehouseAddress}
                      onChange={(e) => setFormData({ ...formData, warehouseAddress: e.target.value })}
                      className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Bank Payout & Settlement */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-surface-border pb-3">
                    <h3 className="text-base font-bold uppercase tracking-tight text-dark flex items-center gap-2">
                      <CreditCard size={18} className="text-primary" />
                      <span>Step 3: Settlement Bank & Payout Configuration</span>
                    </h3>
                    <p className="text-xs text-dark-light mt-0.5">
                      Your marketplace order proceeds will be automatically wired to this account.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Payout Channel *
                      </label>
                      <select
                        value={formData.payoutMethod}
                        onChange={(e) => setFormData({ ...formData, payoutMethod: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs cursor-pointer"
                      >
                        <option value="Bank Wire Transfer">Direct Bank Wire (BEFTN / NPSB)</option>
                        <option value="bKash Merchant Settlement">bKash Merchant Disbursement</option>
                        <option value="Nagad Merchant Settlement">Nagad Merchant Disbursement</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Bank Name *
                      </label>
                      <select
                        value={formData.bankName}
                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs cursor-pointer"
                      >
                        {BD_BANKS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Bank Account Title (Exact Name) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Nova Audio Labs Ltd."
                        value={formData.accountTitle}
                        onChange={(e) => setFormData({ ...formData, accountTitle: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Bank Account Number / IBAN *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1102948573001"
                        value={formData.accountNumber}
                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Branch Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Gulshan Branch"
                        value={formData.branchName}
                        onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Payout Frequency Cycle
                      </label>
                      <select
                        value={formData.payoutFrequency}
                        onChange={(e) => setFormData({ ...formData, payoutFrequency: e.target.value })}
                        className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs cursor-pointer"
                      >
                        <option value="Weekly (Every Monday)">Weekly (Disbursed Every Monday)</option>
                        <option value="Bi-Weekly (1st and 15th)">Bi-Weekly (1st and 15th of month)</option>
                        <option value="Monthly (End of Month)">Monthly</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: Review, Documents & Seller Agreement */}
              {currentStep === 4 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-surface-border pb-3">
                    <h3 className="text-base font-bold uppercase tracking-tight text-dark flex items-center gap-2">
                      <FileText size={18} className="text-primary" />
                      <span>Step 4: Application Review & Service Level Agreement</span>
                    </h3>
                    <p className="text-xs text-dark-light mt-0.5">
                      Confirm your submitted details and agree to standard marketplace seller guidelines.
                    </p>
                  </div>

                  {/* Summary Box */}
                  <div className="p-4 bg-surface-gray border border-surface-border rounded-xs space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-dark border-b border-surface-border pb-2">
                      Application Summary
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-dark-light block text-[10px] uppercase font-bold">Store:</span>
                        <span className="font-bold text-dark">{formData.storeName || 'N/A'}</span>
                        <span className="text-dark-light text-[11px] block">
                          Category: {formData.primaryCategory}
                        </span>
                      </div>

                      <div>
                        <span className="text-dark-light block text-[10px] uppercase font-bold">Owner & Contact:</span>
                        <span className="font-bold text-dark">{formData.ownerFullName || 'N/A'}</span>
                        <span className="text-dark-light text-[11px] block">
                          {formData.businessEmail} | {formData.businessPhone}
                        </span>
                      </div>

                      <div>
                        <span className="text-dark-light block text-[10px] uppercase font-bold">Settlement Account:</span>
                        <span className="font-bold text-dark">{formData.bankName}</span>
                        <span className="text-dark-light text-[11px] block">
                          A/C: {formData.accountNumber} ({formData.accountTitle})
                        </span>
                      </div>

                      <div>
                        <span className="text-dark-light block text-[10px] uppercase font-bold">Warehouse Pickup:</span>
                        <span className="font-bold text-dark">{formData.district}</span>
                        <span className="text-dark-light text-[11px] block truncate">
                          {formData.warehouseAddress || 'Address specified'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Document Upload Proof Mockups */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-dark">
                      Verification Documents
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 border border-dashed border-emerald-400 bg-emerald-50/50 rounded-xs flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <Check size={16} />
                          </div>
                          <div>
                            <span className="font-bold text-xs text-dark block">Trade License / Tax PDF</span>
                            <span className="text-[10px] text-emerald-700 font-medium">
                              {formData.tradeLicenseNumber || 'Trade_License_Proof.pdf'} (Attached)
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 border border-emerald-200 rounded-2xs">
                          Ready
                        </span>
                      </div>

                      <div className="p-4 border border-dashed border-emerald-400 bg-emerald-50/50 rounded-xs flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <Check size={16} />
                          </div>
                          <div>
                            <span className="font-bold text-xs text-dark block">National ID / Passport Scan</span>
                            <span className="text-[10px] text-emerald-700 font-medium">
                              NID_{formData.nidOrPassport || 'Scan_Proof.jpg'} (Attached)
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 border border-emerald-200 rounded-2xs">
                          Ready
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Marketplace Commission & SLA Terms */}
                  <div className="p-4 bg-surface-gray border border-surface-border space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                      <Percent size={14} className="text-primary" />
                      <span>Marketplace Commission & Fulfillment SLA</span>
                    </h4>

                    <div className="space-y-2.5">
                      <label className="flex items-start gap-2.5 cursor-pointer text-xs text-dark-muted">
                        <input
                          type="checkbox"
                          checked={formData.agreedToCommission}
                          onChange={(e) => setFormData({ ...formData, agreedToCommission: e.target.checked })}
                          className="accent-primary w-4 h-4 mt-0.5 shrink-0"
                        />
                        <span>
                          I agree to the standard <strong className="text-dark">5% - 10% marketplace commission</strong> deducted automatically from successfully delivered customer orders. There are zero listing fees or monthly subscription charges.
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 cursor-pointer text-xs text-dark-muted">
                        <input
                          type="checkbox"
                          checked={formData.agreedToTerms}
                          onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                          className="accent-primary w-4 h-4 mt-0.5 shrink-0"
                        />
                        <span>
                          I confirm that all sold items are authentic and covered by warranty. I commit to packing and handing over customer orders to the courier within <strong className="text-dark">48 hours</strong> and adhering to the <strong className="text-dark">Marketplace Seller Code of Conduct</strong>.
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 border-t border-surface-border">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="sqr-btn !bg-surface-gray !text-dark hover:!bg-surface-border !border-surface-border !py-2.5 !px-5 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>Previous Step</span>
                  </button>
                ) : (
                  <div />
                )}

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="sqr-btn !py-2.5 !px-6 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Continue to Step {currentStep + 1}</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sqr-btn !py-2.5 !px-8 text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Clock size={14} className="animate-spin" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Submit Seller Application</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
