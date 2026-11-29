'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ProductGallery,
  ProductInfo,
  ProductTabsSection,
  ProductQuestionsSection,
  RelatedProducts,
  FrequentlyBoughtTogether,
} from '@/components/modules/product-details';
import { QuickViewModal } from '@/components/modules/product';
import { ProductChatWidget } from '@/components/modules/chat';
import {
  productApi,
  mapProductDetailToProduct,
  mapCategoryProductToCard,
} from '@/lib/api/modules/product.api';
import { Product } from '@/types';
import { Home, ChevronRight, PackageX } from 'lucide-react';
import { ProductJsonLd, BreadcrumbJsonLd } from '@/components/seo/json-ld';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ? decodeURIComponent(params.slug) : '';

  const [product, setProduct] = React.useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = React.useState<Product[]>([]);
  const [activeVariationImage, setActiveVariationImage] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!slug) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setActiveVariationImage(null);

    Promise.allSettled([
      productApi.getProductBySlug(slug),
      productApi.getRelatedProducts(slug, 8),
    ])
      .then(([detailResult, relatedResult]) => {
        if (cancelled) return;

        if (detailResult.status === 'fulfilled' && detailResult.value?.data) {
          const mapped = mapProductDetailToProduct(detailResult.value.data);
          setProduct(mapped);
          document.title = `${mapped.title} - Z-SHOP Multi-Vendor Marketplace`;
        } else {
          const reason =
            detailResult.status === 'rejected'
              ? detailResult.reason?.message
              : null;
          setError(reason || 'Product not found.');
          setProduct(null);
        }

        if (relatedResult.status === 'fulfilled' && Array.isArray(relatedResult.value?.data)) {
          setRelatedProducts(
            relatedResult.value.data.map((item) => mapCategoryProductToCard(item))
          );
        } else {
          setRelatedProducts([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-surface-gray pb-16">
        <div className="bg-surface-gray border-b border-surface-border py-4">
          <div className="container mx-auto px-4">
            <div className="h-4 w-64 bg-surface-border animate-pulse" />
          </div>
        </div>
        <div className="container mx-auto px-4 pt-8 space-y-8">
          <div className="bg-surface p-6 sm:p-10 border border-surface-border shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              <div className="space-y-4">
                <div className="aspect-square w-full bg-surface-gray animate-pulse" />
                <div className="flex gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="w-20 h-20 bg-surface-gray animate-pulse" />
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-5 w-40 bg-surface-gray animate-pulse" />
                <div className="h-8 w-3/4 bg-surface-gray animate-pulse" />
                <div className="h-4 w-48 bg-surface-gray animate-pulse" />
                <div className="h-10 w-36 bg-surface-gray animate-pulse" />
                <div className="h-24 w-full bg-surface-gray animate-pulse" />
                <div className="h-32 w-full bg-surface-gray animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product || error) {
    return (
      <div className="bg-surface-gray py-16">
        <div className="container mx-auto px-4 max-w-lg text-center">
          <div className="bg-surface border border-surface-border p-10 space-y-4 shadow-sm">
            <PackageX size={44} className="mx-auto text-dark-light" />
            <h1 className="text-xl font-bold text-dark">Product Not Found</h1>
            <p className="text-xs text-dark-light">
              {error || 'The product you are looking for does not exist or is no longer active.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link href="/shop" className="sqr-btn text-xs px-5 py-2.5">
                Browse Shop
              </Link>
              <Link href="/categories" className="sqr-btn-outline text-xs px-5 py-2.5">
                All Categories
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const categoryHref = product.categorySlug
    ? `/categories/${encodeURIComponent(product.categorySlug)}`
    : `/shop?category=${encodeURIComponent(
        product.category.toLowerCase().replace(/[^a-z0-9]/g, '-')
      )}`;

  const siteUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://z-shop.example.com';

  const breadcrumbItems = [
    { name: 'Home', url: siteUrl },
    { name: 'Shop', url: `${siteUrl}/shop` },
    { name: product.category, url: `${siteUrl}${categoryHref}` },
    { name: product.title, url: `${siteUrl}/products/${product.slug}` },
  ];

  return (
    <div className="bg-surface-gray pb-16">
      <BreadcrumbJsonLd items={breadcrumbItems} />
      <ProductJsonLd
        name={product.title}
        image={product.images.map((img) =>
          img.startsWith('http') ? img : `${siteUrl}${img}`
        )}
        description={product.description.replace(/<[^>]+>/g, ' ').trim()}
        sku={product.sku}
        price={product.price}
        availability={
          product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock'
        }
        sellerName={product.vendor.name}
        ratingValue={product.rating}
        reviewCount={product.reviewCount}
      />

      {/* Breadcrumb Bar */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <Link href="/shop" className="hover:text-primary transition-colors">
              Shop
            </Link>
            <ChevronRight size={12} />
            <Link href={categoryHref} className="hover:text-primary transition-colors">
              {product.category}
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold truncate max-w-xs">{product.title}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8 space-y-10">
        {/* Main Product Details Card */}
        <div className="bg-surface p-6 sm:p-10 border border-surface-border shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Gallery Column */}
            <div>
              <ProductGallery
                images={product.images}
                videos={product.videos}
                activeImageOverride={activeVariationImage}
                title={product.title}
                isHot={product.hotDeal}
                isOnSale={product.onSale}
                isNew={product.isNew}
              />
            </div>

            {/* Info & Purchase Column */}
            <div>
              <ProductInfo
                product={product}
                onVariantChange={(variation) =>
                  setActiveVariationImage(variation?.image || null)
                }
              />
            </div>
          </div>
        </div>

        {/* Frequently Bought Together Bundle (Daraz / Amazon Style) */}
        <FrequentlyBoughtTogether
          currentProduct={product}
          bundleCandidates={relatedProducts}
        />

        {/* Product Tabs (Description, Specifications, Customer Reviews) */}
        <ProductTabsSection product={product} />

        {/* Questions & Answers Section (Daraz Style) */}
        <ProductQuestionsSection product={product} />

        {/* Related Products Carousel */}
        <RelatedProducts
          currentProductId={product.id}
          category={product.category}
          products={relatedProducts}
        />
      </div>

      {/* Global Quick View Modal */}
      <QuickViewModal />

      {/* Collapsible Real-time Seller Chat Widget (Product Page Only) */}
      <ProductChatWidget product={product} />
    </div>
  );
}
