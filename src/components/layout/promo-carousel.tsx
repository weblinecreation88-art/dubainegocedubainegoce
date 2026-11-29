import Image from 'next/image';
import Link from 'next/link';

export type PromoSlide = {
  image: string;
  name: string;
  brand: string;
  price: number;
  href: string;
};

/** Secondes d'affichage par visuel : fixe la vitesse quel que soit leur nombre. */
const SECONDS_PER_SLIDE = 7;

/**
 * Slider « Nos coups de cœur » : une bande de visuels qui défile en continu
 * (deux copies, décalées de moitié pour boucler sans saut), en pause au survol.
 */
export function PromoCarousel({ slides }: { slides: PromoSlide[] }) {
  if (slides.length === 0) return null;

  const renderSlides = (copy: number) =>
    slides.map((slide) => (
      <Link
        key={`${copy}-${slide.href}`}
        href={slide.href}
        tabIndex={copy === 0 ? 0 : -1}
        className="group relative shrink-0 w-[82vw] sm:w-[46vw] lg:w-[38vw] xl:w-[520px] pr-4 sm:pr-6"
      >
        <div className="relative aspect-[4/3] bg-black overflow-hidden">
          <Image
            src={slide.image}
            alt={copy === 0 ? `${slide.name} entouré de ses notes olfactives` : ''}
            fill
            sizes="(min-width: 1280px) 520px, (min-width: 1024px) 38vw, (min-width: 640px) 46vw, 82vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </div>
        <div className="border-b border-[#e5e5e5] py-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#666666]">{slide.brand}</p>
          <p className="font-headline uppercase tracking-[0.04em] text-[19px] sm:text-[22px] leading-tight line-clamp-2 min-h-[2.5em] mt-1">
            {slide.name}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-sm tabular-nums">{slide.price.toFixed(2).replace('.', ',')} €</span>
            <span className="text-[10px] uppercase tracking-[0.2em] border-b border-black pb-0.5 group-hover:text-[#666666] group-hover:border-[#666666] transition-colors">
              Voir le parfum
            </span>
          </div>
        </div>
      </Link>
    ));

  return (
    <div className="dn-slider overflow-hidden" aria-label="Nos coups de cœur">
      <div
        className="dn-marquee flex w-max"
        style={{ animationDuration: `${slides.length * SECONDS_PER_SLIDE}s` }}
      >
        <div className="flex">{renderSlides(0)}</div>
        <div className="dn-slider-dup flex" aria-hidden="true">
          {renderSlides(1)}
        </div>
      </div>
    </div>
  );
}
