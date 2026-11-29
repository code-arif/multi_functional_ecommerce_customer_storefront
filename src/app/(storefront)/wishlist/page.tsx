'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore } from '@/store/auth-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import {
  wishlistApi,
  WishlistPagination,
  mapWishlistItemToProduct,
} from '@/lib/api/modules/wishlist.api';
import { getVendorStoreHref } from '@/lib/api/modules/vendor.api';
import { ShopPagination } from '@/components/modules/shop';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { notifyAlert } from '@/lib/sweetalert';
import {
  Home,
  ChevronRight,
  Trash2,
  ShoppingBag,
  HeartCrack,
  ShieldCheck,
  ArrowRight,
  Search,
  LogIn,
} from 'lucide-react';
import { Badge } from '@/components/ui';

export default function WishlistPage() {
  const [mounted, setMounted] = React.useState(false);

  const { isAuthenticated, token } = useAuthStore();
  const {
    items: localItems,
    removeItem: removeLocalOrSync,
    clearWishlist: clearLocalOrSync,
    syncIds,
  } = useWishlistStore();
  const addItem = useCartStore((state) => state.addItem);

  const [apiItems, setApiItems] = React.useState<Product[]>([]);
  const [pagination, setPagination] = React.useState<WishlistPagination | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [submittedSearch, setSubmittedSearch] = React.useState('');
  const [sort, setSort] = React.useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [inStockOnly, setInStockOnly] = React.useState(false);
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const loadAuthenticatedWishlist = React.useCallback(async () => {
    if (!isAuthenticated || !token) return;
    setLoading(true);
    try {
      const res = await wishlistApi.getWishlist(token, {
        search: submittedSearch || undefined,
        in_stock: inStockOnly || undefined,
        sort,
        page,
        per_page: 20,
      });
      const mapped = (res?.data || [])
        .map(mapWishlistItemToProduct)
        .filter((p): p is Product => p !== null);
      setApiItems(mapped);
      setPagination(res?.pagination || null);
    } catch {
      setApiItems([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, submittedSearch, inStockOnly, sort, page]);

  React.useEffect(() => {
    if (mounted && isAuthenticated && token) {
      loadAuthenticatedWishlist();
    }
  }, [mounted, isAuthenticated, token, loadAuthenticatedWishlist]);

  const displayedItems = isAuthenticated ? apiItems : localItems;
  const totalCount = isAuthenticated
    ? pagination?.total ?? apiItems.length
    : localItems.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSubmittedSearch(search.trim());
  };

  const handleMoveToCart = async (product: Product) => {
    if (isAuthenticated && token) {
      if (product.type === 'variable') {
        notifyAlert({
          title: 'Select Options First',
          text: 'Please choose your preferred variation on the product page before adding to cart.',
          icon: 'info',
          timer: 2500,
        });
        return;
      }

      try {
        await wishlistApi.moveToCart(token, {
          product_uuid: product.id,
          quantity: 1,
        });
        addItem(product, 1);
        setApiItems((prev) => prev.filter((p) => p.id !== product.id));
        await syncIds(token, true);
        notifyAlert({
          title: 'Moved to Cart',
          text: `${product.title} has been moved to your cart.`,
          icon: 'success',
          timer: 1800,
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Unable to move item to cart.';
        notifyAlert({
          title: 'Action Failed',
          text: msg,
          icon: 'error',
          timer: 2500,
        });
      }
      return;
    }

    addItem(product, 1);
    removeLocalOrSync(product.id);
  };

  const handleRemove = (productId: string) => {
    if (isAuthenticated) {
      setApiItems((prev) => prev.filter((p) => p.id !== productId));
      setPagination((prev) =>
        prev ? { ...prev, total: Math.max(0, prev.total - 1) } : prev
      );
    }
    removeLocalOrSync(productId);
  };

  const handleClear = () => {
    if (isAuthenticated) {
      setApiItems([]);
      setPagination(null);
    }
    clearLocalOrSync();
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

      <div className="container mx-auto px-4 pt-8 space-y-4">
        {!isAuthenticated && (
          <div className="bg-surface border border-surface-border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-dark-muted">
              Sign in to save your wishlist permanently and sync across all your devices.
            </p>
            <Link
              href="/login?redirect=/wishlist"
              className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline uppercase"
            >
              <LogIn size={13} />
              <span>Sign In to Sync</span>
            </Link>
          </div>
        )}

        <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-surface-border pb-4 mb-6">
            <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-dark">
              My Wishlist ({totalCount})
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              {isAuthenticated && (
                <>
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search wishlist..."
                      className="h-8 pl-8 pr-3 border border-surface-border text-xs bg-surface focus:outline-none focus:border-primary w-44"
                    />
                    <Search
                      size={13}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-dark-light"
                    />
                  </form>

                  <label className="inline-flex items-center gap-1.5 text-dark-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => {
                        setPage(1);
                        setInStockOnly(e.target.checked);
                      }}
                      className="accent-primary"
                    />
                    <span>In Stock</span>
                  </label>

                  <select
                    value={sort}
                    onChange={(e) => {
                      setPage(1);
                      setSort(e.target.value as 'newest' | 'price_asc' | 'price_desc');
                    }}
                    className="h-8 px-2 border border-surface-border text-xs bg-surface focus:outline-none cursor-pointer"
                  >
                    <option value="newest">Newest Saved</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </>
              )}

              {displayedItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-semibold text-dark-light hover:text-primary uppercase transition-colors"
                >
                  Clear Wishlist
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 py-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 bg-surface-gray animate-pulse" />
              ))}
            </div>
          ) : displayedItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-surface-gray text-dark-light flex items-center justify-center rounded-full">
                <HeartCrack size={32} />
              </div>
              <h3 className="text-lg font-bold text-dark">
                {submittedSearch || inStockOnly
                  ? 'No Matching Wishlist Items'
                  : 'Your Wishlist is Empty'}
              </h3>
              <p className="text-xs text-dark-light max-w-sm mx-auto">
                {submittedSearch || inStockOnly
                  ? 'Try clearing your search or stock filter.'
                  : 'Explore our marketplace catalog and click the heart icon to save products for later.'}
              </p>
              {submittedSearch || inStockOnly ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSubmittedSearch('');
                    setInStockOnly(false);
                    setPage(1);
                  }}
                  className="sqr-btn-outline inline-flex items-center gap-2 text-xs px-4 py-2"
                >
                  Reset Filters
                </button>
              ) : (
                <Link href="/shop" className="sqr-btn inline-flex items-center gap-2">
                  <span>Start Shopping</span>
                  <ArrowRight size={14} />
                </Link>
              )}
            </div>
          ) : (
            <>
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
                    {displayedItems.map((product) => {
                      const imgSrc =
                        product.images[0] || '/images/product/product-img1.jpg';
                      return (
                        <tr
                          key={product.id}
                          className="hover:bg-surface-gray/40 transition-colors"
                        >
                          {/* Image */}
                          <td className="p-3.5 text-center">
                            <Link
                              href={`/products/${encodeURIComponent(product.slug)}`}
                              className="relative w-16 h-16 block mx-auto bg-surface-gray border border-surface-border overflow-hidden"
                            >
                              <Image
                                src={imgSrc}
                                alt={product.title}
                                fill
                                unoptimized={imgSrc.startsWith('http')}
                                sizes="64px"
                                className="object-cover"
                              />
                            </Link>
                          </td>

                          {/* Title */}
                          <td className="p-3.5 font-semibold text-dark">
                            <Link
                              href={`/products/${encodeURIComponent(product.slug)}`}
                              className="hover:text-primary transition-colors block text-sm line-clamp-1"
                            >
                              {product.title}
                            </Link>
                            {product.sku && (
                              <span className="text-[11px] text-dark-light uppercase font-normal block mt-0.5">
                                SKU: {product.sku}
                              </span>
                            )}
                          </td>

                          {/* Sold By */}
                          <td className="p-3.5">
                            <Link
                              href={getVendorStoreHref(product.vendor)}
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
                            {product.type === 'variable' ? (
                              <Link
                                href={`/products/${encodeURIComponent(product.slug)}`}
                                className="sqr-btn-outline py-1.5 px-4 text-[11px] inline-flex items-center justify-center gap-1.5"
                              >
                                <span>Select Options</span>
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMoveToCart(product)}
                                disabled={!product.inStock}
                                className="sqr-btn py-1.5 px-4 text-[11px] flex items-center justify-center gap-1.5 mx-auto disabled:opacity-40"
                              >
                                <ShoppingBag size={13} />
                                <span>Move to Cart</span>
                              </button>
                            )}
                          </td>

                          {/* Remove */}
                          <td className="p-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemove(product.id)}
                              className="text-dark-light hover:text-primary p-2 transition-colors focus:outline-none"
                              title="Remove item"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {isAuthenticated && pagination && pagination.last_page > 1 && (
                <ShopPagination
                  currentPage={pagination.current_page}
                  totalPages={pagination.last_page}
                  onPageChange={(nextPage) => setPage(nextPage)}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
