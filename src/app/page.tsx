import { existsSync } from 'fs';
import path from 'path';
import { getBrandPath } from '@/lib/catalog-urls';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getFragranceFamilies, getProducts, getBrands } from '@/lib/data';
import { Product } from '@/lib/types';
import { HeroVideo } from '@/components/layout/hero-video';
import { ProductTabs, AdvisorPrompts, NewsletterForm } from '@/components/layout/home-client-blocks';
import { LazyVideo } from '@/components/layout/lazy-video';
import { PromoCarousel, type PromoSlide } from '@/components/layout/promo-carousel';

export const metadata: Metadata = {
  alternates: { canonical: 'https://dubainegoce.fr/' },
};

function SectionHeading({ eyebrow, title, intro }: { eyebrow: string; title: React.ReactNode; intro?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
      <p className="text-[11px] tracking-[0.25em] uppercase text-[#666666] mb-3">{eyebrow}</p>
      <h2 className="font-headline font-normal text-[34px] sm:text-[46px] leading-[1.08]">{title}</h2>
      {intro && <p className="mt-4 text-sm text-[#555555] leading-relaxed">{intro}</p>}
    </div>
  );
}

// La vidéo du hero n'est servie que si le fichier a été déposé dans public/videos/.
const hasVideo = (file: string) => existsSync(path.join(process.cwd(), 'public', 'videos', file));

const ctaOutline =
  'inline-flex items-center justify-center h-12 px-10 border border-black text-xs uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-colors';

export default function Home() {
  const fragranceFamilies = getFragranceFamilies();
  const brands = getBrands().slice(0, 8);
  const allProducts = getProducts();
  const findProduct = (slug: string) => allProducts.find((p) => p.slug === slug);

  // Parfums les plus consultés de la boutique (statistiques réelles), disponibles à l'achat
  const popularSlugs = [
    'asad-lattafa',
    'yara-moi-lattafa',
    'badee-al-oud-oud-for-glory-lattafa',
    'porto-neroli-maison-alhambra',
    'now-rave-lattafa',
    'toscano-leather-maison-alhambra',
    'vanilla-latte-gulf-orchid',
    'dark-as-wood-fragrance-world',
    'good-girl-by-killer-loui-martin',
    'mayar-lattafa',
  ];

  const curatedProducts = popularSlugs
    .map(findProduct)
    .filter((p): p is Product => p !== undefined && p.stock > 0);
  // Complète avec d'autres parfums en stock pour toujours afficher deux rangées pleines.
  const popularProducts = [
    ...curatedProducts,
    ...allProducts.filter((p) => p.stock > 3 && !curatedProducts.includes(p)),
  ].slice(0, 8);

  // Nouveautés : produits marqués isNew en stock, complétés par les derniers ajoutés au catalogue.
  const newProducts = allProducts.filter((p) => p.isNew && p.stock > 0);
  const latestProducts = [
    ...newProducts,
    ...[...allProducts].reverse().filter((p) => p.stock > 0 && !newProducts.includes(p)),
  ].slice(0, 8);

  const universes = [
    {
      eyebrow: 'Pour elle',
      title: 'Parfums Femme',
      href: '/shop/all?genders=femme',
      image: findProduct('yara-lattafa')?.images[0],
    },
    {
      eyebrow: 'Pour lui',
      title: 'Parfums Homme',
      href: '/shop/all?genders=homme',
      image: findProduct('asad-lattafa')?.images[0],
    },
    {
      eyebrow: 'Sans frontières',
      title: 'Parfums Mixtes',
      href: '/shop/all?genders=mixte',
      image: (findProduct('teriaq-lattafa-mixte') ?? findProduct('oud-mood-reminiscence-lattafa'))?.images[0],
    },
  ];

  const journal = [
    {
      title: 'Et si vous osiez ce parfum de Dubaï qui fait se retourner tout le monde ?',
      href: '/blog/parfums-hiver-dubai-couple-seduction',
      image: '/images/hero/hero-khamrah.jpg',
      tag: 'Sélection hiver',
    },
    {
      title: 'Mesdames, et si votre meilleur parfum d’hiver était au rayon Homme ?',
      href: '/blog/pourquoi-femmes-portent-parfums-orientaux-homme-hiver',
      image: '/images/hero/hero-tudor.jpg',
      tag: 'Conseils',
    },
    {
      title: 'Tout savoir sur le parfum oud avant d’acheter',
      href: '/blog/guide-parfum-oud',
      image: '/images/hero/hero-yara.webp',
      tag: 'Guide',
    },
  ];

  // Visuels « notes olfactives » : seuls les parfums en stock sont mis en avant,
  // les autres réapparaissent automatiquement au réassort.
  const promoVisuals = [
    { image: '/promo/jean-lowe-matiere-maison-alhambra.webp', slug: 'jean-lowe-matiere-maison-alhambra' },
    { image: '/promo/kenzie-marshmallow.webp', slug: 'kenzie-marshmallow-french-avenue' },
    { image: '/promo/jean-lowe-immortal-maison-alhambra.webp', slug: 'jean-lowe-immortal-maison-alhambra' },
    { image: '/promo/jorge-di-profumo-maison-alhambra.webp', slug: 'jorge-di-profumo-maison-alhambra' },
    { image: '/promo/jean-lowe-nouveau-maison-alhambra.webp', slug: 'jean-lowe-nouveau-maison-alhambra' },
    { image: '/promo/irida-french-avenue-v2.webp', slug: 'irida-extrait-french-avenue' },
    { image: '/promo/j-french-avenue.webp', slug: 'j-fragrance-world' },
  ];
  const promoSlides: PromoSlide[] = promoVisuals.flatMap(({ image, slug }) => {
    const product = findProduct(slug);
    if (!product || product.stock <= 0) return [];
    return [{ image, name: product.name, brand: product.brand.name, price: product.price, href: `/parfum/${slug}` }];
  });

  const entries = [
    { eyebrow: 'Nouveau ici ?', title: 'Trouvez votre parfum en 4 questions', cta: 'Faire le test', href: '/trouver-mon-parfum' },
    { eyebrow: 'Déjà client ?', title: 'Retrouvez nos parfums les plus vendus', cta: 'Voir les best-sellers', href: '/shop/all' },
  ];

  return (
    <div className="storefront-home flex flex-col bg-white">
      <HeroVideo
        poster="/videos/hero-poster.jpg"
        videoDesktop={hasVideo('hero.mp4') ? '/videos/hero.mp4' : undefined}
        videoMobile={hasVideo('hero-mobile.mp4') ? '/videos/hero-mobile.mp4' : undefined}
      />

      {/* DEUX ENTRÉES */}
      <section className="grid grid-cols-1 md:grid-cols-2 border-b border-[#e5e5e5]">
        {entries.map((card, i) => (
          <Link
            key={card.href}
            href={card.href}
            className={`group px-6 sm:px-12 py-10 sm:py-14 ${i === 0 ? 'border-b md:border-b-0 md:border-r border-[#e5e5e5]' : ''}`}
          >
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#666666] mb-3">{card.eyebrow}</p>
            <h2 className="font-headline text-[28px] sm:text-[34px] leading-[1.1] mb-5">{card.title}</h2>
            <span className="text-xs uppercase tracking-[0.18em] border-b border-black pb-1 group-hover:text-[#666666] group-hover:border-[#666666] transition-colors">
              {card.cta}
            </span>
          </Link>
        ))}
      </section>

      {/* LES PLUS PORTÉS / NOUVEAUTÉS */}
      <section className="container mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <ProductTabs popular={popularProducts} latest={latestProducts} />
        <div className="mt-12 sm:mt-16 text-center">
          <Link href="/shop/all" className={ctaOutline}>
            Voir les {allProducts.length} parfums
          </Link>
        </div>
      </section>

      {/* CONSEIL PERSONNALISÉ */}
      <section className="bg-black text-white py-16 sm:py-24">
        <div className="container mx-auto px-5 sm:px-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-white/60 mb-4">Conseil personnalisé</p>
          <h2 className="font-headline font-normal text-[34px] sm:text-[48px] leading-[1.08] mb-4">Du mal à choisir ?</h2>
          <p className="text-sm text-white/70 max-w-md mx-auto mb-9">
            Notre conseiller vous guide vers le parfum qui vous ressemble, en quelques secondes.
          </p>
          <AdvisorPrompts />
        </div>
      </section>

      {/* EN VIDÉO */}
      <section className="bg-black text-white border-t border-white/10 py-16 sm:py-24">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <p className="text-[11px] uppercase tracking-[0.3em] text-white/60 mb-3">En vidéo</p>
            <h2 className="font-headline font-normal text-[34px] sm:text-[46px] leading-[1.08]">Nos parfums en mouvement</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 md:gap-12 items-center max-w-5xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="w-full max-w-[300px] rounded-[28px] border border-white/20 p-2 bg-[#111111]">
                <LazyVideo
                  src="/videos/tiktok-selection.mp4"
                  poster="/videos/tiktok-selection.jpg"
                  label="Sélection de parfums Dubaï Négoce présentée sur TikTok"
                  className="block w-full aspect-[540/825] object-cover rounded-[22px] bg-black"
                />
              </div>
              <a
                href="https://www.tiktok.com/@dubainegoce"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 text-xs uppercase tracking-[0.2em] border-b border-white/70 pb-1 hover:text-white/70 transition-colors"
              >
                Suivez-nous sur TikTok @dubainegoce
              </a>
            </div>
            <div className="flex flex-col">
              <Link href="/parfum/lovely-cherie-maison-alhambra" className="group block">
                <LazyVideo
                  src="/videos/lovely-cherie.mp4"
                  poster="/videos/lovely-cherie.jpg"
                  label="Flacon Lovely Chérie de Maison Alhambra posé sur des pétales de rose"
                  className="block w-full aspect-[720/600] object-cover bg-black"
                />
                <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-white/60">Maison Alhambra</p>
                    <p className="font-headline uppercase tracking-[0.04em] text-[26px] leading-tight">Lovely Chérie</p>
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.2em] border-b border-white/70 pb-1 group-hover:text-white/70 transition-colors">
                    Découvrir le parfum
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* UNIVERS */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <SectionHeading eyebrow="À chacun son sillage" title="Nos univers" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {universes.map((universe) => (
              <Link
                key={universe.href}
                href={universe.href}
                className="group relative block aspect-[4/5] bg-[#efefef] overflow-hidden"
              >
                {universe.image && (
                  <Image
                    src={universe.image}
                    alt={universe.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                  <p className="text-[10px] tracking-[0.25em] uppercase text-white/75 mb-2">{universe.eyebrow}</p>
                  <h3 className="font-headline font-normal text-[32px] leading-none mb-4">{universe.title}</h3>
                  <span className="text-[11px] uppercase tracking-[0.2em] border-b border-white/70 pb-1">Découvrir</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NOS COUPS DE CŒUR */}
      {promoSlides.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
          <SectionHeading eyebrow="Notes olfactives" title="Nos coups de cœur" />
          <PromoCarousel slides={promoSlides} />
        </section>
      )}

      {/* NOTRE PROMESSE */}
      <section className="bg-[#f5f5f5]">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="relative h-[320px] sm:h-[440px] lg:h-auto lg:min-h-[540px]">
            <Image
              src="/images/hero/hero-tudor.webp"
              alt="Flacon de parfum oriental entouré de bois et de roses"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover grayscale"
            />
          </div>
          <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-14 sm:py-20">
            <p className="text-[11px] tracking-[0.25em] uppercase text-[#666666] mb-4">Notre promesse</p>
            <h2 className="font-headline font-normal text-[38px] sm:text-[52px] leading-[1.05] mb-6">
              Le luxe à petit prix,
              <br />
              <em className="italic">sans compromis.</em>
            </h2>
            <p className="text-sm text-[#444444] leading-relaxed mb-8 max-w-lg">
              Lattafa, Maison Alhambra, French Avenue, Fragrance World : des eaux de parfum authentiques de Dubaï,
              en flacons neufs scellés, la plupart au prix unique de 35&nbsp;€. Livraison offerte dès 2 parfums.
            </p>
            <div>
              <Link
                href="/shop/all"
                className="inline-flex items-center justify-center h-12 px-10 bg-black text-white text-xs uppercase tracking-[0.2em] hover:bg-[#333333] transition-colors"
              >
                Découvrir la collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* LES MAISONS */}
      <section className="container mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <SectionHeading eyebrow="Authenticité garantie" title="Les maisons de Dubaï" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-4 text-center max-w-4xl mx-auto">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={getBrandPath(brand.name)}
              className="font-headline text-2xl sm:text-[28px] leading-tight hover:text-[#666666] transition-colors"
            >
              {brand.name}
            </Link>
          ))}
        </div>
        <div className="mt-14 sm:mt-20 pt-10 border-t border-[#e5e5e5] text-center">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#666666] mb-5">Par famille olfactive</p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {fragranceFamilies.map((family) => (
              <Link
                key={family.id}
                href={`/shop/all?families=${encodeURIComponent(family.name)}`}
                className="px-4 py-2 border border-[#e5e5e5] text-sm hover:border-black transition-colors"
              >
                {family.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AVIS CLIENTS */}
      <section className="border-y border-[#e5e5e5] py-16 sm:py-20 text-center">
        <div className="container mx-auto px-5">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#666666] mb-4">Avis clients</p>
          <h2 className="font-headline font-normal text-[34px] sm:text-[44px] leading-[1.1] mb-4">Votre avis compte</h2>
          <p className="text-sm text-[#555555] max-w-md mx-auto mb-8">
            Découvrez les expériences de nos clients, publiées librement sur Trustpilot.
          </p>
          <a
            href="https://fr.trustpilot.com/review/dubainegoce.fr"
            target="_blank"
            rel="noopener noreferrer"
            className={ctaOutline}
          >
            Lire les avis Trustpilot
          </a>
        </div>
      </section>

      {/* JOURNAL */}
      <section className="container mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <SectionHeading eyebrow="Le journal" title="Conseils & inspirations" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {journal.map((post) => (
            <Link key={post.href} href={post.href} className="group block">
              <div className="relative aspect-[4/3] bg-[#efefef] overflow-hidden mb-4">
                <Image
                  src={post.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#666666] mb-2">{post.tag}</p>
              <h3 className="font-headline text-[24px] leading-[1.15] group-hover:text-[#666666] transition-colors">{post.title}</h3>
            </Link>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/blog" className="text-xs uppercase tracking-[0.2em] border-b border-black pb-1 hover:text-[#666666] transition-colors">
            Tous les articles
          </Link>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-black text-white py-16 sm:py-20 text-center">
        <div className="container mx-auto px-5">
          <p className="text-[11px] uppercase tracking-[0.3em] text-white/60 mb-4">Newsletter</p>
          <h2 className="font-headline font-normal text-[32px] sm:text-[44px] leading-[1.1] mb-4">Les nouveautés en avant-première</h2>
          <p className="text-sm text-white/70 max-w-md mx-auto mb-8">
            Arrivages, réassorts et offres réservées aux abonnés. Désinscription en un clic.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
