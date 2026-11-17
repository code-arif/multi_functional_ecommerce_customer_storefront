'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface BannerItem {
  id: string;
  image: string;
  title: string;
  tagline: string;
  link: string;
}

const BANNERS: BannerItem[] = [
  {
    id: 'b1',
    image: '/images/banner/banner_static1.jpg',
    title: 'Smart Audio Gear',
    tagline: 'Up to 30% Off',
    link: '/shop?category=headphones-audio',
  },
  {
    id: 'b2',
    image: '/images/banner/banner_static2.jpg',
    title: 'Digital Cameras',
    tagline: 'Professional Optics',
    link: '/shop?category=cameras-photography',
  },
  {
    id: 'b3',
    image: '/images/banner/banner_static3.jpg',
    title: 'Gaming Laptops',
    tagline: 'Supercharged Performance',
    link: '/shop?category=computer-laptops',
  },
];

export const BannerGrid: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {BANNERS.map((banner) => (
        <Link
          key={banner.id}
          href={banner.link}
          className="group relative block overflow-hidden bg-surface-gray border border-surface-border"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <Image
              src={banner.image}
              alt={banner.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Hover overlay shine */}
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
          </div>

          <div className="p-4 bg-surface flex items-center justify-between border-t border-surface-border">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                {banner.tagline}
              </span>
              <h4 className="text-sm font-bold text-dark group-hover:text-primary transition-colors">
                {banner.title}
              </h4>
            </div>
            <span className="text-xs font-bold uppercase text-dark group-hover:text-primary transition-colors">
              Shop →
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
};
