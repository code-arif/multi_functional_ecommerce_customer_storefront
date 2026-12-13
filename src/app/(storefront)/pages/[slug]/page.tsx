'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronRight, Home, FileText, ArrowLeft } from 'lucide-react';
import { cmsApi, CmsPageItem } from '@/lib/api/modules/cms.api';
import { sanitizeHtml } from '@/lib/sanitize-html';

export default function DynamicCmsPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ? decodeURIComponent(params.slug) : '';

  const [page, setPage] = React.useState<CmsPageItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);

  React.useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setNotFound(false);

    cmsApi
      .getPageBySlug(slug)
      .then((item) => {
        if (!active) return;
        if (!item) {
          setNotFound(true);
        } else {
          setPage(item);
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="bg-surface-gray pb-16 min-h-[60vh]">
      <div className="bg-surface border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-text-muted">
            <Link href="/" className="hover:text-primary flex items-center gap-1 transition-colors">
              <Home size={12} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <span className="text-text-main font-semibold truncate">
              {page?.title || slug || 'Page'}
            </span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        {loading ? (
          <div className="bg-surface border border-surface-border p-8 space-y-4 animate-pulse">
            <div className="h-8 w-64 bg-surface-gray" />
            <div className="h-4 w-full bg-surface-gray" />
            <div className="h-4 w-5/6 bg-surface-gray" />
            <div className="h-4 w-2/3 bg-surface-gray" />
          </div>
        ) : notFound || !page ? (
          <div className="bg-surface border border-surface-border p-12 text-center space-y-4 max-w-xl mx-auto">
            <FileText size={36} className="mx-auto text-text-muted" />
            <h1 className="text-xl font-black uppercase tracking-tight text-text-main">
              Page Not Found
            </h1>
            <p className="text-sm text-text-muted">
              The requested page could not be found or is not published yet.
            </p>
            <Link href="/" className="sqr-btn inline-flex items-center gap-2 text-xs">
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </Link>
          </div>
        ) : (
          <article className="bg-surface border border-surface-border shadow-sm p-6 sm:p-10 space-y-6">
            <header className="border-b border-surface-border pb-4 space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-text-main">
                {page.title}
              </h1>
              {page.excerpt && (
                <p className="text-sm text-text-muted">{page.excerpt}</p>
              )}
            </header>
            <div
              className="prose prose-sm max-w-none text-text-main leading-relaxed"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
            />
          </article>
        )}
      </div>
    </div>
  );
}
