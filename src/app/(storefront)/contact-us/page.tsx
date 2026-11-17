import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Headphones,
  ShieldCheck,
} from 'lucide-react';
import { BrandSlider } from '@/components/modules/home/brand-slider';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { ContactForm } from './contact-form';

export const metadata: Metadata = {
  title: 'Contact Us | Z-SHOP Z-SHOP Multi-Vendor Mega Shop',
  description:
    'Contact the Z-SHOP Z-SHOP support team, vendor assistance desk, or submit customer service inquiries.',
  openGraph: {
    title: 'Contact Us | Z-SHOP Z-SHOP',
    description:
      'Contact the Z-SHOP Z-SHOP support team, vendor assistance desk, or submit customer service inquiries.',
  },
};

export default function ContactUsPage() {
  const breadcrumbItems = [
    { name: 'Home', url: 'https://z-shop.example.com' },
    { name: 'Contact Us', url: 'https://z-shop.example.com/contact-us' },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbItems} />

      {/* Breadcrumb Header */}
      <div className="bg-surface-gray border-b border-surface-border py-3">
        <div className="container mx-auto px-4">
          <nav aria-label="breadcrumb" className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight size={12} className="text-dark-muted" />
            <span className="text-dark font-semibold capitalize">Contact Us</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Inquiry Form */}
          <div className="lg:col-span-7 bg-surface p-6 sm:p-8 border border-surface-border shadow-sm">
            <div className="mb-6 space-y-1">
              <span className="text-xs uppercase font-extrabold tracking-widest text-primary">
                Direct Inquiry
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-dark uppercase tracking-wide">
                Tell Us About Your Project
              </h1>
              <p className="text-xs text-dark-muted">
                Have questions about bulk orders, seller onboarding, or product specifications? Send us a message and our specialists will respond promptly.
              </p>
            </div>

            <ContactForm />
          </div>

          {/* Right Column: Contact Info & Working Hours */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
              <div className="space-y-2">
                <span className="text-xs uppercase font-extrabold tracking-widest text-primary">
                  Get In Touch
                </span>
                <h2 className="text-xl font-extrabold text-dark uppercase tracking-wide">
                  Customer & Vendor Care
                </h2>
                <div className="w-12 h-0.5 bg-primary" />
                <p className="text-xs text-dark-muted leading-relaxed">
                  Claritas est etiam processus dynamicus, qui sequitur mutationem consuetudium lectorum. Our global support desk is equipped to resolve order queries, marketplace disputes, and vendor partnership requests.
                </p>
              </div>

              {/* Direct Info List */}
              <div className="space-y-4 text-xs text-dark-muted pt-2 border-t border-surface-border">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-light text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <strong className="block text-dark font-bold">Headquarters & Logistics Center:</strong>
                    <span>House #5, Block #C, Banasree Main Rd, Dhaka 1219</span>
                    <span className="block text-dark-light">Branch: 40 Baria St, Suite 133/2, New York, NY 10001</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-light text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Mail size={16} />
                  </div>
                  <div>
                    <strong className="block text-dark font-bold">Email Contacts:</strong>
                    <a href="mailto:support@Z-SHOP-zshop.com" className="hover:text-primary transition-colors block">
                      General Support: support@Z-SHOP-zshop.com
                    </a>
                    <a href="mailto:vendors@Z-SHOP-zshop.com" className="hover:text-primary transition-colors block">
                      Vendor Onboarding: vendors@Z-SHOP-zshop.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-light text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Phone size={16} />
                  </div>
                  <div>
                    <strong className="block text-dark font-bold">Telephone Support:</strong>
                    <span className="block">+880 132 456 57 (International)</span>
                    <span className="block text-primary font-semibold">+1 (800) 555-0199 (US Toll-Free)</span>
                  </div>
                </div>
              </div>

              {/* Operating Hours Box */}
              <div className="bg-surface-gray p-4 border border-surface-border space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-dark uppercase tracking-wider">
                  <Clock size={16} className="text-primary" />
                  <span>Working Hours</span>
                </div>
                <div className="text-xs text-dark-muted space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-dark">Monday – Saturday:</span>
                    <span>08:00 AM – 10:00 PM (EST)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-dark">Sunday:</span>
                    <span className="text-primary font-semibold">Priority Escalations Only</span>
                  </div>
                </div>
              </div>

              {/* Verified Trust Badge */}
              <div className="flex items-center gap-3 p-3 bg-primary-light/50 border border-primary/20 rounded">
                <ShieldCheck size={24} className="text-primary shrink-0" />
                <p className="text-[11px] text-dark-muted leading-tight">
                  <strong className="text-dark font-bold">Guaranteed Response Time:</strong> All customer support tickets receive an initial resolution status within 2 hours.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Location Map */}
        <section className="bg-surface border border-surface-border shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-dark">
                Global Operations & Distribution Hub
              </h3>
              <p className="text-xs text-dark-muted">
                Visit our logistics center or book an appointment with our vendor onboarding consultants.
              </p>
            </div>
            <a
              href="https://maps.google.com/?q=Banasree+Dhaka"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <MapPin size={14} />
              <span>Open in Google Maps</span>
            </a>
          </div>

          <div className="h-[360px] sm:h-[420px] w-full relative bg-surface-gray">
            <iframe
              title="Z-SHOP Z-SHOP Office Location"
              src="https://www.openstreetmap.org/export/embed.html?bbox=90.4190%2C23.7550%2C90.4450%2C23.7750&amp;layer=mapnik&amp;marker=23.763491%2C90.431167"
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </section>

        {/* Brands Section */}
        <section className="space-y-4">
          <div className="text-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-dark-muted">
              Marketplace Brand Partners
            </h3>
          </div>
          <BrandSlider />
        </section>
      </div>
    </>
  );
}
