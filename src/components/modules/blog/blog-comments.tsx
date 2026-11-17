'use client';

import * as React from 'react';
import Image from 'next/image';
import { MessageSquare, Send, CheckCircle2, AlertCircle, CornerDownRight, User } from 'lucide-react';
import { BlogComment } from '@/types';

interface BlogCommentsProps {
  initialComments: BlogComment[];
  postTitle: string;
}

export function BlogComments({ initialComments, postTitle }: BlogCommentsProps) {
  const [comments, setComments] = React.useState<BlogComment[]>(initialComments);
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    website: '',
    message: '',
  });
  const [status, setStatus] = React.useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [replyTo, setReplyTo] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      return;
    }

    setStatus('submitting');

    setTimeout(() => {
      const newComment: BlogComment = {
        id: `c-new-${Date.now()}`,
        author: formData.name.trim(),
        date: 'Just now',
        content: replyTo
          ? `@${replyTo} ${formData.message.trim()}`
          : formData.message.trim(),
        avatar: '/images/testimonial/team_member1.jpg',
      };

      setComments((prev) => [...prev, newComment]);
      setStatus('success');
      setFormData({ name: '', email: '', website: '', message: '' });
      setReplyTo(null);
    }, 800);
  };

  return (
    <div className="space-y-8 pt-6 border-t border-surface-border">
      {/* Comments Header */}
      <div className="flex items-center justify-between border-b border-surface-border pb-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-dark flex items-center gap-2">
          <MessageSquare size={16} className="text-primary" />
          <span>{comments.length.toString().padStart(2, '0')} Comments</span>
        </h3>
        <span className="text-xs text-dark-light">Join the conversation</span>
      </div>

      {/* Comments List */}
      {comments.length > 0 ? (
        <div className="space-y-5">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="p-4 sm:p-5 bg-surface-gray/70 border border-surface-border space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-border overflow-hidden relative shrink-0">
                    {comment.avatar ? (
                      <Image
                        src={comment.avatar}
                        alt={comment.author}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary text-surface font-bold text-xs">
                        {comment.author.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-dark">{comment.author}</h4>
                    <span className="text-[11px] text-dark-light">{comment.date}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setReplyTo(comment.author)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:text-primary-dark transition-colors py-1 px-2 border border-primary/20 hover:border-primary"
                >
                  <CornerDownRight size={12} />
                  <span>Reply</span>
                </button>
              </div>

              <p className="text-xs text-dark-muted leading-relaxed pl-13">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-6 text-center text-xs text-dark-muted bg-surface-gray border border-surface-border">
          No comments yet. Be the first to share your thoughts on &ldquo;{postTitle}&rdquo;!
        </div>
      )}

      {/* Leave a Reply Form */}
      <div className="bg-surface p-6 border border-surface-border shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-dark">
            {replyTo ? `Reply to ${replyTo}` : 'Leave A Reply'}
          </h3>
          <p className="text-xs text-dark-muted">
            Your email address will not be published. Required fields are marked *
          </p>
          {replyTo && (
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="text-[11px] text-primary hover:underline mt-1"
            >
              Cancel reply
            </button>
          )}
        </div>

        {status === 'success' && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded flex items-center gap-2 text-xs">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>Thank you! Your comment has been posted.</span>
          </div>
        )}

        {status === 'error' && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded flex items-center gap-2 text-xs">
            <AlertCircle size={16} className="text-red-600 shrink-0" />
            <span>Please fill in all required fields (Name, Email, Message).</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="comment-name" className="block text-xs font-bold uppercase text-dark mb-1">
                Name <span className="text-primary">*</span>
              </label>
              <input
                id="comment-name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                className="w-full min-h-[44px] px-3.5 py-2 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="comment-email" className="block text-xs font-bold uppercase text-dark mb-1">
                Email <span className="text-primary">*</span>
              </label>
              <input
                id="comment-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
                className="w-full min-h-[44px] px-3.5 py-2 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="comment-website" className="block text-xs font-bold uppercase text-dark mb-1">
                Website
              </label>
              <input
                id="comment-website"
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://yoursite.com"
                className="w-full min-h-[44px] px-3.5 py-2 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="comment-message" className="block text-xs font-bold uppercase text-dark mb-1">
              Comment <span className="text-primary">*</span>
            </label>
            <textarea
              id="comment-message"
              rows={4}
              required
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Write your comment or question here..."
              className="w-full min-h-[100px] p-3 text-xs text-dark bg-surface border border-surface-border focus:border-primary focus:outline-none transition-colors"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="min-h-[44px] px-6 py-2.5 bg-dark hover:bg-primary text-surface font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Send size={14} />
              <span>{status === 'submitting' ? 'Posting...' : 'Post Comment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
