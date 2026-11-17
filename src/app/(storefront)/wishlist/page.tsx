'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { formatPrice } from '@/lib/utils';
import { Home, ChevronRight, Trash2, ShoppingBag, HeartCrack, ShieldCheck, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui';

export default function WishlistPage() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const { items, removeItem, clearWishlist } = useWishlistStore();
  const addItem = useCartStore((state) => state.addItem);

  const handleMoveToCart = (product: (typeof items)[0]) => {
    addItem(product, 1);
    removeItem(product.id);
  };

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
            <span className="text-dark font-semibold">Wishlist</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8">
        <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm">
          <div className="flex items-center justify-between border-b border-surface-border pb-4 mb-6">
            <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-dark">
              My Wishlist ({items.length})
            </h1>
            {items.length > 0 && (
              <button
                onClick={clearWishlist}
                className="text-xs font-semibold text-dark-light hover:text-primary uppercase transition-colors"
              >
                Clear Wishlist
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-surface-gray text-dark-light flex items-center justify-center rounded-full">
                <HeartCrack size={32} />
              </div>
              <h3 className="text-lg font-bold text-dark">Your Wishlist is Empty</h3>
              <p className="text-xs text-dark-light max-w-sm mx-auto">
                Explore our marketplace catalog and click the heart icon to save products for later.
              </p>
              <Link href="/shop" className="sqr-btn inline-flex items-center gap-2">
                <span>Start Shopping</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-surface-border">
                <thead className="bg-surface-gray uppercase font-bold text-[11px] text-dark border-b border-surface-border">
                  <tr>
                    <th className="p-3.5 text-center w-24">Thumbnail</th>
                    <th className="p-3.5">Product</th>
                    <th className="p-3.5">Sold By</th>
                    <th className="p-3.5 text-center">Price</th>
                    <th className="p-3.5 text-center">Stock Status</th>
                    <th className="p-3.5 text-center">Action</th>
                    <th className="p-3.5 text-center w-16">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {items.map((product) => (
                    <tr key={product.id} className="hover:bg-surface-gray/40 transition-colors">
                      {/* Image */}
                      <td className="p-3.5 text-center">
                        <Link
                          href={`/products/${product.slug}`}
                          className="relative w-16 h-16 block mx-auto bg-surface-gray border border-surface-border overflow-hidden"
                        >
                          <Image
                            src={product.images[0]}
                            alt={product.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </Link>
                      </td>

                      {/* Title */}
                      <td className="p-3.5 font-semibold text-dark">
                        <Link
                          href={`/products/${product.slug}`}
                          className="hover:text-primary transition-colors block text-sm line-clamp-1"
                        >
                          {product.title}
                        </Link>
                        <span className="text-[11px] text-dark-light uppercase font-normal block mt-0.5">
                          SKU: {product.sku}
                        </span>
                      </td>

                      {/* Sold By */}
                      <td className="p-3.5">
                        <Link
                          href={`/vendors/${product.vendor.slug}`}
                          className="font-medium text-dark hover:text-primary transition-colors inline-flex items-center gap-1"
                        >
                          <span>{product.vendor.name}</span>
                          {product.vendor.verified && (
                            <ShieldCheck size={12} className="text-emerald-600" />
                          )}
                        </Link>
                      </td>

                      {/* Price */}
                      <td className="p-3.5 text-center font-bold text-primary text-sm">
                        {formatPrice(product.price)}
                      </td>

                      {/* Stock Status */}
                      <td className="p-3.5 text-center">
                        <Badge variant={product.inStock ? 'success' : 'dark'}>
                          {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </Badge>
                      </td>

                      {/* Action */}
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => handleMoveToCart(product)}
                          disabled={!product.inStock}
                          className="sqr-btn py-1.5 px-4 text-[11px] flex items-center justify-center gap-1.5 mx-auto disabled:opacity-40"
                        >
                          <ShoppingBag size={13} />
                          <span>Add to Cart</span>
                        </button>
                      </td>

                      {/* Remove */}
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => removeItem(product.id)}
                          className="text-dark-light hover:text-primary p-2 transition-colors focus:outline-none"
                          title="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
