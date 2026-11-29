'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

type HeroVideoProps = {
  poster: string;
  videoDesktop?: string;
  videoMobile?: string;
};

/**
 * Hero plein écran noir & blanc. Le poster (image) est l'élément LCP ;
 * la vidéo n'est chargée qu'après le chargement complet de la page,
 * et jamais si l'utilisateur a demandé à réduire les animations.
 */
export function HeroVideo({ poster, videoDesktop, videoMobile }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!videoDesktop && !videoMobile) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pick = () => {
      const mobile = window.matchMedia('(max-width: 480px)').matches;
      setSrc((mobile && videoMobile) || videoDesktop || videoMobile || null);
    };
    if (document.readyState === 'complete') pick();
    else window.addEventListener('load', pick, { once: true });
    return () => window.removeEventListener('load', pick);
  }, [videoDesktop, videoMobile]);

  useEffect(() => {
    if (src && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [src]);

  return (
    <section className="storefront-hero relative w-full h-[calc(100svh-97px)] lg:h-[calc(100svh-110px)] min-h-[520px] bg-black text-white overflow-hidden">
      <Image
        src={poster}
        alt="Flacon de parfum ambré tournant sur un socle noir"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      {src && (
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20" aria-hidden="true" />

      <div className="relative z-10 h-full container mx-auto px-5 sm:px-8 flex flex-col items-center justify-end text-center pb-14 sm:pb-20">
        <p className="text-[11px] uppercase tracking-[0.3em] text-white/75 mb-4">Parfums de Dubaï authentiques</p>
        <h1 className="font-headline font-normal text-[44px] sm:text-7xl lg:text-[88px] leading-[0.98] mb-5">
          Le luxe
          <br className="sm:hidden" /> à petit prix
        </h1>
        <p className="text-sm sm:text-base text-white/80 max-w-md mb-8">
          Les grandes maisons de Dubaï en flacons neufs scellés, à <strong className="font-medium text-white">35&nbsp;€</strong>.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm sm:max-w-none sm:w-auto">
          <Link
            href="/shop/all?genders=femme"
            className="inline-flex items-center justify-center h-12 px-10 bg-white text-black text-xs uppercase tracking-[0.2em] hover:bg-white/85 transition-colors"
          >
            Pour elle
          </Link>
          <Link
            href="/shop/all?genders=homme"
            className="inline-flex items-center justify-center h-12 px-10 border border-white text-white text-xs uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-colors"
          >
            Pour lui
          </Link>
        </div>
      </div>
    </section>
  );
}
