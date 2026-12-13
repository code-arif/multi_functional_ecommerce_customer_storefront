import React from 'react';
import { serializeJsonLd } from '@/lib/sanitize-html';

interface OrganizationJsonLdProps {
  name?: string;
  url?: string;
  logo?: string;
  contactPoint?: {
    telephone: string;
    contactType: string;
    areaServed?: string;
  };
}

export function OrganizationJsonLd({
  name = 'Z-SHOP Multi-Vendor Mega Shop',
  url = 'https://z-shop.example.com',
  logo = 'https://z-shop.example.com/images/logo/logo.svg',
  contactPoint = {
    telephone: '+88013245657',
    contactType: 'Customer Service',
    areaServed: 'Worldwide',
  },
}: OrganizationJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
    logo,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: contactPoint.telephone,
      contactType: contactPoint.contactType,
      areaServed: contactPoint.areaServed,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

interface BlogPostingJsonLdProps {
  headline: string;
  image: string;
  datePublished: string;
  authorName: string;
  description: string;
  url: string;
}

export function BlogPostingJsonLd({
  headline,
  image,
  datePublished,
  authorName,
  description,
  url,
}: BlogPostingJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline,
    image: [image],
    datePublished,
    author: {
      '@type': 'Person',
      name: authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Z-SHOP',
      logo: {
        '@type': 'ImageObject',
        url: 'https://z-shop.example.com/images/logo/logo.svg',
      },
    },
    description,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

interface ProductJsonLdProps {
  name: string;
  image: string[];
  description: string;
  sku: string;
  price: number;
  priceCurrency?: string;
  availability: 'https://schema.org/InStock' | 'https://schema.org/OutOfStock';
  sellerName: string;
  ratingValue?: number;
  reviewCount?: number;
}

export function ProductJsonLd({
  name,
  image,
  description,
  sku,
  price,
  priceCurrency = 'USD',
  availability,
  sellerName,
  ratingValue = 5,
  reviewCount = 1,
}: ProductJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name,
    image,
    description,
    sku,
    offers: {
      '@type': 'Offer',
      priceCurrency,
      price: price.toFixed(2),
      availability,
      seller: {
        '@type': 'Organization',
        name: sellerName,
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: ratingValue.toString(),
      reviewCount: reviewCount.toString(),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

