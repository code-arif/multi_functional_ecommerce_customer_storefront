'use client';

import * as React from 'react';
import { Product } from '@/types';
import {
  productQuestionApi,
  ProductQuestionItem,
  ProductQuestionPagination,
  ProductQuestionSummary,
} from '@/lib/api/modules/product-question.api';
import { ApiError } from '@/lib/api/client';
import { useAuthStore } from '@/store/auth-store';
import { useAuthModalStore } from '@/store/auth-modal-store';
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
  Loader2,
  ChevronDown,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductQuestionsSectionProps {
  product: Product;
}

function formatRelativeTime(isoString?: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDuration(seconds?: number | null): string | null {
  if (seconds === null || seconds === undefined || seconds < 0) return null;
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))}m`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1).replace(/\.0$/, '')}h`;
  return `${(seconds / 86400).toFixed(1).replace(/\.0$/, '')}d`;
}

export const ProductQuestionsSection: React.FC<ProductQuestionsSectionProps> = ({ product }) => {
  const user = useAuthStore((state) => state.user);
  const openQuickLogin = useAuthModalStore((state) => state.openQuickLogin);

  const [questions, setQuestions] = React.useState<ProductQuestionItem[]>([]);
  const [summary, setSummary] = React.useState<ProductQuestionSummary>({
    total: 0,
    answered: 0,
    pending: 0,
    avg_response_seconds: null,
  });
  const [pagination, setPagination] = React.useState<ProductQuestionPagination | null>(null);

  const [searchQuery, setSearchQuery] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const [newQuestion, setNewQuestion] = React.useState('');
  const [askerName, setAskerName] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submittedNotice, setSubmittedNotice] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [votedMap, setVotedMap] = React.useState<Record<string, boolean>>({});
  const [votingUuid, setVotingUuid] = React.useState<string | null>(null);

  // Sync default display name from signed-in user once if empty
  React.useEffect(() => {
    if (user?.name && !askerName) {
      setAskerName(user.name);
    }
  }, [user?.name]);

  // Debounce search query for scalable server-side filtering
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchQuestions = React.useCallback(
    async (page = 1, append = false) => {
      if (!product?.slug) return;
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }

      try {
        const res = await productQuestionApi.list(product.slug, {
          search: debouncedSearch || undefined,
          page,
          per_page: 10,
        });

        setQuestions((prev) => (append ? [...prev, ...(res.data || [])] : res.data || []));
        if (res.summary) setSummary(res.summary);
        if (res.pagination) setPagination(res.pagination);
      } catch {
        if (!append) {
          setQuestions([]);
        }
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [product?.slug, debouncedSearch]
  );

  React.useEffect(() => {
    fetchQuestions(1, false);
  }, [fetchQuestions]);

  const submitQuestion = async (questionText: string, displayName: string) => {
    const authState = useAuthStore.getState();
    if (!authState.isAuthenticated || !authState.token) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSubmittedNotice(false);

    try {
      const res = await productQuestionApi.ask(authState.token, product.slug, {
        question: questionText,
        asker_name: displayName || undefined,
      });

      if (res.data) {
        setQuestions((prev) => [res.data, ...prev]);
        setSummary((prev) => ({
          ...prev,
          total: prev.total + 1,
          pending: prev.pending + 1,
        }));
      }

      setNewQuestion('');
      setSubmittedNotice(true);
      setTimeout(() => setSubmittedNotice(false), 6000);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to submit your question right now. Please try again.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (trimmed.length < 5) {
      setErrorMessage('Please enter at least 5 characters for your question.');
      return;
    }

    setErrorMessage(null);
    const authState = useAuthStore.getState();
    const displayName = askerName.trim();

    if (!authState.isAuthenticated || !authState.token) {
      openQuickLogin({
        title: 'Sign In to Ask the Seller',
        message: 'Sign in so we can link your question and notify you as soon as an answer arrives.',
        onSuccess: async () => {
          await submitQuestion(trimmed, displayName);
        },
      });
      return;
    }

    await submitQuestion(trimmed, displayName);
  };

  const handleHelpfulVote = async (uuid: string) => {
    if (votedMap[uuid] || votingUuid === uuid) return;

    setVotingUuid(uuid);
    try {
      const token = useAuthStore.getState().token;
      const res = await productQuestionApi.voteHelpful(uuid, token);
      if (res.data) {
        setVotedMap((prev) => ({ ...prev, [uuid]: true }));
        setQuestions((prev) =>
          prev.map((q) =>
            q.uuid === uuid
              ? { ...q, helpful_count: Number(res.data.helpful_count ?? q.helpful_count) }
              : q
          )
        );
      }
    } catch {
      // Keep UI responsive without throwing
    } finally {
      setVotingUuid(null);
    }
  };

  const avgResponseLabel = formatDuration(summary.avg_response_seconds);
  const hasMore = Boolean(pagination && pagination.current_page < pagination.last_page);

  return (
    <div id="questions-answers" className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm space-y-6">
      {/* Section Header */}
      <div className="border-b border-surface-border pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-none bg-surface-gray border border-surface-border text-primary flex items-center justify-center">
              <HelpCircle size={17} />
            </div>
            <h3 className="text-lg font-bold uppercase tracking-wide text-dark">
              Questions About This Product ({summary.total})
            </h3>
            {avgResponseLabel && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Clock size={11} />
                Avg reply: {avgResponseLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-dark-light">
            Have questions about specifications, compatibility, or delivery? Ask {product.vendor?.name || 'the seller'} directly.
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

      {/* Ask Question Form */}
      <div className="bg-surface-gray p-4 sm:p-5 border border-surface-border space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-dark">
          <div className="flex items-center gap-2">
            <MessageSquare size={15} className="text-primary" />
            <span>Ask Seller a Question</span>
          </div>
          <span className="text-[11px] font-medium normal-case text-dark-light">
            {summary.answered} answered • {summary.pending} awaiting reply
          </span>
        </div>

        {submittedNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>
              Your question has been submitted! {product.vendor?.name || 'The seller'} and our support team have been notified.
            </span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMessage}</span>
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
                maxLength={120}
                className="w-full h-10 px-3 text-xs border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                minLength={5}
                maxLength={1000}
                placeholder={`Ask ${product.vendor?.name || 'the seller'} a question about ${product.title}...`}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full h-10 px-3 text-xs border border-surface-border focus:border-primary focus:outline-none bg-surface"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs pt-1">
            <span className="text-[11px] text-dark-light">
              Questions are answered by the seller or Z-SHOP official support if the seller is unavailable.
            </span>
            <button
              type="submit"
              disabled={isSubmitting || newQuestion.trim().length < 5}
              className="sqr-btn py-2 px-5 text-xs flex items-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              {isSubmitting ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <Send size={12} />
              )}
              <span>{isSubmitting ? 'Posting...' : 'Ask Question'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Questions List */}
      <div className="space-y-4 pt-2">
        {isLoading ? (
          <div className="text-center py-10 bg-surface-gray border border-surface-border space-y-2">
            <Loader2 size={22} className="mx-auto text-primary animate-spin" />
            <p className="text-xs text-dark-light">Loading product questions...</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-8 bg-surface-gray border border-surface-border space-y-2">
            <AlertCircle size={24} className="mx-auto text-dark-light" />
            <p className="text-xs font-semibold text-dark">No questions found</p>
            <p className="text-xs text-dark-light">
              {debouncedSearch
                ? `No questions match "${debouncedSearch}". Try a different keyword.`
                : 'There are no questions for this product yet. Be the first to ask!'}
            </p>
          </div>
        ) : (
          <>
            {questions.map((item) => {
              const replyDuration = formatDuration(item.response_seconds);
              const isVoted = Boolean(votedMap[item.uuid]);

              return (
                <div
                  key={item.uuid}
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
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-dark-light mt-1">
                        <span>by {item.asker_name}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock size={11} />
                          {formatRelativeTime(item.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Answer Row or Pending Notice */}
                  {item.answer ? (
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
                            <div className="flex flex-wrap items-center gap-1.5 text-dark-light">
                              {item.is_seller_answer ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5">
                                  <ShieldCheck size={12} className="text-emerald-600" />
                                  <span>Verified Seller</span>
                                </span>
                              ) : item.is_admin_fallback ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5">
                                  <Shield size={11} className="text-indigo-600" />
                                  <span>Official Support</span>
                                </span>
                              ) : null}
                              <span className="font-medium text-dark">
                                {item.answered_by_name || product.vendor?.name || 'Store Support'}
                              </span>
                              <span>•</span>
                              <span>{formatRelativeTime(item.answered_at)}</span>
                              {replyDuration && (
                                <span className="text-dark-light">• Replied in {replyDuration}</span>
                              )}
                            </div>

                            {/* Helpful vote */}
                            <button
                              type="button"
                              disabled={votingUuid === item.uuid}
                              onClick={() => handleHelpfulVote(item.uuid)}
                              className={cn(
                                'inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors px-2 py-0.5 border disabled:opacity-60',
                                isVoted
                                  ? 'border-primary text-primary bg-primary-light font-bold'
                                  : 'border-surface-border text-dark-light hover:border-dark hover:text-dark bg-surface'
                              )}
                            >
                              <ThumbsUp size={11} className={isVoted ? 'fill-primary' : ''} />
                              <span>Helpful? ({item.helpful_count})</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="pl-9 pt-2 border-t border-surface-border/60 flex items-center justify-between gap-2 text-[11px] text-amber-700">
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2 py-1 font-medium">
                        <Clock size={12} />
                        Awaiting reply from {product.vendor?.name || 'seller'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {hasMore && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  disabled={isLoadingMore}
                  onClick={() => fetchQuestions((pagination?.current_page || 1) + 1, true)}
                  className="px-5 py-2 text-xs font-semibold border border-surface-border bg-surface hover:border-dark text-dark flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isLoadingMore ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <ChevronDown size={13} />
                  )}
                  <span>
                    {isLoadingMore
                      ? 'Loading more...'
                      : `Load More Questions (${questions.length} of ${pagination?.total ?? questions.length})`}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
