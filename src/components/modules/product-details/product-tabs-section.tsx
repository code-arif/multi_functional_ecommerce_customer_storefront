'use client';

import * as React from 'react';
import { Product } from '@/types';
import { RatingStars, Button } from '@/components/ui';
import { CheckCircle2, User, Send, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductTabsSectionProps {
  product: Product;
}

export const ProductTabsSection: React.FC<ProductTabsSectionProps> = ({ product }) => {
  const [activeTab, setActiveTab] = React.useState<'desc' | 'specs' | 'reviews'>('desc');
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewName, setReviewName] = React.useState('');
  const [reviewComment, setReviewComment] = React.useState('');
  const [submittedReview, setSubmittedReview] = React.useState(false);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewComment) return;
    setSubmittedReview(true);
    setReviewName('');
    setReviewComment('');
    setTimeout(() => setSubmittedReview(false), 4000);
  };

  return (
    <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm">
      {/* Tab Navigation */}
      <div className="flex border-b border-surface-border gap-2 sm:gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('desc')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'desc'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Description
        </button>

        <button
          onClick={() => setActiveTab('specs')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'specs'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Specifications
        </button>

        <button
          onClick={() => setActiveTab('reviews')}
          className={cn(
            'pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors border-b-2 shrink-0 focus:outline-none',
            activeTab === 'reviews'
              ? 'border-primary text-primary'
              : 'border-transparent text-dark-light hover:text-dark'
          )}
        >
          Reviews ({product.reviewCount})
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-6 text-xs sm:text-sm text-dark-muted leading-relaxed">
        {/* Description Tab */}
        {activeTab === 'desc' && (
          <div className="space-y-4 animate-fadeIn">
            <p>{product.description}</p>
            <p>
              Designed and verified by <strong className="text-dark">{product.vendor.name}</strong>, this product meets the highest standards for performance, reliability, and everyday durability. It includes an official 1-year manufacturer warranty and 30-day money-back guarantee.
            </p>

            <div className="pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-dark mb-2">
                Key Features & Highlights:
              </h4>
              <ul className="space-y-1.5 text-xs text-dark-light">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Precision crafted with industrial-grade composite materials.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Factory calibrated for immediate plug-and-play operation.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Full compatibility with modern smart devices and companion software.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-primary shrink-0" />
                  <span>Direct customer warranty support backed by authorized vendor team.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Specifications Tab */}
        {activeTab === 'specs' && (
          <div className="animate-fadeIn">
            <div className="border border-surface-border overflow-hidden">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-surface-border">
                  <tr className="bg-surface-gray">
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Category</td>
                    <td className="px-4 py-3 text-dark-muted">{product.category}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-dark w-1/3">SKU Code</td>
                    <td className="px-4 py-3 text-dark-muted">{product.sku}</td>
                  </tr>
                  <tr className="bg-surface-gray">
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Sold By</td>
                    <td className="px-4 py-3 text-dark-muted">{product.vendor.name}</td>
                  </tr>
                  <tr className="bg-surface-gray">
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Seller Rating</td>
                    <td className="px-4 py-3 text-dark-muted">{product.vendor.rating} ★ (Verified Store)</td>
                  </tr>
                  {product.specifications &&
                    Object.entries(product.specifications).map(([key, val], idx) => (
                      <tr key={key} className={idx % 2 === 0 ? 'bg-surface' : 'bg-surface-gray'}>
                        <td className="px-4 py-3 font-bold text-dark w-1/3">{key}</td>
                        <td className="px-4 py-3 text-dark-muted">{val}</td>
                      </tr>
                    ))}
                  <tr>
                    <td className="px-4 py-3 font-bold text-dark w-1/3">Warranty</td>
                    <td className="px-4 py-3 text-dark-muted">12 Months Manufacturer Warranty</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Reviews List */}
            <div className="space-y-4">
              <div className="p-4 bg-surface-gray border border-surface-border flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-surface border border-surface-border flex items-center justify-center text-dark-light shrink-0">
                  <User size={18} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-dark">Alex Thorne</span>
                    <span className="text-[10px] text-dark-light">3 days ago</span>
                  </div>
                  <RatingStars rating={5} size={12} />
                  <p className="text-xs text-dark-muted">
                    Exceptional quality and fast delivery. Exactly as described by the vendor. Highly recommended!
                  </p>
                </div>
              </div>
            </div>

            {/* Write a Review Form */}
            <div className="border-t border-surface-border pt-6 space-y-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-dark">
                Add a Review for &ldquo;{product.title}&rdquo;
              </h4>

              {submittedReview ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  Thank you! Your review has been submitted for verification.
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Your Rating:
                    </label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setReviewRating(star)}
                          className="p-1 focus:outline-none"
                        >
                          <Star
                            size={16}
                            className={cn(
                              star <= reviewRating
                                ? 'fill-accent text-accent'
                                : 'text-gray-300'
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                        Your Email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="johndoe@example.com"
                        className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
                      Your Review *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Write your honest thoughts about the product..."
                      className="w-full p-3 border border-surface-border focus:border-primary focus:outline-none bg-surface"
                    />
                  </div>

                  <Button variant="primary" type="submit" className="flex items-center gap-2">
                    <Send size={14} />
                    <span>Submit Review</span>
                  </Button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
