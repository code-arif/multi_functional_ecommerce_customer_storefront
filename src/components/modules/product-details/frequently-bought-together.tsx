'use client';

import * as React from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { MOCK_PRODUCTS } from '@/data/mock-data';
import { useCartStore } from '@/store/cart-store';
import { useUIStore } from '@/store/ui-store';
import { formatPrice, cn } from '@/lib/utils';
import { Plus, ShoppingBag, Sparkles, Tag } from 'lucide-react';
import { notifyAlert } from '@/lib/sweetalert';

interface FrequentlyBoughtTogetherProps {
  currentProduct: Product;
  bundleCandidates?: Product[];
}

export const FrequentlyBoughtTogether: React.FC<FrequentlyBoughtTogetherProps> = ({
  currentProduct,
  bundleCandidates,
}) => {
  const addItem = useCartStore((state) => state.addItem);
  const openMiniCart = useUIStore((state) => state.setMiniCartOpen);

  // Pick 2 complementary products from API related products (or fallback catalog)
  const bundleAccessories = React.useMemo(() => {
    const sourcePool =
      bundleCandidates && bundleCandidates.length > 0
        ? bundleCandidates
        : MOCK_PRODUCTS;
    const others = sourcePool.filter((p) => p.id !== currentProduct.id);
    const matched = others.filter(
      (p) =>
        p.category === currentProduct.category ||
        p.category.includes('Gadgets') ||
        p.category.includes('Audio') ||
        p.category.includes('Accessories')
    );
    return matched.length >= 2 ? matched.slice(0, 2) : others.slice(0, 2);
  }, [currentProduct, bundleCandidates]);

  const allBundleProducts = React.useMemo(() => {
    return [currentProduct, ...bundleAccessories];
  }, [currentProduct, bundleAccessories]);

  const [selectedIds, setSelectedIds] = React.useState<string[]>(() => [
    currentProduct.id,
    ...bundleAccessories.map((p) => p.id),
  ]);

  React.useEffect(() => {
    setSelectedIds([
      currentProduct.id,
      ...bundleAccessories.map((p) => p.id),
    ]);
  }, [currentProduct.id, bundleAccessories]);

  const toggleItem = (productId: string) => {
    if (productId === currentProduct.id) return; // Keep main item selected
    setSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  if (bundleAccessories.length === 0) return null;

  const selectedProducts = allBundleProducts.filter((p) =>
    selectedIds.includes(p.id)
  );

  const subtotalPrice = selectedProducts.reduce((sum, p) => sum + p.price, 0);

  // Apply 12% bundle discount when 2+ items are selected
  const hasBundleDiscount = selectedProducts.length >= 2;
  const bundleSavings = hasBundleDiscount
    ? Math.round(subtotalPrice * 0.12 * 100) / 100
    : 0;
  const finalBundlePrice = Math.max(0, subtotalPrice - bundleSavings);

  const handleAddBundleToCart = () => {
    selectedProducts.forEach((p) => {
      addItem(p, 1);
    });

    notifyAlert({
      title: 'Bundle Added to Cart!',
      text: `Added ${selectedProducts.length} items to your shopping cart with instant bundle savings of ${formatPrice(bundleSavings)}!`,
      icon: 'success',
      timer: 3000,
    });

    openMiniCart(true);
  };

  return (
    <div className="bg-surface p-6 sm:p-8 border border-surface-border shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-surface-border gap-2">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-dark flex items-center gap-2">
            <Sparkles size={16} className="text-primary" />
            <span>Frequently Bought Together</span>
          </h3>
          <p className="text-xs text-dark-light mt-0.5">
            Pair this item with verified complementary gear and save extra 12% on the bundle.
          </p>
        </div>

        {hasBundleDiscount && (
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-2xs flex items-center gap-1 self-start sm:self-auto">
            <Tag size={12} />
            <span>Bundle Discount: Save {formatPrice(bundleSavings)}</span>
          </span>
        )}
      </div>

      {/* Main Container: Products Row + Pricing Summary Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Products Visual Chain */}
        <div className="lg:col-span-8 flex flex-col sm:flex-row items-center gap-3 overflow-x-auto pb-2">
          {allBundleProducts.map((product, index) => {
            const isSelected = selectedIds.includes(product.id);
            const isMain = product.id === currentProduct.id;
            const itemImg = product.images[0] || '/images/product/product-img1.jpg';

            return (
              <React.Fragment key={product.id}>
                {index > 0 && (
                  <div className="w-8 h-8 rounded-full bg-surface-gray border border-surface-border flex items-center justify-center text-dark-light shrink-0">
                    <Plus size={16} />
                  </div>
                )}

                <div
                  onClick={() => toggleItem(product.id)}
                  className={cn(
                    'w-full sm:w-52 p-3 border transition-all rounded-xs cursor-pointer group shrink-0 relative bg-surface',
                    isSelected
                      ? 'border-primary shadow-xs'
                      : 'border-surface-border opacity-60 hover:opacity-100'
                  )}
                >
                  {isMain && (
                    <span className="absolute top-2 left-2 bg-dark text-white text-[9px] font-black uppercase px-1.5 py-0.2 rounded-2xs z-10">
                      This Item
                    </span>
                  )}

                  <div className="relative w-full h-32 bg-surface-gray border border-surface-border mb-2.5 overflow-hidden rounded-2xs">
                    <Image
                      src={itemImg}
                      alt={product.title}
                      fill
                      unoptimized={itemImg.startsWith('http')}
                      sizes="200px"
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isMain}
                        onChange={() => toggleItem(product.id)}
                        className="accent-primary w-3.5 h-3.5 mt-0.5 shrink-0"
                      />
                      <span className="font-bold text-xs text-dark group-hover:text-primary transition-colors line-clamp-2">
                        {product.title}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-extrabold text-primary text-xs">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-[10px] text-dark-light truncate max-w-[90px]">
                        {product.vendor.name}
                      </span>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Pricing Summary Box */}
        <div className="lg:col-span-4 p-5 bg-surface-gray border border-surface-border space-y-3.5 text-xs">
          <span className="text-[10px] uppercase font-bold text-dark-light block tracking-wider">
            Bundle Summary ({selectedProducts.length} Items)
          </span>

          <div className="space-y-1.5">
            <div className="flex justify-between text-dark-muted">
              <span>Items Total:</span>
              <span className={cn(hasBundleDiscount && 'line-through text-dark-light')}>
                {formatPrice(subtotalPrice)}
              </span>
            </div>

            {hasBundleDiscount && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Bundle 12% Savings:</span>
                <span>-{formatPrice(bundleSavings)}</span>
              </div>
            )}

            <div className="flex justify-between items-baseline pt-2 border-t border-surface-border text-sm font-bold text-dark">
              <span>Bundle Price:</span>
              <span className="text-primary text-xl font-black">
                {formatPrice(finalBundlePrice)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddBundleToCart}
            className="sqr-btn w-full !py-2.5 !px-4 text-xs font-bold flex items-center justify-center gap-2 shadow-2xs"
          >
            <ShoppingBag size={15} />
            <span>Add {selectedProducts.length} Items to Cart</span>
          </button>

          <p className="text-[10px] text-dark-light text-center">
            Ships together in multi-vendor authorized courier packages.
          </p>
        </div>
      </div>
    </div>
  );
};
