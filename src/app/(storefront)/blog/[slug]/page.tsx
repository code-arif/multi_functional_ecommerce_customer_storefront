import * as React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronRight,
  Calendar,
  Clock,
  User,
  MessageSquare,
  Tag,
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  ArrowLeft,
  ArrowRight,
  FolderOpen,
} from 'lucide-react';
import { MOCK_BLOG_POSTS } from '@/data/mock-data';
import { BlogPost } from '@/types';
import {
  BlogMediaPlayer,
  BlogSidebar,
  BlogComments,
} from '@/components/modules/blog';
import { BrandSlider } from '@/components/modules/home/brand-slider';
import { BlogPostingJsonLd, BreadcrumbJsonLd } from '@/components/seo/json-ld';

interface BlogPostPageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  return MOCK_BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const post = MOCK_BLOG_POSTS.find((p) => p.slug === params.slug);

  if (!post) {
    return {
      title: 'Article Not Found | Z-SHOP Z-SHOP',
    };
  }

  return {
    title: `${post.title} | Z-SHOP Z-SHOP Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author.name],
      images: [post.featuredImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [post.featuredImage],
    },
  };
}

export default function BlogPostPage({ params }: BlogPostPageProps) {
  const post = MOCK_BLOG_POSTS.find((p) => p.slug === params.slug);

  if (!post) {
    notFound();
  }

  // Find previous and next posts
  const currentIndex = MOCK_BLOG_POSTS.findIndex((p) => p.slug === post.slug);
  const prevPost = currentIndex > 0 ? MOCK_BLOG_POSTS[currentIndex - 1] : null;
  const nextPost =
    currentIndex < MOCK_BLOG_POSTS.length - 1
      ? MOCK_BLOG_POSTS[currentIndex + 1]
      : null;

  // Related posts (same category, excluding current)
  const relatedPosts = MOCK_BLOG_POSTS.filter(
    (p) => p.category === post.category && p.slug !== post.slug
  ).slice(0, 2);

  const breadcrumbItems = [
    { name: 'Home', url: 'https://z-shop.example.com' },
    { name: 'Blog', url: 'https://z-shop.example.com/blog' },
    { name: post.title, url: `https://z-shop.example.com/blog/${post.slug}` },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbItems} />
      <BlogPostingJsonLd
        headline={post.title}
        image={`https://z-shop.example.com${post.featuredImage}`}
        datePublished={post.publishedAt}
        authorName={post.author.name}
        description={post.excerpt}
        url={`https://z-shop.example.com/blog/${post.slug}`}
      />

      {/* Breadcrumb Header */}
      <div className="bg-surface-gray border-b border-surface-border py-3">
        <div className="container mx-auto px-4">
          <nav aria-label="breadcrumb" className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight size={12} className="text-dark-muted" />
            <Link href="/blog" className="hover:text-primary transition-colors">
              Blog
            </Link>
            <ChevronRight size={12} className="text-dark-muted" />
            <span className="text-dark font-semibold truncate max-w-xs capitalize">
              {post.title}
            </span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Article Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-8">
            <article className="bg-surface border border-surface-border p-6 sm:p-8 shadow-sm space-y-6">
              {/* Media Player / Banner */}
              <div className="border border-surface-border overflow-hidden">
                <BlogMediaPlayer post={post} isDetailedView={true} />
              </div>

              {/* Meta bar */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-dark-muted border-b border-surface-border pb-3">
                <span className="bg-primary text-surface font-bold uppercase tracking-wider text-[10px] px-2.5 py-0.5">
                  {post.category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={13} className="text-primary" />
                  {post.publishedAt}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock size={13} className="text-primary" />
                  {post.readTime}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MessageSquare size={13} className="text-primary" />
                  {post.commentsCount} Comments
                </span>
              </div>

              {/* Title */}
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-dark tracking-tight leading-snug">
                {post.title}
              </h1>

              {/* Content Body */}
              <div className="prose prose-sm max-w-none text-dark-muted text-xs sm:text-sm leading-relaxed space-y-4">
                {post.content.split('\n\n').map((paragraph, idx) => {
                  if (paragraph.startsWith('### ')) {
                    return (
                      <h2
                        key={idx}
                        className="text-base sm:text-lg font-bold text-dark pt-3 pb-1 border-b border-surface-border"
                      >
                        {paragraph.replace('### ', '')}
                      </h2>
                    );
                  }
                  if (paragraph.startsWith('> ')) {
                    return (
                      <blockquote
                        key={idx}
                        className="border-l-4 border-primary bg-surface-gray p-4 italic text-dark my-4 text-xs sm:text-sm"
                      >
                        {paragraph.replace('> ', '')}
                      </blockquote>
                    );
                  }
                  if (paragraph.startsWith('1. ') || paragraph.startsWith('- ')) {
                    const lines = paragraph.split('\n');
                    return (
                      <ul key={idx} className="list-disc pl-5 space-y-1 my-3">
                        {lines.map((li, lIdx) => (
                          <li key={lIdx}>
                            {li.replace(/^[0-9]+\.\s*|-\s*/, '')}
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={idx}>{paragraph}</p>;
                })}
              </div>

              {/* Tags & Social Sharing Bar */}
              <div className="pt-6 border-t border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Tags */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold uppercase text-dark flex items-center gap-1">
                    <Tag size={13} className="text-primary" />
                    <span>Tags:</span>
                  </span>
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/blog?tag=${encodeURIComponent(tag)}`}
                      className="text-[11px] px-2 py-0.5 bg-surface-gray border border-surface-border hover:border-primary hover:text-primary transition-colors text-dark-muted"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>

                {/* Share icons */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-dark flex items-center gap-1">
                    <Share2 size={13} className="text-primary" />
                    <span>Share:</span>
                  </span>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=https://z-shop.example.com/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-surface-gray text-dark hover:bg-primary hover:text-surface flex items-center justify-center transition-colors border border-surface-border"
                    aria-label="Share on Facebook"
                  >
                    <Facebook size={14} />
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?url=https://z-shop.example.com/blog/${post.slug}&text=${encodeURIComponent(
                      post.title
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-surface-gray text-dark hover:bg-primary hover:text-surface flex items-center justify-center transition-colors border border-surface-border"
                    aria-label="Share on Twitter"
                  >
                    <Twitter size={14} />
                  </a>
                  <a
                    href={`https://www.linkedin.com/shareArticle?mini=true&url=https://z-shop.example.com/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-surface-gray text-dark hover:bg-primary hover:text-surface flex items-center justify-center transition-colors border border-surface-border"
                    aria-label="Share on LinkedIn"
                  >
                    <Linkedin size={14} />
                  </a>
                </div>
              </div>

              {/* Author Box */}
              <div className="p-5 bg-surface-gray border border-surface-border flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-surface-border overflow-hidden relative shrink-0">
                  {post.author.avatar ? (
                    <Image
                      src={post.author.avatar}
                      alt={post.author.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary text-surface font-bold">
                      {post.author.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                    <h3 className="font-bold text-sm text-dark">{post.author.name}</h3>
                    {post.author.role && (
                      <span className="text-xs text-primary font-semibold">
                        ({post.author.role})
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-dark-muted leading-relaxed">
                    {post.author.bio ||
                      'Contributing tech reviewer, acoustic specialist, and hardware enthusiast for Z-SHOP Z-SHOP.'}
                  </p>
                </div>
              </div>

              {/* Next / Prev Post Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-surface-border">
                {prevPost ? (
                  <Link
                    href={`/blog/${prevPost.slug}`}
                    className="p-3 bg-surface-gray border border-surface-border hover:border-primary transition-colors flex items-center gap-2 group text-left"
                  >
                    <ArrowLeft size={16} className="text-primary group-hover:-translate-x-1 transition-transform shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[10px] text-dark-light uppercase font-bold">
                        Previous Article
                      </span>
                      <span className="block text-xs font-semibold text-dark truncate group-hover:text-primary transition-colors">
                        {prevPost.title}
                      </span>
                    </div>
                  </Link>
                ) : (
                  <div />
                )}

                {nextPost && (
                  <Link
                    href={`/blog/${nextPost.slug}`}
                    className="p-3 bg-surface-gray border border-surface-border hover:border-primary transition-colors flex items-center justify-end gap-2 group text-right sm:col-start-2"
                  >
                    <div className="min-w-0">
                      <span className="block text-[10px] text-dark-light uppercase font-bold">
                        Next Article
                      </span>
                      <span className="block text-xs font-semibold text-dark truncate group-hover:text-primary transition-colors">
                        {nextPost.title}
                      </span>
                    </div>
                    <ArrowRight size={16} className="text-primary group-hover:translate-x-1 transition-transform shrink-0" />
                  </Link>
                )}
              </div>

              {/* Comments Section */}
              <BlogComments
                initialComments={post.comments}
                postTitle={post.title}
              />
            </article>
          </main>

          {/* Left/Right Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <BlogSidebar
              recentPosts={MOCK_BLOG_POSTS}
              selectedCategory={post.category}
            />
          </div>
        </div>

        {/* Brand Slider */}
        <section className="space-y-4 pt-6 border-t border-surface-border">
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
