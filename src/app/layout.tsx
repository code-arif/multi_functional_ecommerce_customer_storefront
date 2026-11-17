import type { Metadata } from 'next';
import { Open_Sans } from 'next/font/google';
import './globals.css';

const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
  weight: ['300', '400', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://z-shop.example.com'),
  title: {
    default: 'Galio Z-SHOP - Modern Multi-Vendor Mega Shop',
    template: '%s | Galio Z-SHOP',
  },
  description:
    'Galio Z-SHOP is an enterprise-grade multi-vendor marketplace featuring verified tech stores, dynamic variations, secure escrow checkout, and express logistics.',
  keywords: [
    'multi-vendor',
    'ecommerce',
    'electronics',
    'marketplace',
    'gadgets',
    'audio',
    'computers',
    'Next.js',
    'Tailwind CSS',
  ],
  authors: [{ name: 'Galio Mega Shop Team' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://z-shop.example.com',
    siteName: 'Galio Z-SHOP',
    title: 'Galio Z-SHOP - Modern Multi-Vendor Mega Shop',
    description:
      'High-performance Next.js multi-vendor marketplace featuring verified tech stores, grouped cart items, and seamless customer checkout.',
    images: [
      {
        url: '/images/banner/banner_static1.jpg',
        width: 1200,
        height: 630,
        alt: 'Galio Z-SHOP Multi-Vendor Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Galio Z-SHOP - Modern Multi-Vendor Mega Shop',
    description:
      'High-performance Next.js multi-vendor marketplace featuring verified tech stores, grouped cart items, and seamless customer checkout.',
    images: ['/images/banner/banner_static1.jpg'],
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={openSans.variable}>
      <body className="min-h-screen flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
