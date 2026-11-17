'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCompareStore } from '@/store/compare-store';
import { useCartStore } from '@/store/cart-store';
import { formatPrice } from '@/lib/utils';
import { RatingStars, Badge } from '@/components/ui';
import {
  Home,
  ChevronRight,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Scale,
} from 'lucide-react';

export default function ComparePage() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const { items, removeItem, clearCompare } = useCompareStore();
  const addItem = useCartStore((state) => state.addItem);

  if (!mounted) {
    return (
      <div className="bg-surface-gray min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-surface-gray pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface-gray border-b border-surface-border py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-dark-light">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={12} />
            <span className="text-dark font-semibold">Compare Products</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm">
          <div className="flex items-center justify-between border-b border-surface-border pb-4 mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-dark">
                Product Comparison Matrix ({items.length}/4)
              </h1>
              <p className="text-xs text-dark-light mt-1">
                Side-by-side feature, price, and specification comparison.
              </p>
            </div>
            {items.length > 0 && (
              <button
                onClick={clearCompare}
                className="text-xs font-semibold text-dark-light hover:text-primary uppercase transition-colors"
              >
                Clear Matrix
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-surface-gray text-dark-light flex items-center justify-center rounded-full">
                <Scale size={32} />
              </div>
              <h3 className="text-lg font-bold text-dark">No Products In Comparison</h3>
              <p className="text-xs text-dark-light max-w-sm mx-auto">
                Select &ldquo;Compare&rdquo; on any product card in the catalog to add items side-by-side.
              </p>
              <Link href="/shop" className="sqr-btn inline-flex items-center gap-2">
                <span>Browse Products</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-surface-border divide-y divide-surface-border">
                <tbody>
                  {/* Row 1: Product Thumbnail & Title */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray w-36 shrink-0">
                      Product
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4 min-w-[220px] max-w-[280px] align-top">
                        <div className="relative aspect-square w-32 bg-surface-gray border border-surface-border mx-auto mb-3 overflow-hidden">
                          <Image
                            src={product.images[0]}
                            alt={product.title}
                            fill
                            sizes="128px"
                            className="object-cover"
                          />
                        </div>
                        <span className="text-[10px] text-dark-light uppercase font-semibold block text-center">
                          {product.category}
                        </span>
                        <Link
                          href={`/products/${product.slug}`}
                          className="font-bold text-sm text-dark hover:text-primary transition-colors text-center block mt-1 line-clamp-2"
                        >
                          {product.title}
                        </Link>
                      </td>
                    ))}
                  </tr>

                  {/* Row 2: Sold By */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray">
                      Sold By
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <Link
                          href={`/vendors/${product.vendor.slug}`}
                          className="font-semibold text-dark hover:text-primary transition-colors inline-flex items-center gap-1"
                        >
                          <span>{product.vendor.name}</span>
                          {product.vendor.verified && (
                            <ShieldCheck size={13} className="text-emerald-600" />
                          )}
                        </Link>
                      </td>
                    ))}
                  </tr>

                  {/* Row 3: Price */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray">
                      Price
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4 text-center font-bold text-base text-primary">
                        {formatPrice(product.price)}
                      </td>
                    ))}
                  </tr>

                  {/* Row 4: Rating */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray">
                      Customer Rating
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4">
                        <div className="flex justify-center">
                          <RatingStars rating={product.rating} showNumber size={13} />
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Row 5: Stock Status */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray">
                      Availability
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <Badge variant={product.inStock ? 'success' : 'dark'}>
                          {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </Badge>
                      </td>
                    ))}
                  </tr>

                  {/* Row 6: Description */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray">
                      Description
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4 text-dark-muted line-clamp-3 leading-relaxed">
                        {product.shortDescription || product.description}
                      </td>
                    ))}
                  </tr>

                  {/* Row 7: Action */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray">
                      Add to Cart
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <button
                          onClick={() => addItem(product, 1)}
                          disabled={!product.inStock}
                          className="sqr-btn text-[11px] py-2 px-4 flex items-center justify-center gap-1.5 mx-auto disabled:opacity-40"
                        >
                          <ShoppingBag size={14} />
                          <span>Add to Cart</span>
                        </button>
                      </td>
                    ))}
                  </tr>

                  {/* Row 8: Remove */}
                  <tr>
                    <td className="p-4 font-bold uppercase text-dark bg-surface-gray">
                      Remove
                    </td>
                    {items.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <button
                          onClick={() => removeItem(product.id)}
                          className="text-dark-light hover:text-primary p-2 transition-colors focus:outline-none"
                          title="Remove from comparison"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
