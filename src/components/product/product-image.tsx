
'use client';

import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface ProductImageProps {
    images: string | string[];
    alt: string;
    className?: string;
    sizes: string;
    priority?: boolean;
}

const placeholderImage = 'https://picsum.photos/seed/placeholder/800/800';

export function ProductImage({ images, alt, className, sizes, priority = false }: ProductImageProps) {
    const imageList = Array.isArray(images) ? images : [images];
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    const currentImage = imageList[currentImageIndex] || placeholderImage;

    useEffect(() => {
        // Reset when images array changes
        setCurrentImageIndex(0);
    }, [images]);

    // Une image déjà en cache peut finir de charger avant l'hydratation : l'événement onLoad
    // est alors manqué et l'image resterait invisible (opacité 0). On vérifie au montage.
    useEffect(() => {
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) setIsLoaded(true);
    }, [currentImage]);

    const handleError = () => {
        if (currentImageIndex < imageList.length - 1) {
            setCurrentImageIndex(prevIndex => prevIndex + 1);
        } else if (currentImage !== placeholderImage) {
            // This ensures we only try the placeholder once all others have failed
            setCurrentImageIndex(imageList.length); // An index that will result in placeholder
        }
    };

    return (
        <div className={cn("relative w-full h-full", !isLoaded && "animate-pulse bg-gray-200 dark:bg-gray-800")}>
            <Image
                ref={imgRef}
                src={currentImage}
                alt={alt}
                fill
                sizes={sizes}
                className={cn(
                    className,
                    "transition-opacity duration-300",
                    isLoaded ? "opacity-100" : "opacity-0"
                )}
                priority={priority}
                decoding={priority ? "auto" : "async"}
                onLoad={() => setIsLoaded(true)}
                onError={handleError}
            />
        </div>
    );
}
