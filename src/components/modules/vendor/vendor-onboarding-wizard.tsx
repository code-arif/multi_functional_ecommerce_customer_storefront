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
  Eye,
  EyeOff,
  Mail,
  Lock,
  Phone,
  MapPin,
  ExternalLink,
  X,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { MOCK_CATEGORIES } from '@/data/mock-data';
import { cn } from '@/lib/utils';
import { notifyAlert } from '@/lib/sweetalert';
import { vendorApi } from '@/lib/api/modules/vendor.api';
import { categoryApi } from '@/lib/api/modules/category.api';
import { ApiError } from '@/lib/api/client';
import { DropdownSelect } from '@/components/ui';
import { useAuthStore } from '@/store/auth-store';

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
  password: string;
  passwordConfirmation: string;
  nidOrPassport: string;
  tradeLicenseNumber: string;
  warehouseAddress: string;
  district: string;
  // Step 3
  payoutMethod: 'Bank Wire Transfer' | 'bKash Merchant Settlement' | 'Nagad Merchant Settlement';
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  branchName: string;
  routingNumber: string;
  mobileBankingNumber: string;
  payoutFrequency: string;
  // Step 4
  agreedToTerms: boolean;
  agreedToCommission: boolean;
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
  password: '',
  passwordConfirmation: '',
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
  mobileBankingNumber: '',
  payoutFrequency: 'Weekly (Every Monday)',
  agreedToTerms: false,
  agreedToCommission: false,
};

const DRAFT_STORAGE_KEY = 'ZSHOP_VENDOR_REGISTRATION_DRAFT_V1';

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
  'Cumilla',
  'Bogura',
];

const BD_BANKS = [
  // Leading Commercial & Settlement Banks
  'BRAC Bank',
  'City Bank',
  'Dutch-Bangla Bank (DBBL)',
  'Eastern Bank (EBL)',
  'Islami Bank Bangladesh (IBBL)',
  'Mutual Trust Bank (MTB)',
  'Prime Bank',
  'Standard Chartered Bank',
  'United Commercial Bank (UCB)',
  'Dhaka Bank',
  'Bank Asia',
  'Pubali Bank',
  'Sonali Bank',

  // Scheduled Commercial & Islamic Banks
  'Agrani Bank',
  'Al-Arafah Islami Bank',
  'Bangladesh Development Bank (BDBL)',
  'Bangladesh Krishi Bank (BKB)',
  'Bank Alfalah',
  'BASIC Bank',
  'Bengal Commercial Bank',
  'Citizens Bank',
  'Citibank N.A.',
  'Commercial Bank of Ceylon',
  'Community Bank Bangladesh',
  'EXIM Bank',
  'First Security Islami Bank (FSIB)',
  'Global Islami Bank',
  'Habib Bank Limited',
  'HSBC Bangladesh',
  'ICB Islamic Bank',
  'IFIC Bank',
  'Jamuna Bank',
  'Janata Bank',
  'Meghna Bank',
  'Mercantile Bank',
  'Midland Bank',
  'Modhumoti Bank',
  'National Bank (NBL)',
  'National Bank of Pakistan',
  'NCC Bank',
  'NRB Bank',
  'NRB Commercial Bank (NRBC)',
  'ONE Bank',
  'Padma Bank',
  'Probashi Kollyan Bank',
  'Rajshahi Krishi Unnayan Bank (RAKUB)',
  'Rupali Bank',
  'SBAC Bank (South Bangla Agriculture & Commerce)',
  'Shahjalal Islami Bank',
  'Shimanto Bank',
  'Social Islami Bank (SIBL)',
  'Southeast Bank',
  'Standard Bank',
  'State Bank of India (SBI)',
  'The Premier Bank',
  'Trust Bank',
  'Union Bank',
  'Uttara Bank',
  'Woori Bank',

  // Custom Scheduled Bank Option
  'Other Scheduled Bank',
];

const BUSINESS_TYPE_OPTIONS = [
  { label: 'Sole Proprietorship / Individual', value: 'Sole Proprietorship / Individual' },
  { label: 'Registered Private Limited Company', value: 'Registered Private Limited Company' },
  { label: 'Partnership Business', value: 'Partnership Business' },
  { label: 'Official Authorized Brand Distributor', value: 'Official Authorized Brand Distributor' },
  { label: 'Other (Specify your business entity)', value: 'Other' },
];

const DEFAULT_CATEGORY_OPTIONS = MOCK_CATEGORIES.map((c) => ({
  label: c.name,
  value: c.name,
}));

const SKU_OPTIONS = [
  { label: '1 - 20 Products (Emerging Seller)', value: '1 - 20 Products (Emerging Seller)' },
  { label: '50 - 200 Products (Medium Store)', value: '50 - 200 Products (Medium Store)' },
  { label: '200+ Products (Enterprise / Wholesaler)', value: '200+ Products (Enterprise / Wholesaler)' },
  { label: 'Other (Specify custom volume / batch size)', value: 'Other' },
];

const DISTRICT_OPTIONS = DISTRICTS.map((d) => ({
  label: d,
  value: d,
}));

const PAYOUT_METHOD_OPTIONS = [
  { label: 'Direct Bank Wire (BEFTN / NPSB)', value: 'Bank Wire Transfer' },
  { label: 'bKash Merchant Disbursement', value: 'bKash Merchant Settlement' },
  { label: 'Nagad Merchant Disbursement', value: 'Nagad Merchant Settlement' },
];

const PAYOUT_FREQUENCY_OPTIONS = [
  { label: 'Weekly (Disbursed Every Monday)', value: 'Weekly (Every Monday)' },
  { label: 'Bi-Weekly (1st and 15th of month)', value: 'Bi-Weekly (1st and 15th)' },
  { label: 'Monthly (End of Month)', value: 'Monthly (End of Month)' },
];

const BANK_OPTIONS = BD_BANKS.map((b) => ({
  label: b === 'Other Scheduled Bank' ? 'Other Scheduled Bank (Specify manually)' : b,
  value: b,
}));

export interface VendorOnboardingWizardProps {
  mode?: 'auto' | 'public' | 'upgrade';
  embedded?: boolean;
  onApplicationSubmitted?: () => void;
}

export const VendorOnboardingWizard: React.FC<VendorOnboardingWizardProps> = ({
  mode = 'auto',
  embedded = false,
  onApplicationSubmitted,
}) => {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const authToken = useAuthStore((state) => state.token);
  const authUser = useAuthStore((state) => state.user);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);

  const isUpgradeMode =
    mode === 'upgrade' ||
    (mode === 'auto' && hasHydrated && isAuthenticated && Boolean(authToken));

  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [formData, setFormData] = React.useState<VendorApplicationData>(INITIAL_DATA);
  const [categories, setCategories] = React.useState<Array<{ label: string; value: string }>>([]);
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(true);
  const [businessTypeCustom, setBusinessTypeCustom] = React.useState('');
  const [expectedSkuCountCustom, setExpectedSkuCountCustom] = React.useState('');
  const [customBankName, setCustomBankName] = React.useState('');
  const [tradeLicenseFile, setTradeLicenseFile] = React.useState<File | null>(null);
  const [nidFile, setNidFile] = React.useState<File | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [draftRestored, setDraftRestored] = React.useState(false);

  const [submittedData, setSubmittedData] = React.useState<{
    refCode: string;
    submittedAt: string;
    shopName: string;
    slug: string;
    email: string;
    phone: string;
    documentsUploaded: number;
  } | null>(null);

  // Fetch dynamic product categories from backend API
  React.useEffect(() => {
    let isMounted = true;
    async function loadDynamicCategories() {
      try {
        setIsLoadingCategories(true);
        const res = await categoryApi.getCategories();
        if (isMounted && res?.data && Array.isArray(res.data) && res.data.length > 0) {
          const opts = res.data.map((cat) => ({
            label: cat.name,
            value: cat.name,
          }));
          setCategories(opts);

          // If current category is default fallback or empty, align with first fetched category
          setFormData((prev) => {
            const exists = opts.some((o) => o.value === prev.primaryCategory);
            if (!exists && opts[0]) {
              return { ...prev, primaryCategory: opts[0].value };
            }
            return prev;
          });
        } else if (isMounted) {
          setCategories(DEFAULT_CATEGORY_OPTIONS);
        }
      } catch (err) {
        console.warn('Could not fetch categories from backend, using default fallback categories:', err);
        if (isMounted) {
          setCategories(DEFAULT_CATEGORY_OPTIONS);
        }
      } finally {
        if (isMounted) {
          setIsLoadingCategories(false);
        }
      }
    }

    loadDynamicCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // Pre-fill owner details from logged-in customer in upgrade mode
  React.useEffect(() => {
    if (!isUpgradeMode || !authUser) return;
    setFormData((prev) => ({
      ...prev,
      ownerFullName: prev.ownerFullName || authUser.name || '',
      businessEmail: prev.businessEmail || authUser.email || '',
      businessPhone: prev.businessPhone || authUser.phone || '',
      accountTitle: prev.accountTitle || authUser.name || '',
    }));
  }, [isUpgradeMode, authUser]);

  // Synchronize step with URL query parameter on mount and popstate (standalone page only)
  React.useEffect(() => {
    if (embedded) return;
    const syncStepFromUrl = () => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const stepVal = parseInt(params.get('step') || '1', 10);
      if (stepVal >= 1 && stepVal <= 4) {
        setCurrentStep(stepVal);
      }
    };

    syncStepFromUrl();
    window.addEventListener('popstate', syncStepFromUrl);
    return () => window.removeEventListener('popstate', syncStepFromUrl);
  }, [embedded]);

  // Restore draft from browser localStorage on initial mount
  React.useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setFormData((prev) => ({
            ...prev,
            ...parsed,
            // Exclude password from draft for security
            password: '',
            passwordConfirmation: '',
          }));
          if (parsed.businessTypeCustom) {
            setBusinessTypeCustom(parsed.businessTypeCustom);
          }
          if (parsed.expectedSkuCountCustom) {
            setExpectedSkuCountCustom(parsed.expectedSkuCountCustom);
          }
          if (parsed.customBankName) {
            setCustomBankName(parsed.customBankName);
          }
          setDraftRestored(true);
        }
      }
    } catch (err) {
      console.warn('Could not restore draft:', err);
    }
  }, []);

  // Save draft helper
  const saveDraft = (
    data: VendorApplicationData,
    customOverrides?: { bTypeCustom?: string; skuCustom?: string; bankCustom?: string }
  ) => {
    try {
      if (typeof window === 'undefined') return;
      const { password, passwordConfirmation, ...draftData } = data;
      const fullDraft = {
        ...draftData,
        businessTypeCustom: customOverrides?.bTypeCustom ?? businessTypeCustom,
        expectedSkuCountCustom: customOverrides?.skuCustom ?? expectedSkuCountCustom,
        customBankName: customOverrides?.bankCustom ?? customBankName,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(fullDraft));
    } catch (err) {
      console.warn('Could not save draft:', err);
    }
  };

  // Helper to change step and update URL query param
  const goToStep = (stepNumber: number) => {
    setCurrentStep(stepNumber);
    if (!embedded && typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('step', String(stepNumber));
      window.history.pushState({}, '', url.toString());
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  // Field update handler that auto-persists to localStorage
  const updateFormField = <K extends keyof VendorApplicationData>(
    field: K,
    value: VendorApplicationData[K]
  ) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      saveDraft(next);
      return next;
    });
  };

  // Auto-generate slug when store name updates
  const handleStoreNameChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    setFormData((prev) => {
      const next = {
        ...prev,
        storeName: val,
        storeSlug: slug,
      };
      saveDraft(next);
      return next;
    });
  };

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setFormData(INITIAL_DATA);
      setBusinessTypeCustom('');
      setExpectedSkuCountCustom('');
      setCustomBankName('');
      setDraftRestored(false);
      notifyAlert({ title: 'Draft Cleared', text: 'Form has been reset.', icon: 'info' });
    } catch {
      // ignore
    }
  };

  const handleNext = () => {
    setApiError(null);

    // Step 1 Validation
    if (currentStep === 1) {
      if (!formData.storeName.trim()) {
        notifyAlert({ title: 'Store Name Required', text: 'Please enter your unique store or brand name.', icon: 'warning' });
        return;
      }
      if (!formData.businessType) {
        notifyAlert({ title: 'Business Type Required', text: 'Please select your legal business entity type.', icon: 'warning' });
        return;
      }
      if (formData.businessType === 'Other' && !businessTypeCustom.trim()) {
        notifyAlert({ title: 'Business Entity Required', text: 'Please specify your custom legal business entity type.', icon: 'warning' });
        return;
      }
      if (formData.expectedSkuCount === 'Other' && !expectedSkuCountCustom.trim()) {
        notifyAlert({ title: 'Inventory Volume Required', text: 'Please specify your estimated ready inventory volume.', icon: 'warning' });
        return;
      }
    }

    // Step 2 Validation
    else if (currentStep === 2) {
      if (!formData.ownerFullName.trim()) {
        notifyAlert({ title: 'Representative Name Required', text: 'Please enter the owner full name.', icon: 'warning' });
        return;
      }
      if (!formData.businessEmail.trim() || !formData.businessEmail.includes('@')) {
        notifyAlert({ title: 'Valid Email Required', text: 'Please provide a valid official business email address.', icon: 'warning' });
        return;
      }
      if (!formData.businessPhone.trim()) {
        notifyAlert({ title: 'Phone Number Required', text: 'Please enter your contact mobile number.', icon: 'warning' });
        return;
      }
      if (!isUpgradeMode) {
        if (!formData.password || formData.password.length < 8) {
          notifyAlert({ title: 'Password Too Short', text: 'Password must be at least 8 characters long.', icon: 'warning' });
          return;
        }
        if (formData.password !== formData.passwordConfirmation) {
          notifyAlert({ title: 'Password Mismatch', text: 'Password confirmation does not match.', icon: 'warning' });
          return;
        }
      }
      if (!formData.tradeLicenseNumber.trim()) {
        notifyAlert({ title: 'Trade License Number Required', text: 'Please enter your Trade License or TIN number.', icon: 'warning' });
        return;
      }
      if (!formData.nidOrPassport.trim()) {
        notifyAlert({ title: 'NID Number Required', text: 'Please enter your National ID or Passport number.', icon: 'warning' });
        return;
      }
      if (!formData.warehouseAddress.trim()) {
        notifyAlert({ title: 'Pickup Address Required', text: 'Please specify your warehouse or parcel pickup address.', icon: 'warning' });
        return;
      }
    }

    // Step 3 Validation
    else if (currentStep === 3) {
      if (formData.payoutMethod === 'Bank Wire Transfer') {
        if (formData.bankName === 'Other Scheduled Bank' && !customBankName.trim()) {
          notifyAlert({ title: 'Bank Name Required', text: 'Please specify the name of your scheduled bank.', icon: 'warning' });
          return;
        }
        if (!formData.accountTitle.trim() || !formData.accountNumber.trim()) {
          notifyAlert({ title: 'Bank Details Incomplete', text: 'Please provide bank account title and account number.', icon: 'warning' });
          return;
        }
      } else {
        if (!formData.mobileBankingNumber.trim() || !formData.accountTitle.trim()) {
          notifyAlert({ title: 'Mobile Banking Incomplete', text: 'Please provide mobile account number and account title.', icon: 'warning' });
          return;
        }
      }
    }

    goToStep(Math.min(4, currentStep + 1));
  };

  const handlePrev = () => {
    setApiError(null);
    goToStep(Math.max(1, currentStep - 1));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'trade' | 'nid') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      notifyAlert({ title: 'File Too Large', text: 'File size must be under 10MB.', icon: 'warning' });
      return;
    }

    if (type === 'trade') {
      setTradeLicenseFile(file);
    } else {
      setNidFile(file);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!formData.agreedToTerms || !formData.agreedToCommission) {
      notifyAlert({
        title: 'Agreement Required',
        text: 'Please accept the marketplace commission terms and seller agreement to proceed.',
        icon: 'warning',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Submit Registration Payload to Laravel Backend
      const isBank = formData.payoutMethod === 'Bank Wire Transfer';
      const resolvedBusinessType =
        formData.businessType === 'Other' ? businessTypeCustom.trim() : formData.businessType;
      const resolvedSkuCount =
        formData.expectedSkuCount === 'Other' ? expectedSkuCountCustom.trim() : formData.expectedSkuCount;
      const resolvedBankName =
        formData.bankName === 'Other Scheduled Bank' ? customBankName.trim() : formData.bankName;

      const commonVendorFields = {
        shop_name: formData.storeName.trim(),
        email: formData.businessEmail.trim(),
        phone: formData.businessPhone.trim(),
        business_type: resolvedBusinessType,
        description:
          formData.storeBio.trim() ||
          `Category: ${formData.primaryCategory}. Inventory: ${resolvedSkuCount}`,
        business_registration_number: formData.tradeLicenseNumber.trim(),
        tax_id: formData.nidOrPassport.trim(),
        address_line_1: formData.warehouseAddress.trim(),
        city: formData.district,
        country: 'Bangladesh',
        bank_name: isBank ? resolvedBankName : undefined,
        branch_name: isBank ? formData.branchName : undefined,
        account_name: formData.accountTitle.trim(),
        account_number: isBank ? formData.accountNumber.trim() : undefined,
        routing_number: isBank ? formData.routingNumber.trim() : undefined,
        mobile_banking_provider: !isBank ? (formData.payoutMethod.includes('bKash') ? 'bKash' : 'Nagad') : undefined,
        mobile_banking_number: !isBank ? formData.mobileBankingNumber.trim() : undefined,
      };

      let token: string | undefined;
      let shopData: { id?: number; uuid?: string; shop_name?: string; slug?: string; email?: string; phone?: string } | undefined;
      let resolvedEmail = formData.businessEmail;
      let resolvedPhone = formData.businessPhone;

      if (isUpgradeMode && authToken) {
        const applyRes = await vendorApi.apply(commonVendorFields, authToken);
        token = authToken;
        shopData = applyRes.data;
        resolvedEmail = applyRes.data?.email || formData.businessEmail;
        resolvedPhone = applyRes.data?.phone || formData.businessPhone;
      } else {
        const registerRes = await vendorApi.register({
          name: formData.ownerFullName.trim(),
          password: formData.password,
          password_confirmation: formData.passwordConfirmation,
          ...commonVendorFields,
        });
        token = registerRes.data?.token;
        shopData = registerRes.data?.shop || registerRes.data?.vendor;
        resolvedEmail = registerRes.data?.user?.email || formData.businessEmail;
        resolvedPhone = registerRes.data?.user?.phone || formData.businessPhone;
      }

      let documentsUploadedCount = 0;

      // 2. Upload Trade License Document if attached
      if (tradeLicenseFile && token) {
        try {
          await vendorApi.uploadDocument(
            token,
            tradeLicenseFile,
            'trade_license',
            formData.tradeLicenseNumber
          );
          documentsUploadedCount++;
        } catch (docErr) {
          console.warn('Trade license upload warning:', docErr);
        }
      }

      // 3. Upload NID Document if attached
      if (nidFile && token) {
        try {
          await vendorApi.uploadDocument(
            token,
            nidFile,
            'nid',
            formData.nidOrPassport
          );
          documentsUploadedCount++;
        } catch (docErr) {
          console.warn('NID upload warning:', docErr);
        }
      }

      // Clear the temporary draft upon successful submission
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }

      if (isUpgradeMode) {
        await refreshProfile();
        onApplicationSubmitted?.();
      }

      const refCodeId =
        shopData?.id != null
          ? String(shopData.id).padStart(5, '0')
          : shopData?.uuid
          ? shopData.uuid.slice(-6).toUpperCase()
          : Math.floor(10000 + Math.random() * 90000);
      const refNumber = `ZSHOP-VND-${refCodeId}`;
      const now = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      setSubmittedData({
        refCode: refNumber,
        submittedAt: now,
        shopName: shopData?.shop_name || formData.storeName,
        slug: shopData?.slug || formData.storeSlug,
        email: resolvedEmail,
        phone: resolvedPhone,
        documentsUploaded: documentsUploadedCount,
      });

      notifyAlert({
        title: 'Application Received!',
        text: `Your seller application has been successfully submitted! A confirmation email has been sent to ${formData.businessEmail}.`,
        icon: 'success',
        timer: 4500,
      });
    } catch (err: unknown) {
      console.error('Vendor registration error:', err);
      let errorMsg = 'An unexpected error occurred during registration. Please try again.';
      if (typeof ApiError !== 'undefined' && err instanceof ApiError) {
        errorMsg = err.message;
      } else if (err instanceof Error) {
        errorMsg = err.message;
      } else if (typeof err === 'object' && err !== null && 'message' in err) {
        errorMsg = String((err as { message: unknown }).message);
      }

      setApiError(errorMsg);
      notifyAlert({
        title: 'Registration Error',
        text: errorMsg,
        icon: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const sellerPortalUrl = process.env.NEXT_PUBLIC_VENDOR_PANEL_URL || 'http://localhost:3003';
  const existingVendor = isUpgradeMode && !submittedData ? authUser?.vendor : null;

  const wizardBody = (
    <>
      {existingVendor ? (
        <div className="bg-surface p-6 sm:p-10 border border-surface-border shadow-xs space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Store size={22} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold uppercase tracking-tight text-dark">
                  {existingVendor.shop_name}
                </h2>
                <p className="text-xs text-dark-light font-mono">
                  zshop.com/vendors/{existingVendor.slug}
                </p>
              </div>
            </div>
            <span
              className={cn(
                'px-3 py-1 text-[11px] font-bold uppercase tracking-wider self-start sm:self-auto',
                existingVendor.status === 'active'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : existingVendor.status === 'rejected' || existingVendor.status === 'suspended'
                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              )}
            >
              {existingVendor.status === 'active'
                ? 'Active Seller Storefront'
                : existingVendor.status === 'rejected'
                ? 'Application Rejected'
                : existingVendor.status === 'suspended'
                ? 'Store Suspended'
                : 'Pending Verification'}
            </span>
          </div>

          <div className="p-4 bg-surface-gray border border-surface-border text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-dark-light">Business Email:</span>
              <span className="font-semibold text-dark">{existingVendor.email || authUser?.email}</span>
            </div>
            {existingVendor.phone && (
              <div className="flex items-center justify-between">
                <span className="text-dark-light">Contact Phone:</span>
                <span className="font-semibold text-dark">{existingVendor.phone}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-dark-light">Vendor Reference UUID:</span>
              <span className="font-mono text-[11px] text-dark">{existingVendor.uuid}</span>
            </div>
          </div>

          {existingVendor.status === 'pending' && (
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <Clock size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Application Under Compliance Review</strong>
                <span>
                  Our merchant verification team is reviewing your business and KYC details. Once approved, you will receive an email and gain full Seller Portal access.
                </span>
              </div>
            </div>
          )}

          {existingVendor.status === 'rejected' && existingVendor.rejection_reason && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Rejection Reason</strong>
                <span>{existingVendor.rejection_reason}</span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {existingVendor.status === 'active' && (
              <a
                href={`${sellerPortalUrl}/login`}
                target="_blank"
                rel="noreferrer"
                className="sqr-btn !py-2.5 !px-6 text-xs inline-flex items-center gap-2 font-bold"
              >
                <span>Open Seller Center Portal</span>
                <ExternalLink size={14} />
              </a>
            )}
            <Link
              href="/contact-us"
              className="sqr-btn-outline !py-2.5 !px-5 text-xs inline-flex items-center gap-1.5"
            >
              <HelpCircle size={14} />
              <span>Contact Merchant Support</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Draft Restored Banner */}
        {draftRestored && !submittedData && (
          <div className="p-3.5 bg-sky-50 border border-sky-200 text-sky-900 rounded-xs flex items-center justify-between text-xs animate-fadeIn shadow-2xs">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-sky-600 shrink-0" />
              <span>
                <strong>Draft Restored:</strong> Your previously entered form data has been safely recovered from your browser.
              </span>
            </div>
            <button
              type="button"
              onClick={handleClearDraft}
              className="text-sky-700 hover:text-sky-900 text-[11px] font-bold underline flex items-center gap-1 shrink-0"
            >
              <RotateCcw size={12} />
              <span>Reset Form</span>
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {apiError && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xs flex items-center justify-between text-xs animate-fadeIn">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0" />
              <span>{apiError}</span>
            </div>
            <button
              onClick={() => setApiError(null)}
              className="text-rose-600 hover:text-rose-800 text-xs font-bold p-1"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {submittedData ? (
          /* Professional Seller Welcome & Confirmation Screen */
          <div className="bg-surface p-8 sm:p-12 border border-surface-border shadow-xs text-center space-y-6 animate-fadeIn">
            <div className="w-20 h-20 mx-auto bg-emerald-100 text-emerald-600 flex items-center justify-center rounded-full shadow-inner">
              <CheckCircle2 size={46} />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 border border-emerald-200 rounded-2xs inline-block">
                Seller Account Created & Application Logged
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-dark">
                Welcome to the Seller Family, {formData.ownerFullName}!
              </h2>
              <p className="text-xs text-dark-light max-w-lg mx-auto leading-relaxed">
                We have registered your store <strong className="text-dark font-bold">{submittedData.shopName}</strong>. An acknowledgement confirmation email has been dispatched to{' '}
                <strong className="text-dark font-bold">{submittedData.email}</strong>.
              </p>
            </div>

            {/* Application Detail Card */}
            <div className="max-w-md mx-auto p-5 bg-surface-gray border border-surface-border rounded-xs text-left space-y-3">
              <div className="flex items-center justify-between border-b border-surface-border pb-2.5">
                <span className="text-[10px] font-bold uppercase text-dark-light">Application / Vendor Ref:</span>
                <span className="font-mono font-black text-primary text-sm tracking-wider">
                  {submittedData.refCode}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-muted">Store URL Slug:</span>
                <span className="font-bold text-dark font-mono text-[11px]">
                  zshop.com/vendors/{submittedData.slug}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-muted">Registered Email:</span>
                <span className="text-dark font-medium">{submittedData.email}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-muted">Contact Phone:</span>
                <span className="text-dark font-medium">{submittedData.phone}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-muted">Documents Attached:</span>
                <span className="text-emerald-700 font-bold">
                  {submittedData.documentsUploaded > 0 ? `${submittedData.documentsUploaded} Verified Files Uploaded` : 'Submitted via Form'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-surface-border">
                <span className="text-dark-muted">Account Status:</span>
                <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold uppercase rounded-2xs">
                  Pending Document Verification
                </span>
              </div>
            </div>

            {/* Email & Next Steps Notification Banner */}
            <div className="max-w-md mx-auto p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xs text-left text-xs flex items-start gap-3">
              <Mail size={18} className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Check Your Email Inbox:</strong>
                <span>We sent an application summary to <strong>{submittedData.email}</strong>. Once approved, you will receive your Seller Portal activation key.</span>
              </div>
            </div>

            {/* Onboarding Timeline */}
            <div className="max-w-md mx-auto pt-2 text-left space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark">What Happens Next?</h4>
              <div className="space-y-3 text-xs text-dark-muted">
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <strong className="text-dark block">Compliance & KYC Verification:</strong>
                    Our merchant compliance team verifies your Trade License and identity credentials within 24 business hours.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-surface-border text-dark-light font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <strong className="text-dark block">Onboarding Specialist Check:</strong>
                    A dedicated merchant support manager will confirm your warehouse pickup details via phone or WhatsApp.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-surface-border text-dark-light font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <strong className="text-dark block">Seller Dashboard Access:</strong>
                    Your store goes live! You can list products, fulfill orders, and receive automated weekly payouts.
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex items-center justify-center gap-4 flex-wrap">
              <a
                href={`${sellerPortalUrl}/login`}
                target="_blank"
                rel="noreferrer"
                className="sqr-btn !py-2.5 !px-6 text-xs flex items-center gap-2 font-bold"
              >
                <span>Go to Seller Center Portal</span>
                <ExternalLink size={14} />
              </a>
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
            {/* Step Progress Bar with Clickable Step Tabs */}
            <div className="border-b border-surface-border bg-surface-gray p-4 sm:p-6">
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {[
                  { num: 1, title: 'Store Identity', icon: Store },
                  { num: 2, title: 'Owner & Account', icon: User },
                  { num: 3, title: 'Bank Payout', icon: CreditCard },
                  { num: 4, title: 'KYC & Review', icon: FileText },
                ].map((step) => {
                  const isDone = currentStep > step.num;
                  const isActive = currentStep === step.num;

                  return (
                    <button
                      type="button"
                      key={step.num}
                      onClick={() => goToStep(step.num)}
                      className={cn(
                        'flex items-center gap-2 p-2 border-b-2 transition-all text-left cursor-pointer focus:outline-none',
                        isActive
                          ? 'border-primary text-primary font-bold'
                          : isDone
                          ? 'border-emerald-600 text-emerald-700'
                          : 'border-transparent text-dark-light hover:text-dark'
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
                    </button>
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
                      Enter your public marketplace brand name and customer-facing store details. Fields marked with <span className="text-rose-500 font-bold">*</span> are required.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Store / Brand Name <span className="text-rose-500">*</span>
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
                        Auto-Generated Store URL Slug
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
                    {/* Legal Business Entity Type with "Other" Option */}
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Legal Business Entity Type <span className="text-rose-500">*</span>
                      </label>
                      <DropdownSelect
                        value={formData.businessType}
                        onChange={(val) => {
                          updateFormField('businessType', val);
                          if (val !== 'Other') {
                            setBusinessTypeCustom('');
                          }
                        }}
                        options={BUSINESS_TYPE_OPTIONS}
                        labelClassName="normal-case text-xs font-normal text-dark"
                        triggerClassName="w-full h-10 px-3 bg-surface border border-surface-border rounded-2xs"
                        contentClassName="w-[--radix-select-trigger-width] min-w-[280px]"
                      />
                      {formData.businessType === 'Other' && (
                        <div className="mt-2.5 animate-fadeIn">
                          <label className="block font-semibold uppercase text-[9px] text-dark-light mb-1">
                            Specify Custom Business Entity <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Public Limited Company / Cooperative / Foreign Branch"
                            value={businessTypeCustom}
                            onChange={(e) => {
                              setBusinessTypeCustom(e.target.value);
                              saveDraft(formData, { bTypeCustom: e.target.value });
                            }}
                            className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs bg-surface"
                          />
                        </div>
                      )}
                    </div>

                    {/* Dynamic Primary Product Category */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block font-semibold uppercase text-[10px] text-dark-light">
                          Primary Product Category <span className="text-rose-500">*</span>
                        </label>
                        {isLoadingCategories && (
                          <span className="text-[10px] text-primary flex items-center gap-1 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                            Loading categories...
                          </span>
                        )}
                      </div>
                      <DropdownSelect
                        value={formData.primaryCategory}
                        onChange={(val) => updateFormField('primaryCategory', val)}
                        options={categories.length > 0 ? categories : DEFAULT_CATEGORY_OPTIONS}
                        labelClassName="normal-case text-xs font-normal text-dark"
                        triggerClassName="w-full h-10 px-3 bg-surface border border-surface-border rounded-2xs"
                        contentClassName="w-[--radix-select-trigger-width] min-w-[240px] max-h-60"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Estimated Inventory SKUs with "Other" Option */}
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Estimated Ready-to-Ship Inventory (SKUs)
                      </label>
                      <DropdownSelect
                        value={formData.expectedSkuCount}
                        onChange={(val) => {
                          updateFormField('expectedSkuCount', val);
                          if (val !== 'Other') {
                            setExpectedSkuCountCustom('');
                          }
                        }}
                        options={SKU_OPTIONS}
                        labelClassName="normal-case text-xs font-normal text-dark"
                        triggerClassName="w-full h-10 px-3 bg-surface border border-surface-border rounded-2xs"
                        contentClassName="w-[--radix-select-trigger-width] min-w-[260px]"
                      />
                      {formData.expectedSkuCount === 'Other' && (
                        <div className="mt-2.5 animate-fadeIn">
                          <label className="block font-semibold uppercase text-[9px] text-dark-light mb-1">
                            Specify Custom Inventory Volume <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 500 - 1000 seasonal apparel items / Made-to-order"
                            value={expectedSkuCountCustom}
                            onChange={(e) => {
                              setExpectedSkuCountCustom(e.target.value);
                              saveDraft(formData, { skuCustom: e.target.value });
                            }}
                            className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs bg-surface"
                          />
                        </div>
                      )}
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
                      onChange={(e) => updateFormField('storeBio', e.target.value)}
                      className="w-full p-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: Owner, Account Credentials & Address */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-surface-border pb-3">
                    <h3 className="text-base font-bold uppercase tracking-tight text-dark flex items-center gap-2">
                      <User size={18} className="text-primary" />
                      <span>Step 2: Business Representative & Account Credentials</span>
                    </h3>
                    <p className="text-xs text-dark-light mt-0.5">
                      These credentials will be used to sign in to your Seller Portal. Required fields are marked with <span className="text-rose-500 font-bold">*</span>.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Owner / Representative Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="As shown on National ID"
                        value={formData.ownerFullName}
                        onChange={(e) => updateFormField('ownerFullName', e.target.value)}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Official Business Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="seller@yourcompany.com"
                        value={formData.businessEmail}
                        onChange={(e) => updateFormField('businessEmail', e.target.value)}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Official Contact Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+880 1700-000000"
                        value={formData.businessPhone}
                        onChange={(e) => updateFormField('businessPhone', e.target.value)}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Warehouse District / City <span className="text-rose-500">*</span>
                      </label>
                      <DropdownSelect
                        value={formData.district}
                        onChange={(val) => updateFormField('district', val)}
                        options={DISTRICT_OPTIONS}
                        labelClassName="normal-case text-xs font-normal text-dark"
                        triggerClassName="w-full h-10 px-3 bg-surface border border-surface-border rounded-2xs"
                        contentClassName="w-[--radix-select-trigger-width] min-w-[200px] max-h-60"
                      />
                    </div>
                  </div>

                  {/* Password & Confirm Password (Guest Mode) OR Logged-in Account Notice (Upgrade Mode) */}
                  {isUpgradeMode ? (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xs flex items-start gap-2.5">
                      <ShieldCheck size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <strong className="block font-bold">
                          Applying with your existing customer account ({authUser?.email})
                        </strong>
                        <span className="text-emerald-800">
                          You do not need to set a new password. Once approved, you can sign in to the Seller Portal using your current account credentials.
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-4 bg-surface-gray border border-surface-border rounded-xs">
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                          Seller Account Password <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="Minimum 8 characters"
                            value={formData.password}
                            onChange={(e) => updateFormField('password', e.target.value)}
                            className="w-full h-10 px-3 pr-9 border border-surface-border focus:border-primary focus:outline-none bg-surface rounded-2xs"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-light hover:text-dark focus:outline-none"
                          >
                            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                        <span className="text-[10px] text-dark-light mt-1 block">
                          Used to log in to the Seller Center.
                        </span>
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                          Confirm Password <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            placeholder="Re-enter password"
                            value={formData.passwordConfirmation}
                            onChange={(e) => updateFormField('passwordConfirmation', e.target.value)}
                            className="w-full h-10 px-3 pr-9 border border-surface-border focus:border-primary focus:outline-none bg-surface rounded-2xs"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-light hover:text-dark focus:outline-none"
                          >
                            {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                        {formData.password && formData.passwordConfirmation && (
                          <span
                            className={cn(
                              'text-[10px] mt-1 block font-medium',
                              formData.password === formData.passwordConfirmation
                                ? 'text-emerald-600'
                                : 'text-rose-600'
                            )}
                          >
                            {formData.password === formData.passwordConfirmation
                              ? 'Passwords match'
                              : 'Passwords do not match'}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Trade License / TIN Registration Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="TRAD/DNCC/012948/2026"
                        value={formData.tradeLicenseNumber}
                        onChange={(e) => updateFormField('tradeLicenseNumber', e.target.value)}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        National ID (NID) / Passport Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="10 or 17 digit NID number"
                        value={formData.nidOrPassport}
                        onChange={(e) => updateFormField('nidOrPassport', e.target.value)}
                        className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                      Warehouse / Courier Pickup & Return Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Road / House / Area for courier parcel pickup"
                      value={formData.warehouseAddress}
                      onChange={(e) => updateFormField('warehouseAddress', e.target.value)}
                      className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Settlement Bank & Payout Configuration */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-surface-border pb-3">
                    <h3 className="text-base font-bold uppercase tracking-tight text-dark flex items-center gap-2">
                      <CreditCard size={18} className="text-primary" />
                      <span>Step 3: Settlement Bank & Payout Configuration</span>
                    </h3>
                    <p className="text-xs text-dark-light mt-0.5">
                      Your marketplace order proceeds will be automatically wired to this account. Required fields marked with <span className="text-rose-500 font-bold">*</span>.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Payout Channel <span className="text-rose-500">*</span>
                      </label>
                      <DropdownSelect
                        value={formData.payoutMethod}
                        onChange={(val) =>
                          updateFormField('payoutMethod', val as VendorApplicationData['payoutMethod'])
                        }
                        options={PAYOUT_METHOD_OPTIONS}
                        labelClassName="normal-case text-xs font-medium text-dark"
                        triggerClassName="w-full h-10 px-3 bg-surface border border-surface-border rounded-2xs"
                        contentClassName="w-[--radix-select-trigger-width] min-w-[260px]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                        Payout Frequency Cycle
                      </label>
                      <DropdownSelect
                        value={formData.payoutFrequency}
                        onChange={(val) => updateFormField('payoutFrequency', val)}
                        options={PAYOUT_FREQUENCY_OPTIONS}
                        labelClassName="normal-case text-xs font-normal text-dark"
                        triggerClassName="w-full h-10 px-3 bg-surface border border-surface-border rounded-2xs"
                        contentClassName="w-[--radix-select-trigger-width] min-w-[240px]"
                      />
                    </div>
                  </div>

                  {formData.payoutMethod === 'Bank Wire Transfer' ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                            Bank Name <span className="text-rose-500">*</span>
                          </label>
                          <DropdownSelect
                            value={formData.bankName}
                            onChange={(val) => updateFormField('bankName', val)}
                            options={BANK_OPTIONS}
                            labelClassName="normal-case text-xs font-normal text-dark"
                            triggerClassName="w-full h-10 px-3 bg-surface border border-surface-border rounded-2xs"
                            contentClassName="w-[--radix-select-trigger-width] min-w-[280px] max-h-60"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                            Branch Name
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Gulshan Branch"
                            value={formData.branchName}
                            onChange={(e) => updateFormField('branchName', e.target.value)}
                            className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                          />
                        </div>
                      </div>

                      {formData.bankName === 'Other Scheduled Bank' && (
                        <div className="animate-fadeIn">
                          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                            Specify Scheduled Bank Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Enter your scheduled bank name (e.g. ICB Islamic Bank)"
                            value={customBankName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCustomBankName(val);
                              saveDraft(formData, { bankCustom: val });
                            }}
                            className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs text-xs"
                          />
                          <span className="text-[10px] text-dark-light mt-1 block">
                            Enter the official legal registered name of your Bangladesh scheduled bank.
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                            Bank Account Title (Exact Name) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Nova Audio Labs Ltd."
                            value={formData.accountTitle}
                            onChange={(e) => updateFormField('accountTitle', e.target.value)}
                            className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                            Bank Account Number / IBAN <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 1102948573001"
                            value={formData.accountNumber}
                            onChange={(e) => updateFormField('accountNumber', e.target.value)}
                            className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                            Routing Number (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="9 digit routing number"
                            value={formData.routingNumber}
                            onChange={(e) => updateFormField('routingNumber', e.target.value)}
                            className="w-full h-10 px-3 border border-surface-border focus:border-primary focus:outline-none rounded-2xs"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Mobile Banking Form (bKash / Nagad) */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-4 bg-surface-gray border border-surface-border rounded-xs">
                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                          {formData.payoutMethod.includes('bKash') ? 'bKash' : 'Nagad'} Account Number <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 01700-000000"
                          value={formData.mobileBankingNumber}
                          onChange={(e) => updateFormField('mobileBankingNumber', e.target.value)}
                          className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1.5">
                          Registered Account Holder Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Full name as on mobile account"
                          value={formData.accountTitle}
                          onChange={(e) => updateFormField('accountTitle', e.target.value)}
                          className="w-full h-10 px-3 border border-surface-border bg-surface focus:border-primary focus:outline-none rounded-2xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: Review, KYC Documents & Seller Agreement */}
              {currentStep === 4 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-surface-border pb-3">
                    <h3 className="text-base font-bold uppercase tracking-tight text-dark flex items-center gap-2">
                      <FileText size={18} className="text-primary" />
                      <span>Step 4: Application Review & Service Level Agreement</span>
                    </h3>
                    <p className="text-xs text-dark-light mt-0.5">
                      Confirm your submitted details, attach verification documents, and accept marketplace terms.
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
                          Entity: {formData.businessType === 'Other' ? (businessTypeCustom || 'Other') : formData.businessType}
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
                        <span className="text-dark-light block text-[10px] uppercase font-bold">Settlement Channel:</span>
                        <span className="font-bold text-dark">
                          {formData.payoutMethod === 'Bank Wire Transfer'
                            ? `${formData.bankName === 'Other Scheduled Bank' ? (customBankName || 'Other Scheduled Bank') : formData.bankName} (${formData.accountNumber})`
                            : `${formData.payoutMethod} (${formData.mobileBankingNumber})`}
                        </span>
                        <span className="text-dark-light text-[11px] block">
                          Account: {formData.accountTitle}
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

                  {/* Real KYC Document Uploads */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-dark">
                      KYC Verification Documents (Optional or Recommended)
                    </h4>
                    <p className="text-[11px] text-dark-light">
                      Attaching verification files now accelerates your shop approval within 24 hours. (PDF, JPG, PNG up to 10MB)
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Trade License File Input */}
                      <div className="p-4 border border-dashed border-surface-border hover:border-primary/50 bg-surface-gray/50 rounded-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-dark">Trade License Document</span>
                          {tradeLicenseFile && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200 rounded-2xs">
                              Attached
                            </span>
                          )}
                        </div>

                        {tradeLicenseFile ? (
                          <div className="flex items-center justify-between p-2 bg-white border border-surface-border rounded-2xs text-xs">
                            <span className="truncate max-w-[180px] font-medium text-dark">
                              {tradeLicenseFile.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => setTradeLicenseFile(null)}
                              className="text-rose-600 hover:text-rose-800 text-[11px] font-bold"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 py-3 px-2 border border-surface-border bg-white rounded-2xs cursor-pointer hover:bg-surface-gray text-dark-light hover:text-dark transition-colors">
                            <Upload size={14} className="text-primary" />
                            <span className="text-[11px] font-semibold">Choose Trade License PDF / Image</span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={(e) => handleFileChange(e, 'trade')}
                            />
                          </label>
                        )}
                        <span className="text-[10px] text-dark-light block">
                          Doc Ref: {formData.tradeLicenseNumber || 'Not specified'}
                        </span>
                      </div>

                      {/* NID File Input */}
                      <div className="p-4 border border-dashed border-surface-border hover:border-primary/50 bg-surface-gray/50 rounded-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-dark">National ID / Passport Scan</span>
                          {nidFile && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200 rounded-2xs">
                              Attached
                            </span>
                          )}
                        </div>

                        {nidFile ? (
                          <div className="flex items-center justify-between p-2 bg-white border border-surface-border rounded-2xs text-xs">
                            <span className="truncate max-w-[180px] font-medium text-dark">
                              {nidFile.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => setNidFile(null)}
                              className="text-rose-600 hover:text-rose-800 text-[11px] font-bold"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 py-3 px-2 border border-surface-border bg-white rounded-2xs cursor-pointer hover:bg-surface-gray text-dark-light hover:text-dark transition-colors">
                            <Upload size={14} className="text-primary" />
                            <span className="text-[11px] font-semibold">Choose NID Card Scan / Photo</span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={(e) => handleFileChange(e, 'nid')}
                            />
                          </label>
                        )}
                        <span className="text-[10px] text-dark-light block">
                          NID No: {formData.nidOrPassport || 'Not specified'}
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
                          onChange={(e) => updateFormField('agreedToCommission', e.target.checked)}
                          className="accent-primary w-4 h-4 mt-0.5 shrink-0"
                        />
                        <span>
                          I agree to the standard <strong className="text-dark">5% - 10% marketplace commission</strong> deducted automatically from successfully delivered customer orders. There are zero listing fees or monthly subscription charges. <span className="text-rose-500 font-bold">*</span>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 cursor-pointer text-xs text-dark-muted">
                        <input
                          type="checkbox"
                          checked={formData.agreedToTerms}
                          onChange={(e) => updateFormField('agreedToTerms', e.target.checked)}
                          className="accent-primary w-4 h-4 mt-0.5 shrink-0"
                        />
                        <span>
                          I confirm that all sold items are authentic and covered by warranty. I commit to packing and handing over customer orders to the courier within <strong className="text-dark">48 hours</strong> and adhering to the <strong className="text-dark">Marketplace Seller Code of Conduct</strong>. <span className="text-rose-500 font-bold">*</span>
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
        </>
      )}
    </>
  );

  if (embedded) {
    return <div className="space-y-6">{wizardBody}</div>;
  }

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
                Reach over 500,000 active shoppers across Bangladesh. Enjoy automated courier tracking, low 5% commissions, and direct weekly bank & mobile payouts.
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

        {wizardBody}
      </div>
    </div>
  );
};
