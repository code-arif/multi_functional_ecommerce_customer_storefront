import * as React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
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
import { MOCK_PRODUCTS } from '@/data/mock-data';
import { Home, ChevronRight } from 'lucide-react';
import { ProductJsonLd, BreadcrumbJsonLd } from '@/components/seo/json-ld';

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  return MOCK_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = MOCK_PRODUCTS.find((p) => p.slug === params.slug);
  if (!product) {
    return { title: 'Product Not Found - Z-SHOP' };
  }
  return {
    title: `${product.title} - Z-SHOP Multi-Vendor Marketplace`,
    description: product.shortDescription || product.description,
    openGraph: {
      title: product.title,
      description: product.shortDescription || product.description,
      images: product.images,
    },
  };
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const product = MOCK_PRODUCTS.find((p) => p.slug === params.slug);

  if (!product) {
    notFound();
  }

  const breadcrumbItems = [
    { name: 'Home', url: 'https://z-shop.example.com' },
    { name: 'Shop', url: 'https://z-shop.example.com/shop' },
    {
      name: product.category,
      url: `https://z-shop.example.com/shop?category=${encodeURIComponent(
        product.category.toLowerCase().replace(/[^a-z0-9]/g, '-')
      )}`,
    },
    { name: product.title, url: `https://z-shop.example.com/products/${product.slug}` },
  ];

  return (
    <div className="bg-surface-gray pb-16">
      <BreadcrumbJsonLd items={breadcrumbItems} />
      <ProductJsonLd
        name={product.title}
        image={product.images.map((img) => `https://z-shop.example.com${img}`)}
        description={product.description}
        sku={product.sku}
        price={product.price}
        availability={product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'}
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
            <Link
              href={`/shop?category=${encodeURIComponent(product.category.toLowerCase().replace(/[^a-z0-9]/g, '-'))}`}
              className="hover:text-primary transition-colors"
            >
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
                title={product.title}
                isHot={product.hotDeal}
                isOnSale={product.onSale}
                isNew={product.isNew}
              />
            </div>

            {/* Info & Purchase Column */}
            <div>
              <ProductInfo product={product} />
            </div>
          </div>
        </div>

        {/* Frequently Bought Together Bundle (Daraz / Amazon Style) */}
        <FrequentlyBoughtTogether currentProduct={product} />

        {/* Product Tabs (Description, Specifications, Customer Reviews) */}
        <ProductTabsSection product={product} />

        {/* Questions & Answers Section (Daraz Style) */}
        <ProductQuestionsSection product={product} />

        {/* Related Products Carousel */}
        <RelatedProducts
          currentProductId={product.id}
          category={product.category}
          products={MOCK_PRODUCTS}
        />
      </div>

      {/* Global Quick View Modal */}
      <QuickViewModal />

      {/* Collapsible Real-time Seller Chat Widget (Product Page Only) */}
      <ProductChatWidget product={product} />
    </div>
  );
}
