'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Modal, Badge, RatingStars, QuantityInput, Button } from '@/components/ui';
import { useQuickViewStore } from '@/store/quickview-store';
import { useCartStore } from '@/store/cart-store';
import { formatPrice } from '@/lib/utils';
import { ShieldCheck, Check } from 'lucide-react';

export const QuickViewModal: React.FC = () => {
  const { isOpen, selectedProduct, closeQuickView } = useQuickViewStore();
  const addItem = useCartStore((state) => state.addItem);

  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [selectedColor, setSelectedColor] = React.useState('Black');
  const [addedNotice, setAddedNotice] = React.useState(false);

  // Reset state when a new product is opened
  React.useEffect(() => {
    setActiveImageIndex(0);
    setQuantity(1);
    setAddedNotice(false);
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const handleAddToCart = () => {
    addItem(selectedProduct, quantity);
    setAddedNotice(true);
    setTimeout(() => {
      setAddedNotice(false);
      closeQuickView();
    }, 1200);
  };

  const images = selectedProduct.images.length > 0 ? selectedProduct.images : ['/images/product/product-img1.jpg'];

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => !open && closeQuickView()}
      title="Quick Product Overview"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
        {/* Gallery column */}
        <div className="space-y-3">
          <div className="relative aspect-square bg-surface-gray border border-surface-border overflow-hidden">
            <Image
              src={images[activeImageIndex] || images[0]}
              alt={selectedProduct.title}
              fill
              unoptimized={(images[activeImageIndex] || images[0]).startsWith('http')}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-all duration-300"
            />
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-16 h-16 shrink-0 border-2 overflow-hidden transition-all ${
                    activeImageIndex === idx ? 'border-primary' : 'border-surface-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt="Thumbnail"
                    fill
                    unoptimized={img.startsWith('http')}
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Column */}
        <div className="space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant={selectedProduct.inStock ? 'success' : 'dark'}>
                {selectedProduct.inStock ? 'In Stock' : 'Out of Stock'}
              </Badge>
              <span className="text-xs text-dark-light">SKU: {selectedProduct.sku}</span>
            </div>

            <h3 className="text-xl font-bold text-dark leading-snug">
              {selectedProduct.title}
            </h3>

            <div className="flex items-center gap-2">
              <RatingStars rating={selectedProduct.rating} showNumber />
              <span className="text-xs text-dark-light">
                ({selectedProduct.reviewCount} customer reviews)
              </span>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 text-2xl font-bold text-primary">
              <span>{formatPrice(selectedProduct.price)}</span>
              {selectedProduct.oldPrice && (
                <span className="text-sm font-normal text-dark-light line-through">
                  {formatPrice(selectedProduct.oldPrice)}
                </span>
              )}
            </div>

            {/* Vendor Card */}
            <div className="p-3 bg-surface-gray border border-surface-border text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-dark-light">Sold by: </span>
                  <Link
                    href={`/vendors/${selectedProduct.vendor.slug}`}
                    onClick={closeQuickView}
                    className="font-bold text-dark hover:text-primary transition-colors inline-flex items-center gap-1"
                  >
                    <span>{selectedProduct.vendor.name}</span>
                    {selectedProduct.vendor.verified && (
                      <ShieldCheck size={13} className="text-emerald-600" />
                    )}
                  </Link>
                </div>
                <span className="text-[11px] font-semibold text-dark">
                  {selectedProduct.vendor.rating} ★ Rating
                </span>
              </div>
            </div>

            <p className="text-xs text-dark-light leading-relaxed line-clamp-3">
              {selectedProduct.description}
            </p>

            {/* Color Swatch Selector */}
            <div className="pt-2">
              <label className="text-xs font-bold uppercase text-dark block mb-2">
                Color: <span className="text-dark-light font-normal">{selectedColor}</span>
              </label>
              <div className="flex gap-2">
                {['Black', 'Silver', 'Navy Blue'].map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 py-1 text-xs border font-medium transition-all ${
                      selectedColor === color
                        ? 'border-primary text-primary bg-primary-light font-bold'
                        : 'border-surface-border text-dark hover:border-dark'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-surface-border space-y-3">
            <div className="flex items-center gap-3">
              <QuantityInput value={quantity} onChange={setQuantity} />
              <Button
                variant="primary"
                onClick={handleAddToCart}
                className="flex-1"
                disabled={!selectedProduct.inStock}
              >
                {addedNotice ? (
                  <span className="flex items-center gap-1.5">
                    <Check size={16} />
                    Added to Cart!
                  </span>
                ) : (
                  'Add to Cart'
                )}
              </Button>
            </div>

            <Link
              href={`/products/${selectedProduct.slug}`}
              onClick={closeQuickView}
              className="text-center block text-xs font-bold uppercase text-dark-light hover:text-primary transition-colors underline"
            >
              View Full Product Specifications →
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
};
