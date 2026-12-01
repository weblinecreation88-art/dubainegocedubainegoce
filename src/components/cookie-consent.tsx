'use client';

import { useState, useEffect } from 'react';
import { Cookie, X } from 'lucide-react';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('cookie_consent');
      if (!consent) setShowBanner(true);
    } catch {}
  }, []);

  // Le choix est mémorisé dans les deux cas : le bandeau ne revient pas.
  const choose = (accepted: boolean) => {
    try { localStorage.setItem('cookie_consent', accepted ? 'true' : 'false'); } catch {}
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="storefront-cookie fixed bottom-0 left-0 right-0 z-50 bg-black text-white border-t border-white/10 shadow-lg">
      <div className="container mx-auto px-4 py-3 flex items-center gap-x-3 gap-y-2 flex-wrap sm:flex-nowrap">
        <Cookie className="hidden sm:block h-4 w-4 text-white shrink-0" />
        <p className="text-xs text-white/80 w-full sm:w-auto sm:flex-1">
          Des cookies gardent votre panier et améliorent la navigation.{' '}
          <a href="/privacy" className="underline text-white hover:text-white/70 transition-colors">En savoir plus</a>
        </p>
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <button
            onClick={() => choose(true)}
            className="text-xs px-4 py-2 bg-white text-black uppercase tracking-[0.12em] hover:bg-white/85 transition-colors font-medium"
          >
            Accepter
          </button>
          <button
            onClick={() => choose(false)}
            className="text-xs px-4 py-2 border border-white/60 text-white uppercase tracking-[0.12em] hover:bg-white hover:text-black transition-colors"
          >
            Refuser
          </button>
          <button
            onClick={() => choose(false)}
            className="text-white/60 hover:text-white transition-colors p-1"
            aria-label="Fermer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
