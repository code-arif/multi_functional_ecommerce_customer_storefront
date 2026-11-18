'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LayoutGrid, ArrowRight } from 'lucide-react';
import { SectionTitle } from './section-title';

export interface DarazCategoryItem {
  id: string;
  name: string;
  slug: string;
  image: string;
}

export const DARAZ_CATEGORIES: DarazCategoryItem[] = [
  {
    id: 'cat-1',
    name: 'Computer & Laptops',
    slug: 'computer-laptops',
    image: '/images/product/product-img9.jpg',
  },
  {
    id: 'cat-2',
    name: 'Smartphones & Tablets',
    slug: 'smartphones-tablets',
    image: '/images/product/product-img7.jpg',
  },
  {
    id: 'cat-3',
    name: 'DSLR & Cameras',
    slug: 'cameras-photography',
    image: '/images/product/product-img5.jpg',
  },
  {
    id: 'cat-4',
    name: 'Wireless Headphones',
    slug: 'headphones-audio',
    image: '/images/product/product-img3.jpg',
  },
  {
    id: 'cat-5',
    name: 'Smart Watches',
    slug: 'smartwatches',
    image: '/images/product/product-img8.jpg',
  },
  {
    id: 'cat-6',
    name: '4K Aerial Drones',
    slug: 'cameras-photography',
    image: '/images/product/product-img1.jpg',
  },
  {
    id: 'cat-7',
    name: 'Curved Monitors',
    slug: 'computer-laptops',
    image: '/images/product/product-img15.jpg',
  },
  {
    id: 'cat-8',
    name: 'Fast GaN Chargers',
    slug: 'accessories',
    image: '/images/product/product-img11.jpg',
  },
  {
    id: 'cat-9',
    name: 'Wireless Earbuds',
    slug: 'headphones-audio',
    image: '/images/product/product-img4.jpg',
  },
  {
    id: 'cat-10',
    name: 'Gaming Keyboards',
    slug: 'computer-laptops',
    image: '/images/product/product-s-4.jpg',
  },
  {
    id: 'cat-11',
    name: 'Bluetooth Speakers',
    slug: 'headphones-audio',
    image: '/images/product/product-img12.jpg',
  },
  {
    id: 'cat-12',
    name: 'Action Cameras',
    slug: 'cameras-photography',
    image: '/images/product/product-img6.jpg',
  },
  {
    id: 'cat-13',
    name: 'Power Banks',
    slug: 'accessories',
    image: '/images/product/product-img14.jpg',
  },
  {
    id: 'cat-14',
    name: 'Ultrabooks & Slim PCs',
    slug: 'computer-laptops',
    image: '/images/product/product-img10.jpg',
  },
  {
    id: 'cat-15',
    name: 'Webcams & Streaming',
    slug: 'computer-laptops',
    image: '/images/product/product-img13.jpg',
  },
  {
    id: 'cat-16',
    name: 'Hi-Fi Audio Speakers',
    slug: 'headphones-audio',
    image: '/images/product/product-img16.jpg',
  },
];

export const DarazCategorySection: React.FC = () => {
  return (
    <div id="hp-categories" className="bg-surface p-4 sm:p-6 border border-surface-border shadow-sm space-y-5">
      {/* Section Header */}
      <SectionTitle
        icon={<LayoutGrid size={18} />}
        title="Categories"
      >
        <Link
          href="/shop"
          className="text-xs font-bold uppercase text-primary hover:underline flex items-center gap-1 -mb-[1px]"
        >
          <span>All Categories</span>
          <ArrowRight size={12} />
        </Link>
      </SectionTitle>

      {/* Daraz-Style 16-Category Grid (8 columns x 2 rows on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-3">
        {DARAZ_CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="bg-surface p-3 border border-surface-border hover:border-primary hover:shadow-card transition-all duration-300 flex flex-col items-center justify-between text-center group rounded-none h-[135px] sm:h-[145px]"
          >
            {/* Category Image */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 relative mb-1.5 flex items-center justify-center overflow-hidden">
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12.5vw"
                className="object-contain p-1 group-hover:scale-108 transition-transform duration-300"
              />
            </div>

            {/* Category Name */}
            <div className="w-full">
              <h4 className="text-xs sm:text-[13px] font-medium text-dark group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                {cat.name}
              </h4>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
