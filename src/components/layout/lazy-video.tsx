'use client';

import { useEffect, useRef, useState } from 'react';

type LazyVideoProps = {
  src: string;
  poster: string;
  className?: string;
  /** Texte alternatif lu par les lecteurs d'écran (la vidéo est muette). */
  label: string;
};

/**
 * Vidéo muette en boucle chargée seulement à l'approche de l'écran,
 * mise en pause hors écran, et figée sur son poster si l'utilisateur
 * a demandé à réduire les animations.
 */
export function LazyVideo({ src, poster, className, label }: LazyVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Au premier passage la source n'est pas encore branchée : la lecture
          // est lancée par l'effet ci-dessous une fois `src` rendu.
          setActive(true);
          if (video.currentSrc) video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: '200px 0px', threshold: 0.15 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (active) ref.current?.play().catch(() => {});
  }, [active]);

  return (
    <video
      ref={ref}
      src={active ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      className={className}
    />
  );
}
