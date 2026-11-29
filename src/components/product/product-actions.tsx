'use client';

import { useEffect, useState } from 'react';
import { AddToCartButton } from './add-to-cart-button';
import type { Product } from '@/lib/types';
import { Minus, Plus, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWishlist } from '@/context/wishlist-context';
import { cn } from '@/lib/utils';
import { trackEcommerce } from '@/lib/analytics';

export function ProductActions({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isFavorite = isInWishlist(product.id);

  useEffect(() => {
    trackEcommerce('view_item', {
      value: product.price,
      items: [{
        item_id: product.id,
        item_name: product.name,
        price: product.price,
        item_brand: product.brand?.name,
        item_category: product.family || 'Parfum',
      }],
    });
  }, [product.id, product.name, product.price, product.brand?.name, product.family]);

  return (
    <div className="space-y-3">
      <div className="flex items-stretch h-14 bg-[#0a0a0a] text-white">
        <div className="flex items-center border-r border-white/20">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-14 w-10 sm:w-11 rounded-none text-white hover:bg-white/10 hover:text-white disabled:opacity-40"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Diminuer la quantité"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="w-8 text-center text-base" aria-live="polite">{quantity}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-14 w-10 sm:w-11 rounded-none text-white hover:bg-white/10 hover:text-white disabled:opacity-40"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            disabled={quantity >= product.stock}
            aria-label="Augmenter la quantité"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <AddToCartButton
          product={product}
          quantity={quantity}
          size="lg"
          className="flex-1 min-w-0 h-14 px-2 rounded-none bg-transparent hover:bg-white/10 text-white font-normal uppercase tracking-[0.12em] sm:tracking-[0.25em] text-[11px] sm:text-sm"
        >
          Ajouter au panier
        </AddToCartButton>
      </div>

      <button
        type="button"
        onClick={() => toggleWishlist(product.id)}
        className="inline-flex items-center gap-1.5 text-xs text-gray-600 hover:text-[#0a0a0a] transition-colors"
      >
        <Heart className={cn('h-3.5 w-3.5', isFavorite ? 'fill-red-500 text-red-500' : '')} />
        <span>{isFavorite ? 'Retirer de mes favoris' : 'Ajouter à mes favoris'}</span>
      </button>
    </div>
  );
}
