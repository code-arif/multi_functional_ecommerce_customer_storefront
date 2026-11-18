'use client';

import * as React from 'react';
import { Product } from '@/types';
import {
  HelpCircle,
  MessageSquare,
  ShieldCheck,
  Send,
  ThumbsUp,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface QuestionItem {
  id: string;
  userName: string;
  question: string;
  createdAt: string;
  answer?: string;
  answeredBy?: string;
  answeredAt?: string;
  isSeller?: boolean;
  helpfulCount: number;
}

export interface ProductQuestionsSectionProps {
  product: Product;
}

export const ProductQuestionsSection: React.FC<ProductQuestionsSectionProps> = ({ product }) => {
  // Initial realistic questions tailored to the product
  const [questions, setQuestions] = React.useState<QuestionItem[]>([
    {
      id: 'q1',
      userName: 'Tanvir Hossain',
      question: 'Is this product 100% genuine and does it come in the original manufacturer sealed box?',
      createdAt: '2 days ago',
      answer: `Yes, absolutely! All units sold by ${product.vendor.name} are 100% authentic, brand new, and factory sealed with manufacturer holographic verification tags.`,
      answeredBy: `${product.vendor.name} (Seller)`,
      answeredAt: '1 day ago',
      isSeller: true,
      helpfulCount: 14,
    },
    {
      id: 'q2',
      userName: 'Nafis Ahmed',
      question: 'How long is the official warranty coverage and how do I claim it if needed?',
      createdAt: '4 days ago',
      answer: 'This item includes a 1-Year Official Manufacturer Warranty. You will receive an official digital invoice with your package which can be presented at any authorized service center.',
      answeredBy: `${product.vendor.name} (Seller)`,
      answeredAt: '3 days ago',
      isSeller: true,
      helpfulCount: 9,
    },
    {
      id: 'q3',
      userName: 'Farhana Kabir',
      question: 'Does the package include all cables and accessories shown in the pictures?',
      createdAt: '1 week ago',
      answer: 'Yes, full in-box accessories are included: the main device, original charging cable/power adapter, and the bilingual user instruction manual.',
      answeredBy: `${product.vendor.name} (Seller)`,
      answeredAt: '6 days ago',
      isSeller: true,
      helpfulCount: 6,
    },
    {
      id: 'q4',
      userName: 'Shakil Mahmud',
      question: 'What is the estimated delivery time for orders to Chittagong / Sylhet?',
      createdAt: '2 weeks ago',
      answer: 'Inside Dhaka delivery takes 24 to 48 hours. For Chittagong, Sylhet, and other nationwide locations, it takes approximately 2 to 4 business days via express parcel courier.',
      answeredBy: `${product.vendor.name} (Seller)`,
      answeredAt: '2 weeks ago',
      isSeller: true,
      helpfulCount: 11,
    },
  ]);

  const [searchQuery, setSearchQuery] = React.useState('');
  const [newQuestion, setNewQuestion] = React.useState('');
  const [askerName, setAskerName] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submittedNotice, setSubmittedNotice] = React.useState(false);
  const [votedMap, setVotedMap] = React.useState<Record<string, boolean>>({});

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;

    setIsSubmitting(true);

    const questionObj: QuestionItem = {
      id: `q-${Date.now()}`,
      userName: askerName.trim() || 'Verified Shopper',
      question: newQuestion.trim(),
      createdAt: 'Just now',
      answer: `Thank you for your question! ${product.vendor.name} usually responds to customer inquiries within 2 to 4 hours.`,
      answeredBy: `${product.vendor.name} (Seller)`,
      answeredAt: 'Pending confirmation',
      isSeller: true,
      helpfulCount: 0,
    };

    setTimeout(() => {
      setQuestions((prev) => [questionObj, ...prev]);
      setNewQuestion('');
      setAskerName('');
      setIsSubmitting(false);
      setSubmittedNotice(true);
      setTimeout(() => setSubmittedNotice(false), 5000);
    }, 600);
  };

  const handleHelpfulVote = (id: string) => {
    if (votedMap[id]) return;

    setVotedMap((prev) => ({ ...prev, [id]: true }));
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, helpfulCount: q.helpfulCount + 1 } : q))
    );
  };

  const filteredQuestions = React.useMemo(() => {
    if (!searchQuery.trim()) return questions;
    const query = searchQuery.toLowerCase();
    return questions.filter(
      (q) =>
        q.question.toLowerCase().includes(query) ||
        (q.answer && q.answer.toLowerCase().includes(query)) ||
        q.userName.toLowerCase().includes(query)
    );
  }, [questions, searchQuery]);

  return (
    <div id="questions-answers" className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
      {/* Section Header */}
      <div className="border-b border-surface-border pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-none bg-surface-gray border border-surface-border text-primary flex items-center justify-center">
              <HelpCircle size={17} />
            </div>
            <h3 className="text-lg font-bold uppercase tracking-wide text-dark">
              Questions About This Product ({questions.length})
            </h3>
          </div>
          <p className="text-xs text-dark-light">
            Have questions about specifications, compatibility, or delivery? Ask the seller directly.
          </p>
        </div>

        {/* Search Questions */}
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Search questions or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 px-3 pl-8 text-xs border border-surface-border focus:border-primary focus:outline-none bg-surface"
          />
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-dark-light pointer-events-none" />
        </div>
      </div>

      {/* Ask Question Form (Daraz Style) */}
      <div className="bg-surface-gray p-4 sm:p-5 border border-surface-border space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-dark">
          <MessageSquare size={15} className="text-primary" />
          <span>Ask Seller a Question</span>
        </div>

        {submittedNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>
              Your question has been posted! The seller ({product.vendor.name}) has been notified.
            </span>
          </div>
        )}

        <form onSubmit={handleAskQuestion} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <input
                type="text"
                placeholder="Your Name (optional)"
                value={askerName}
                onChange={(e) => setAskerName(e.target.value)}
                className="w-full h-10 px-3 text-xs border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                placeholder={`Ask ${product.vendor.name} a question about ${product.title}...`}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full h-10 px-3 text-xs border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-[11px] text-dark-light">
              Questions should be related directly to product specifications, sizing, or warranty.
            </span>
            <button
              type="submit"
              disabled={isSubmitting || !newQuestion.trim()}
              className="sqr-btn py-2 px-5 text-xs flex items-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              <Send size={12} />
              <span>{isSubmitting ? 'Posting...' : 'Ask Question'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Questions List */}
      <div className="space-y-4 pt-2">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-8 bg-surface-gray border border-surface-border space-y-2">
            <AlertCircle size={24} className="mx-auto text-dark-light" />
            <p className="text-xs font-semibold text-dark">No questions found</p>
            <p className="text-xs text-dark-light">
              {searchQuery
                ? `No questions match "${searchQuery}". Try a different keyword.`
                : 'There are no questions for this product yet. Be the first to ask!'}
            </p>
          </div>
        ) : (
          filteredQuestions.map((item) => (
            <div
              key={item.id}
              className="border border-surface-border p-4 sm:p-5 bg-surface hover:border-dark-light/40 transition-colors space-y-3"
            >
              {/* Question Row */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-none bg-dark text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  Q
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-semibold text-dark leading-snug">
                    {item.question}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-dark-light mt-1">
                    <span>by {item.userName}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} />
                      {item.createdAt}
                    </span>
                  </div>
                </div>
              </div>

              {/* Answer Row */}
              {item.answer && (
                <div className="pl-9 pt-2 border-t border-surface-border/60">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-none bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      A
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-[13px] text-dark-muted leading-relaxed">
                        {item.answer}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 mt-2.5 pt-2 border-t border-surface-border/40 text-[11px]">
                        <div className="flex items-center gap-1.5 text-dark-light">
                          {item.isSeller && (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5">
                              <ShieldCheck size={12} className="text-emerald-600" />
                              <span>Verified Seller</span>
                            </span>
                          )}
                          <span className="font-medium text-dark">{item.answeredBy}</span>
                          <span>•</span>
                          <span>{item.answeredAt}</span>
                        </div>

                        {/* Helpful vote */}
                        <button
                          type="button"
                          onClick={() => handleHelpfulVote(item.id)}
                          className={cn(
                            'inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors px-2 py-0.5 border',
                            votedMap[item.id]
                              ? 'border-primary text-primary bg-primary-light font-bold'
                              : 'border-surface-border text-dark-light hover:border-dark hover:text-dark bg-surface'
                          )}
                        >
                          <ThumbsUp size={11} className={votedMap[item.id] ? 'fill-primary' : ''} />
                          <span>Helpful? ({item.helpfulCount})</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
