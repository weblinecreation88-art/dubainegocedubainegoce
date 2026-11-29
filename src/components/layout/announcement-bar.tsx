import Link from 'next/link';

const MESSAGES = [
  { text: 'Le luxe à petit prix · Parfums de Dubaï à 35 €', href: '/shop/all' },
  { text: 'Livraison Mondial Relay dès 4,10 € · Offerte dès 2 parfums', href: '/livraison-et-paiement' },
  { text: 'Parfums authentiques, flacons scellés', href: '/about' },
  { text: 'Retours sous 14 jours', href: '/livraison-et-paiement' },
  { text: 'Paiement 100 % sécurisé', href: '/livraison-et-paiement' },
];

export function AnnouncementBar() {
  // Deux copies identiques pour que le défilement boucle sans saut.
  const loop = [...MESSAGES, ...MESSAGES];
  return (
    <div id="ndkcp-15" className="bg-black text-white overflow-hidden">
      <div className="flex w-max dn-marquee hover:[animation-play-state:paused] py-2">
        {loop.map((m, i) => (
          <Link
            key={i}
            href={m.href}
            aria-hidden={i >= MESSAGES.length ? true : undefined}
            tabIndex={i >= MESSAGES.length ? -1 : undefined}
            className="shrink-0 px-8 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] whitespace-nowrap hover:text-white/70 transition-colors"
          >
            {m.text}
            <span className="ml-16 text-white/40" aria-hidden="true">·</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
