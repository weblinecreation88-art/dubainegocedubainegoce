import { getBrandPath } from '@/lib/catalog-urls';
import { getProductBySlug, getProducts, computeShippingCost } from '@/lib/data';
import { getSmartRelatedProducts } from '@/lib/product-recommendations';
import { permanentRedirect } from 'next/navigation';
import { Metadata, ResolvingMetadata } from 'next';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Truck, ShieldCheck, RotateCcw, Lock } from 'lucide-react';
import { ProductCard } from '@/components/product/product-card';
import { ProductActions } from '@/components/product/product-actions';
import Link from 'next/link';
import { ProductGallery } from '@/components/product/product-gallery';
import { getKeyVisual } from '@/data/key-visuals';
import Image from 'next/image';
import { JsonLd } from '@/components/seo/json-ld';
import { StickyMobileAddToCart } from '@/components/product/sticky-mobile-add-to-cart';

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://dubainegoce.fr';

type Props = {
  params: { slug: string };
};

export async function generateStaticParams() {
  const products = getProducts();
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: Props, _parent: ResolvingMetadata): Promise<Metadata> {
  const product = getProductBySlug(params.slug);
  if (!product) {
    return {
      title: 'Parfums de Dubaï | Dubaï Négoce',
      robots: { index: false, follow: true },
    };
  }

  const imageUrl = product.images.length > 0 ? product.images[0] : `${SITE_URL}/og-image.png`;
  const fullUrl = `${SITE_URL}/parfum/${product.slug}`;
  const enrichedDescription = `${product.metaDescription} | Eau de Parfum ${product.volumeMl}ml | ${product.price.toFixed(2)} € TTC | Livraison Mondial Relay dès 4,10 € (offerte dès 2 parfums).`;

  const keywords = [
    product.name,
    product.brand.name,
    product.family,
    product.gender,
    ...product.tags.slice(0, 3),
    'parfum dubaï',
    'dubainegoce',
  ]
    .filter(Boolean)
    .join(', ');

  return {
    title: product.metaTitle,
    description: enrichedDescription,
    keywords,
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: product.metaTitle,
      description: enrichedDescription,
      url: fullUrl,
      siteName: 'Dubai Negoce',
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
      locale: 'fr_FR',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.metaTitle,
      description: enrichedDescription,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: 'index, follow, max-image-preview:large',
    },
  };
}

function extractNotesFromHtml(html: string): { top: string[]; heart: string[]; base: string[] } | null {
  const pyramidMatch = html.match(/Pyramide Olfactive[\s\S]*?<p>([\s\S]*?)<\/p>/i);
  if (!pyramidMatch) return null;
  const para = pyramidMatch[1];
  const strongs = [...para.matchAll(/<strong>([^<]+)<\/strong>/g)].map((m) => m[1]);
  const noteStrongs = strongs.slice(1, 4);
  if (noteStrongs.length < 3) return null;
  return {
    top: noteStrongs[0].split(',').map((s) => s.trim()),
    heart: noteStrongs[1].split(',').map((s) => s.trim()),
    base: noteStrongs[2].split(',').map((s) => s.trim()),
  };
}

export default function ProductPage({ params }: Props) {
  const product = getProductBySlug(params.slug);

  if (!product) {
    permanentRedirect('/shop/all');
  }

  if (product.slug !== decodeURIComponent(params.slug)) {
    permanentRedirect(`/parfum/${product.slug}`);
  }

  const relatedProducts = getSmartRelatedProducts(product, 4);
  // Visuel « notes olfactives » (Google Flow) : 2e image de la galerie et section Notes.
  const keyVisual = getKeyVisual(product.slug);
  // Photo du flacon en image principale, visuel « notes olfactives » juste après.
  const galleryImages = keyVisual
    ? [...product.images.slice(0, 1), keyVisual.portrait, ...product.images.slice(1)]
    : product.images;

  const extractedNotes =
    !product.topNotes && !product.heartNotes && !product.baseNotes
      ? extractNotesFromHtml(product.longDescription || '')
      : null;
  const topNotes = product.topNotes?.length ? product.topNotes : extractedNotes?.top ?? [];
  const heartNotes = product.heartNotes?.length ? product.heartNotes : extractedNotes?.heart ?? [];
  const baseNotes = product.baseNotes?.length ? product.baseNotes : extractedNotes?.base ?? [];

  const stockLevel = product.stock > 0 ? 'InStock' : 'OutOfStock';
  const plainDescription = (product.metaDescription || product.shortDescription || product.name)
    .replace(/<[^>]*>?/gm, '')
    .trim();


  // JSON-LD strictement basé sur les données réelles du produit (sans faux avis générés)
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `https://dubainegoce.fr/parfum/${product.slug}`,
    name: product.name,
    image: product.images.map(image => new URL(image, SITE_URL).href),
    description: plainDescription,
    brand: {
      '@type': 'Brand',
      name: product.brand.name,
      url: 'https://dubainegoce.fr',
    },
    sku: product.id,
    productType: 'Fragrance',
    category: product.family,
    offers: {
      '@type': 'Offer',
      '@id': `https://dubainegoce.fr/parfum/${product.slug}#offer`,
      url: `https://dubainegoce.fr/parfum/${product.slug}`,
      priceCurrency: 'EUR',
      price: product.price.toFixed(2),
      availability: `https://schema.org/${stockLevel}`,
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Dubai Negoce',
        url: 'https://dubainegoce.fr',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: computeShippingCost('colissimo', 'FR', 1, product.price).toFixed(2),
          currency: 'EUR',
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'FR',
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'FR',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 14,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/ReturnShippingFees',
      },
    },
    manufacturer: {
      '@type': 'Organization',
      name: product.brand.name,
    },
    dimensions: {
      '@type': 'QuantitativeValue',
      name: 'Volume',
      value: product.volumeMl,
      unitCode: 'MLT',
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Accueil',
        item: 'https://dubainegoce.fr',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Boutique',
        item: 'https://dubainegoce.fr/shop/all',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.brand.name,
        item: `https://dubainegoce.fr${getBrandPath(product.brand.name)}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: product.name,
        item: `https://dubainegoce.fr/parfum/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <div className="container mx-auto max-w-7xl px-4 py-6">
        {/* EN-TÊTE : nom en grandes capitales, fil d'Ariane à droite */}
        <div className="flex flex-col-reverse md:flex-row md:items-end md:justify-between gap-3 border-b border-[#e5e5e5] pb-5 mb-8">
          <div>
            <Link
              href={getBrandPath(product.brand.name)}
              className="text-[11px] uppercase tracking-[0.22em] text-[#666666] hover:text-black"
            >
              {product.brand.name}
            </Link>
            <h1 className="font-headline font-normal uppercase tracking-[0.03em] text-[34px] sm:text-[48px] lg:text-[56px] leading-[1.02] mt-1">
              {product.name}
            </h1>
          </div>
          <nav aria-label="Fil d'Ariane" className="text-[11px] sm:text-xs tracking-[0.08em] text-[#666666] md:pb-2 shrink-0">
            <Link href="/" className="hover:text-black">Accueil</Link>
            <span className="mx-1.5">/</span>
            <Link href={`/shop/all?families=${encodeURIComponent(product.family)}`} className="hover:text-black">
              {product.family}
            </Link>
            <span className="mx-1.5">/</span>
            <span className="uppercase text-black">{product.name}</span>
          </nav>
        </div>

        {/* IMAGE + PANNEAU D'ACHAT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-start">
          <div className="min-w-0">
            <ProductGallery
              alt={`Parfum ${product.brand.name} ${product.name} - ${product.volumeMl} ml`}
              images={galleryImages}
              productName={product.name}
            />
          </div>

          <div className="min-w-0 md:sticky md:top-6">
            <div className="bg-[#f2f2f2] border border-[#e5e5e5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#dcdcdc] pb-5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-headline text-[32px] sm:text-[36px] leading-none">
                    {product.price.toFixed(2).replace('.', ',')} €
                  </span>
                  {product.price === 35 && (
                    <span className="bg-black text-white text-[11px] tracking-[0.12em] px-3 py-1">Prix unique 35 €</span>
                  )}
                </div>
                <p className="mt-2 text-xs tracking-[0.06em] text-[#666666]">Taxes incluses.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center h-10 px-6 bg-black text-white text-sm tracking-[0.06em]">
                  {product.volumeMl || 100} ml
                </span>
                <span className="text-xs text-[#666666]">Eau de parfum · {product.gender}</span>
              </div>

              {product.stock > 0 ? (
                <>
                  {product.stock <= 3 && (
                    <p className="text-xs text-[#8a5a1c]">Plus que {product.stock} en stock</p>
                  )}
                  <ProductActions product={product} />
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-red-700">Rupture de stock</p>
                  <Link
                    href={`/shop/all?families=${encodeURIComponent(product.family)}`}
                    className="flex items-center justify-center h-14 bg-black text-white text-xs uppercase tracking-[0.25em] hover:bg-[#333333] transition-colors"
                  >
                    Voir des alternatives
                  </Link>
                </div>
              )}

              <Accordion type="single" collapsible className="border-t border-[#dcdcdc]">
                {[
                  { id: 'livraison', icon: Truck, title: 'Livraison offerte dès 2 parfums', body: 'Mondial Relay dès 4,10 €, Colissimo à domicile 7,10 €. Livraison offerte dès 2 parfums achetés.' },
                  { id: 'authentique', icon: ShieldCheck, title: 'Parfum authentique, flacon scellé', body: `Flacon neuf sous blister d'origine ${product.brand.name}, expédié depuis la France.` },
                  { id: 'retours', icon: RotateCcw, title: 'Retours sous 14 jours', body: 'Sur produit neuf non ouvert, dans son film plastique d’origine.' },
                  { id: 'paiement', icon: Lock, title: 'Paiement 100 % sécurisé', body: 'Carte bancaire, Apple Pay et Google Pay. Transactions chiffrées.' },
                ].map((item) => (
                  <AccordionItem key={item.id} value={item.id} className="border-[#dcdcdc]">
                    <AccordionTrigger className="py-3 text-sm font-normal hover:no-underline">
                      <span className="flex items-center gap-3">
                        <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.4} />
                        {item.title}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pl-7 text-[13px] text-[#555555]">{item.body}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            {product.shortDescription && (
              <p className="mt-6 text-[15px] text-[#444444] leading-relaxed">{product.shortDescription}</p>
            )}

            {/* Une question ? */}
            <div className="mt-6 border border-[#e5e5e5] p-5 text-center">
              <p className="font-headline text-[22px] leading-tight mb-1">Une question sur ce parfum ?</p>
              <p className="text-xs text-[#666666] mb-4">Notre service client vous répond rapidement.</p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <a href="tel:+33758999726" className="h-11 px-5 inline-flex items-center justify-center border border-black text-[11px] uppercase tracking-[0.16em] hover:bg-black hover:text-white transition-colors">
                  07 58 99 97 26
                </a>
                <Link href="/trouver-mon-parfum" className="h-11 px-5 inline-flex items-center justify-center border border-black text-[11px] uppercase tracking-[0.16em] hover:bg-black hover:text-white transition-colors">
                  Trouver mon parfum
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* SECTIONS REPLIABLES */}
        <div className="mt-14 sm:mt-20 max-w-4xl mx-auto">
          <Accordion type="multiple" defaultValue={keyVisual ? ['description', 'notes'] : ['description']} className="border-t border-[#e5e5e5]">
            <AccordionItem value="description" className="border-[#e5e5e5]">
              <AccordionTrigger className="py-5 font-headline text-[24px] sm:text-[28px] font-normal hover:no-underline">Description</AccordionTrigger>
              <AccordionContent>
                <div
                  className="prose max-w-none product-description text-[#333333]"
                  dangerouslySetInnerHTML={{ __html: product.longDescription }}
                />
              </AccordionContent>
            </AccordionItem>

            {(topNotes.length > 0 || heartNotes.length > 0 || baseNotes.length > 0) && (
              <AccordionItem value="notes" className="border-[#e5e5e5]">
                <AccordionTrigger className="py-5 font-headline text-[24px] sm:text-[28px] font-normal hover:no-underline">Notes olfactives</AccordionTrigger>
                <AccordionContent>
                  {keyVisual && (
                    <div className="relative w-full aspect-[16/9] mb-6 bg-[#efefef] overflow-hidden">
                      <Image
                        src={keyVisual.wide}
                        alt={`${product.name} entouré de ses notes olfactives`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 896px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
                    {[
                      ['Notes de tête', topNotes],
                      ['Notes de cœur', heartNotes],
                      ['Notes de fond', baseNotes],
                    ].filter(([, notes]) => (notes as string[]).length > 0).map(([label, notes]) => (
                      <div key={label as string}>
                        <dt className="text-[11px] uppercase tracking-[0.2em] text-[#666666] mb-2">{label as string}</dt>
                        <dd className="text-[#333333] capitalize">{(notes as string[]).join(', ')}</dd>
                      </div>
                    ))}
                  </dl>
                </AccordionContent>
              </AccordionItem>
            )}

            <AccordionItem value="specs" className="border-[#e5e5e5]">
              <AccordionTrigger className="py-5 font-headline text-[24px] sm:text-[28px] font-normal hover:no-underline">Caractéristiques</AccordionTrigger>
              <AccordionContent>
                <table className="w-full max-w-2xl text-sm border-collapse">
                  <tbody className="[&_tr]:border-b [&_tr]:border-[#e5e5e5] [&_th]:py-3 [&_th]:pr-4 [&_th]:text-left [&_th]:font-normal [&_th]:text-[#666666] [&_th]:w-1/3 [&_td]:py-3">
                    <tr><th>Marque</th><td>{product.brand.name}</td></tr>
                    <tr><th>Contenance</th><td>{product.volumeMl || 100} ml</td></tr>
                    <tr><th>Concentration</th><td>Eau de parfum</td></tr>
                    <tr><th>Genre</th><td className="capitalize">{product.gender}</td></tr>
                    <tr><th>Famille olfactive</th><td>{product.family}</td></tr>
                    <tr><th>Conditionnement</th><td>Flacon vaporisateur neuf sous blister</td></tr>
                  </tbody>
                </table>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="livraison" className="border-[#e5e5e5]">
              <AccordionTrigger className="py-5 font-headline text-[24px] sm:text-[28px] font-normal hover:no-underline">Livraison & retours</AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-2 text-sm text-[#333333] list-disc pl-5">
                  <li>Mondial Relay dès 4,10 € · Colissimo domicile 7,10 € · livraison offerte dès 2 parfums.</li>
                  <li>Expédition depuis la France, colis suivi.</li>
                  <li>Retour sous 14 jours sur produit neuf non ouvert.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="avis" className="border-[#e5e5e5]">
              <AccordionTrigger className="py-5 font-headline text-[24px] sm:text-[28px] font-normal hover:no-underline">Avis clients</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-[#555555] mb-3">
                  Les avis de nos clients sont publiés librement sur Trustpilot. Ils concernent la boutique et ne constituent pas une note de ce parfum.
                </p>
                <a
                  href="https://fr.trustpilot.com/review/dubainegoce.fr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs uppercase tracking-[0.18em] border-b border-black pb-1"
                >
                  Lire les avis Trustpilot
                </a>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* SECTION : VOUS POURRIEZ AUSSI AIMER */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <div className="flex items-end justify-between border-b border-[#e5e5e5] pb-4 mb-8">
              <h2 className="text-[30px] sm:text-[38px] font-headline font-normal leading-none text-[#0a0a0a]">
                Vous pourriez aussi aimer
              </h2>
              <Link href="/shop/all" className="text-xs font-bold uppercase tracking-wider text-[#111111] hover:underline">
                Voir tout le catalogue →
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </section>
        )}
      </div>

      <StickyMobileAddToCart product={product} />
    </>
  );
}
