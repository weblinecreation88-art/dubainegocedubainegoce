'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export type PromoSlide = {
  image: string;
  name: string;
  brand: string;
  price: number;
  href: string;
};

/** Bannière défilante « Nos coups de cœur » : un visuel 16:9 par parfum, lié à sa fiche. */
export function PromoCarousel({ slides }: { slides: PromoSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // L'index pilote directement la position (translateX) : pas d'animation
  // de défilement native dont on devrait attendre la fin.
  const indexRef = useRef(0);
  const goTo = useCallback((i: number) => {
    const next = (i + slides.length) % slides.length;
    indexRef.current = next;
    setIndex(next);
  }, [slides.length]);

  // Balayage au doigt : au-delà de 40 px horizontaux, on change de visuel.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    swiped.current = false;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      goTo(indexRef.current + (dx < 0 ? 1 : -1));
    }
  };

  // Défilement automatique, relancé à chaque changement de visuel,
  // suspendu au survol, au focus et si les animations sont réduites.
  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => goTo(indexRef.current + 1), 6000);
    return () => clearTimeout(timer);
  }, [goTo, index, paused, slides.length]);

  if (slides.length === 0) return null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carrousel"
    >
      <div className="overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div
        className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide, i) => (
          <Link
            key={slide.href}
            href={slide.href}
            onClick={(e) => {
              // Un balayage ne doit pas ouvrir la fiche du visuel touché.
              if (swiped.current) e.preventDefault();
            }}
            tabIndex={i === index ? 0 : -1}
            aria-hidden={i !== index}
            className="group relative shrink-0 w-full"
            aria-roledescription="diapositive"
            aria-label={`${i + 1} sur ${slides.length} : ${slide.name}`}
          >
            <div className="relative aspect-[4/3] sm:aspect-[16/9] bg-black overflow-hidden">
              <Image
                src={slide.image}
                alt={`${slide.name} entouré de ses notes olfactives`}
                fill
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e5e5e5] py-4">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#666666]">{slide.brand}</p>
                <p className="font-headline uppercase tracking-[0.04em] text-[22px] sm:text-[26px] leading-tight truncate">
                  {slide.name}
                </p>
              </div>
              <div className="flex items-center gap-5 shrink-0">
                <span className="text-sm tabular-nums">{slide.price.toFixed(2).replace('.', ',')} €</span>
                <span className="text-[11px] uppercase tracking-[0.2em] border-b border-black pb-1 group-hover:text-[#666666] group-hover:border-[#666666] transition-colors">
                  Voir le parfum
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(indexRef.current - 1)}
            aria-label="Visuel précédent"
            className="absolute left-3 top-[calc(50%-2.5rem)] -translate-y-1/2 h-11 w-11 flex items-center justify-center bg-white/90 text-black hover:bg-white transition-colors"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => goTo(indexRef.current + 1)}
            aria-label="Visuel suivant"
            className="absolute right-3 top-[calc(50%-2.5rem)] -translate-y-1/2 h-11 w-11 flex items-center justify-center bg-white/90 text-black hover:bg-white transition-colors"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <div className="mt-5 flex justify-center gap-2">
            {slides.map((slide, i) => (
              <button
                key={slide.href}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Afficher ${slide.name}`}
                aria-current={i === index}
                className={`h-[3px] transition-all ${i === index ? 'w-8 bg-black' : 'w-4 bg-[#cccccc] hover:bg-[#999999]'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
