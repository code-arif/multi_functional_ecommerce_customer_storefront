'use client';

import * as React from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui';

export function ContactForm() {
  const [formData, setFormData] = React.useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = React.useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = React.useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      setErrorMessage('Please fill in all required fields (Name, Email, Message).');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    // Simulate async submission
    setTimeout(() => {
      setStatus('success');
      setFormData({
        name: '',
        phone: '',
        email: '',
        subject: '',
        message: '',
      });
    }, 1200);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status === 'success' && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded flex items-start gap-3">
          <CheckCircle2 size={20} className="shrink-0 text-emerald-600 mt-0.5" />
          <div className="text-xs">
            <strong className="block font-bold">Message sent successfully!</strong>
            <span>Thank you for reaching out. Our support team will review your inquiry and reply within 24 hours.</span>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded flex items-start gap-3">
          <AlertCircle size={20} className="shrink-0 text-red-600 mt-0.5" />
          <div className="text-xs">
            <strong className="block font-bold">Unable to send message</strong>
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-xs font-bold uppercase text-dark mb-1">
            Your Name <span className="text-primary">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="John Doe"
            className="w-full min-h-[44px] px-3.5 py-2.5 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-xs font-bold uppercase text-dark mb-1">
            Phone Number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+1 (555) 000-0000"
            className="w-full min-h-[44px] px-3.5 py-2.5 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className="block text-xs font-bold uppercase text-dark mb-1">
            Email Address <span className="text-primary">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="john@example.com"
            className="w-full min-h-[44px] px-3.5 py-2.5 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label htmlFor="subject" className="block text-xs font-bold uppercase text-dark mb-1">
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            value={formData.subject}
            onChange={handleChange}
            placeholder="Inquiry or Order Reference"
            className="w-full min-h-[44px] px-3.5 py-2.5 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-bold uppercase text-dark mb-1">
          Your Message <span className="text-primary">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          value={formData.message}
          onChange={handleChange}
          placeholder="Describe your inquiry, order question, or vendor registration details..."
          className="w-full min-h-[120px] p-3 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
        />
      </div>

      <div>
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="min-h-[44px] px-8 py-3 bg-dark hover:bg-primary text-surface font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {status === 'submitting' ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send size={15} />
              <span>Send Message</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
