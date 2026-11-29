'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { subscribeToNewsletter } from '@/app/actions';
import { ProductCard } from '@/components/product/product-card';
import type { Product } from '@/lib/types';

/** Onglets « Les plus portés / Nouveautés » de l'accueil. */
export function ProductTabs({ popular, latest }: { popular: Product[]; latest: Product[] }) {
  const tabs = [
    { id: 'popular', label: 'Les plus portés', products: popular },
    { id: 'latest', label: 'Nouveautés', products: latest },
  ];
  const [active, setActive] = useState(tabs[0].id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  return (
    <div>
      <div role="tablist" aria-label="Sélection de parfums" className="flex justify-center gap-8 mb-10 sm:mb-12">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === active}
            onClick={() => setActive(tab.id)}
            className={`pb-2 text-xs sm:text-[13px] uppercase tracking-[0.2em] border-b transition-colors ${
              tab.id === active ? 'border-black text-black' : 'border-transparent text-[#666666] hover:text-black'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-14">
        {current.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

/** Boutons qui ouvrent le conseiller (faq-chatbot) déjà présent sur le site. */
export function AdvisorPrompts() {
  const open = (advisor: boolean) => window.dispatchEvent(new CustomEvent('dn:open-advisor', { detail: { advisor } }));
  const prompts = [
    { label: 'Je cherche un parfum pour moi', advisor: true },
    { label: 'Je cherche un cadeau', advisor: true },
    { label: 'J’ai une question sur ma commande', advisor: false },
  ];
  return (
    <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3">
      {prompts.map((p) => (
        <button
          key={p.label}
          type="button"
          onClick={() => open(p.advisor)}
          className="h-12 px-6 border border-white/60 text-white text-xs uppercase tracking-[0.16em] hover:bg-white hover:text-black transition-colors"
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-12 px-6 bg-white text-black text-xs uppercase tracking-[0.2em] hover:bg-white/85 disabled:opacity-60 transition-colors"
    >
      {pending ? '…' : 'S’inscrire'}
    </button>
  );
}

export function NewsletterForm() {
  const [state, formAction] = useFormState(subscribeToNewsletter, { message: '' });
  return (
    <form action={formAction} className="w-full max-w-md mx-auto">
      <div className="flex border-b border-white/60 focus-within:border-white">
        <label htmlFor="home-newsletter" className="sr-only">Adresse e-mail</label>
        <input
          id="home-newsletter"
          type="email"
          name="email"
          required
          placeholder="Votre adresse e-mail"
          className="flex-1 min-w-0 h-12 bg-transparent text-white placeholder:text-white/50 focus:outline-none"
        />
        <SubmitButton />
      </div>
      {state.message && (
        <p role="status" className={`mt-3 text-xs ${state.error ? 'text-red-300' : 'text-white/80'}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
