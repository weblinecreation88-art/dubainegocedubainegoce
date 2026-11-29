'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

type HeroClip = {
  src: string;
  poster: string;
  alt: string;
};

type HeroVideoProps = {
  clips: HeroClip[];
};

type Mode = 'desktop' | 'mobile' | null;

/**
 * Hero plein écran : les clips (verticaux) sont côte à côte sur desktop
 * et s'enchaînent l'un après l'autre sur mobile. Les posters (images)
 * sont l'élément LCP ; les vidéos ne sont chargées qu'après le chargement
 * complet de la page, et jamais si l'utilisateur a demandé à réduire les animations.
 */
export function HeroVideo({ clips }: HeroVideoProps) {
  const [mode, setMode] = useState<Mode>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!clips.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const pick = () => setMode(mq.matches ? 'desktop' : 'mobile');
    const start = () => {
      pick();
      mq.addEventListener('change', pick);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      mq.removeEventListener('change', pick);
    };
  }, [clips.length]);

  const markPlaying = (i: number) => setPlaying((p) => (p[i] ? p : { ...p, [i]: true }));

  return (
    <section className="storefront-hero relative w-full h-[calc(100svh-97px)] lg:h-[calc(100svh-110px)] min-h-[520px] bg-black text-white overflow-hidden">
      <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-2">
        {clips.map((clip, i) => {
          // Mobile : un seul panneau, dont la vidéo enchaîne les clips.
          const showVideo = mode === 'desktop' || (mode === 'mobile' && i === 0);
          const videoSrc = mode === 'mobile' ? clips[active].src : clip.src;
          return (
            <div key={clip.src} className={`relative overflow-hidden ${i === 0 ? '' : 'hidden md:block'}`}>
              <Image
                src={clip.poster}
                alt={clip.alt}
                fill
                priority={i === 0}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
              {showVideo && (
                <video
                  key={videoSrc}
                  src={videoSrc}
                  muted
                  loop={mode === 'desktop' || clips.length === 1}
                  playsInline
                  autoPlay
                  preload="auto"
                  aria-hidden="true"
                  onPlaying={() => markPlaying(i)}
                  onEnded={() => setActive((a) => (a + 1) % clips.length)}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing[i] ? 'opacity-100' : 'opacity-0'}`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="absolute inset-0 bg-black/45" aria-hidden="true" />

      <div className="relative z-10 h-full container mx-auto px-5 sm:px-8 flex flex-col items-center justify-center text-center py-10">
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
