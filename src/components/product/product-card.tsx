'use client';

import Link from 'next/link';
import type { Product } from '@/lib/types';
import { ProductImage } from './product-image';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/context/wishlist-context';
import { cn } from '@/lib/utils';
import { AddToCartButton } from './add-to-cart-button';
import Image from 'next/image';
import { getKeyVisual } from '@/data/key-visuals';

interface ProductCardProps {
    product: Product;
    priority?: boolean;
}

// Seules les informations utiles à la décision restent visibles : le stock n'apparaît
// que lorsqu'il devient limité.
function getStockNote(stock: number): { label: string; className: string } | null {
    if (stock <= 0) return { label: 'Rupture de stock', className: 'text-[#a33333]' };
    if (stock <= 3) return { label: `Plus que ${stock} en stock`, className: 'text-[#8a5a1c]' };
    return null;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
    const stockNote = getStockNote(product.stock);
    const { isInWishlist, toggleWishlist } = useWishlist();
    const isFavorite = isInWishlist(product.id);
    // Visuel « notes olfactives » en image principale ; la photo du flacon apparaît au survol.
    const keyVisual = getKeyVisual(product.slug);

    const handleWishlistClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product.id);
    };

    return (
        <div className="storefront-product product-container group flex flex-col h-full min-w-0">
            <Link href={`/parfum/${product.slug}`} className="flex flex-col flex-grow">
                <div className="storefront-product-photo relative aspect-[4/5] w-full overflow-hidden bg-[#efefef]">
                    {keyVisual ? (
                        <>
                            <Image
                                src={keyVisual.portrait}
                                alt={`Parfum ${product.brand.name} ${product.name} entouré de ses notes olfactives`}
                                fill
                                sizes="(max-width: 1024px) 48vw, 24vw"
                                priority={priority}
                                className="object-cover transition-opacity duration-500 group-hover:opacity-0"
                            />
                            <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true">
                                <ProductImage
                                    alt=""
                                    images={product.images}
                                    sizes="(max-width: 1024px) 48vw, 24vw"
                                    className="object-contain p-6 sm:p-8 mix-blend-multiply"
                                />
                            </div>
                        </>
                    ) : (
                        <ProductImage
                            alt={`Parfum ${product.brand.name} ${product.name} - ${product.volumeMl}ml`}
                            images={product.images}
                            sizes="(max-width: 1024px) 48vw, 24vw"
                            className="object-contain p-6 sm:p-8 mix-blend-multiply transition-transform duration-700 group-hover:scale-[1.04]"
                            priority={priority}
                        />
                    )}

                    {product.isNew && (
                        <span className="absolute top-3 left-3 z-10 text-[9px] uppercase tracking-[0.18em] text-[#0a0a0a] bg-white/85 px-2 py-1">
                            Nouveau
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={handleWishlistClick}
                        className="absolute top-2.5 right-2.5 z-20 p-2 text-[#0a0a0a]/60 hover:text-[#0a0a0a] transition-colors"
                        aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    >
                        <Heart className={cn('h-4 w-4', isFavorite && 'fill-[#111111] text-[#111111]')} />
                    </button>
                </div>

                <div className="storefront-product-info flex flex-col flex-grow pt-4">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#666666] mb-1.5 truncate">
                        {product.brand.name} · {product.volumeMl || 100} ml
                    </p>
                    <h3 className="font-headline font-normal uppercase tracking-[0.04em] text-[17px] sm:text-[20px] leading-[1.15] text-[#0a0a0a] line-clamp-2">
                        {product.name}
                    </h3>
                    <p className="mt-2.5 text-sm font-medium text-[#0a0a0a] tabular-nums">
                        {product.price.toFixed(2).replace('.', ',')} €
                    </p>
                    {stockNote && <p className={cn('mt-1 text-[11px]', stockNote.className)}>{stockNote.label}</p>}
                </div>
            </Link>

            <div className="storefront-product-buy mt-3">
                {product.stock > 0 ? (
                    <AddToCartButton
                        product={product}
                        variant="ghost"
                        className="h-10 w-full rounded-none border border-[#0a0a0a] bg-white px-2 text-[10px] sm:text-[11px] font-normal uppercase tracking-[0.18em] text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white"
                    >
                        Ajouter au panier
                    </AddToCartButton>
                ) : (
                    <p className="h-10 flex items-center justify-center border border-[#e5e5e5] text-[10px] uppercase tracking-[0.18em] text-[#666666]">Indisponible</p>
                )}
            </div>
        </div>
    );
}
