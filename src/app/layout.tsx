import type { Metadata } from 'next';
import './globals.css';
import './storefront-polish.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { ThemeProvider } from '@/components/theme-provider';
import { CartProvider } from '@/context/cart-context';
import { WishlistProvider } from '@/context/wishlist-context';
import { AnnouncementBar } from '@/components/layout/announcement-bar';
import { FirebaseClientProvider } from '@/firebase';
import dynamic from 'next/dynamic';
import { CartDrawer } from '@/components/cart/cart-drawer';

const CookieConsent = dynamic(() => import('@/components/cookie-consent').then((m) => ({ default: m.CookieConsent })), { ssr: false });
const AuthCartBridge = dynamic(() => import('@/components/auth-cart-bridge').then((m) => ({ default: m.AuthCartBridge })), { ssr: false });

import { DeferredWidgets } from '@/components/deferred-widgets';
import Script from 'next/script';
import { GA4_MEASUREMENT_ID } from '@/lib/analytics';
import Link from 'next/link';
import { LockKeyhole, Truck, ShieldCheck, MessagesSquare } from 'lucide-react';
import { JsonLd } from '@/components/seo/json-ld';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://dubainegoce.fr';
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-TJZMGFQ2';
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || 'AW-875971831';

const reassurances = [
  {
    icon: LockKeyhole,
    title: 'Paiement sécurisé',
    description: 'Carte bancaire, Apple Pay et Google Pay, transactions chiffrées.',
    href: '/livraison-et-paiement',
  },
  {
    icon: Truck,
    title: 'Livraison dès 4,10 €',
    description: 'Mondial Relay suivi, offerte dès 2 parfums.',
    href: '/livraison-et-paiement',
  },
  {
    icon: ShieldCheck,
    title: 'Flacons neufs scellés',
    description: 'Parfums authentiques, retour possible sous 14 jours.',
    href: '/shipping',
  },
  {
    icon: MessagesSquare,
    title: 'Service client',
    description: 'Par téléphone au 07 58 99 97 26 ou par e-mail.',
    href: '/contact',
  },
];

const ReassuranceSection = () => {
  return (
    <section className="storefront-reassurance bg-[#f5f5f5] border-t border-[#e5e5e5]">
      <div className="container mx-auto px-6 py-14 sm:py-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-12">
        {reassurances.map(({ icon: Icon, title, description, href }) => (
          <Link key={title} href={href} className="group block">
            <Icon className="h-12 w-12 sm:h-14 sm:w-14 text-[#0a0a0a] mb-5" strokeWidth={1} aria-hidden="true" />
            <h3 className="text-[15px] sm:text-base uppercase tracking-[0.12em] text-[#0a0a0a] group-hover:text-[#666666] transition-colors">
              {title}
            </h3>
            <p className="text-[15px] sm:text-base text-[#666666] leading-relaxed mt-2">{description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Dubainegoce – Parfums orientaux et parfums de Dubaï',
    template: '%s | Dubainegoce',
  },
  description:
    'Découvrez les parfums de Dubaï authentiques : Lattafa, Maison Alhambra, French Avenue, Fragrance World. Découvrez les prix et disponibilités de chaque référence.',
  keywords: [
    'parfums de Dubaï',
    'parfums orientaux',
    'parfum arabe',
    'eaux de parfum',
    'Lattafa',
    'Maison Alhambra',
    'Fragrance World',
    'Khamrah',
    'Yara',
  ],
  openGraph: {
    title: "Dubainegoce - Parfums de Dubaï Authentiques",
    description:
      'Explorez notre sélection de parfums authentiques de Dubaï. Lattafa, Maison Alhambra, French Avenue : explorez la sélection.',
    url: siteUrl,
    siteName: 'Dubainegoce',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Sélection de parfums de Dubaï sur Dubainegoce',
      },
    ],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dubainegoce - Parfums de Dubaï Authentiques',
    description: 'Les grandes maisons de parfums de Dubaï (Lattafa, Maison Alhambra) : découvrez la sélection.',
    images: [`${siteUrl}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
    'max-snippet': -1,
    'max-image-preview': 'large',
    'max-video-preview': -1,
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <meta name="tiktok-domain-verification" content="FRFRLCPCQWAL" />
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://dubainegoce-227c3.firebaseapp.com" />
        <link rel="dns-prefetch" href="https://apis.google.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <Script id="google-tag-init" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GOOGLE_ADS_ID}');
            // GA4 désactivé en local et pour les robots (navigateurs automatisés,
            // fermes de serveurs à Singapour / en Chine qui gonflent les visiteurs à ~0 s d'engagement).
            var h = window.location.hostname, tz = '';
            try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
            var internal = h === 'localhost' || h === '127.0.0.1' || /^192\\.168\\./.test(h);
            var bot = navigator.webdriver === true
              || /HeadlessChrome|PhantomJS|Lighthouse/i.test(navigator.userAgent)
              || /^Asia\\/(Singapore|Shanghai|Chongqing|Chungking|Harbin|Urumqi)$/.test(tz);
            window.__ga4Off = internal || bot;
            if (!window.__ga4Off) {
              gtag('config', '${GA4_MEASUREMENT_ID}');
            }
            // Événements émis avant ce script (voir sendToGa4 dans lib/analytics.ts).
            var q = window.__ga4Queue || [];
            window.__ga4Queue = null;
            q.forEach(function (send) { send(); });
          `}
        </Script>
        <Script
          id="google-ads-tag"
          strategy="lazyOnload"
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
        />
        <Script id="google-tag-manager" strategy="lazyOnload">
          {`
            (function() {
              var h = window.location.hostname;
              var ref = document.referrer || '';
              if (h === 'localhost' || h === '127.0.0.1' || h.match(/^192\\.168\\./) || ref.indexOf('console.firebase.google.com') !== -1) return;
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${GTM_ID}');
            })();
          `}
        </Script>
              <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          ></iframe>
        </noscript>
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" disableTransitionOnChange>
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Dubainegoce',
              url: siteUrl,
              logo: `${siteUrl}/logo.png`,
              contactPoint: {
                '@type': 'ContactPoint',
                telephone: '+33 7 58 99 97 26',
                email: 'contact@dubainegoce.fr',
                contactType: 'customer service',
                availableLanguage: ['French'],
              },
              sameAs: [
                'https://www.instagram.com/dubai_negoce/',
                'https://www.tiktok.com/@dubai_negoce',
              ],
            }}
          />
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'Dubainegoce',
              url: siteUrl,
              potentialAction: {
                '@type': 'SearchAction',
                target: {
                  '@type': 'EntryPoint',
                  urlTemplate: `${siteUrl}/shop/all?q={search_term_string}`,
                },
                'query-input': 'required name=search_term_string',
              },
            }}
          />
          <FirebaseClientProvider>
            <CartProvider>
              <WishlistProvider>
                {/* Le bandeau défile avec la page ; seul l'en-tête reste fixé en haut. */}
                <AnnouncementBar />
                <div className="relative lg:sticky top-0 z-40 w-full">
                  <Header />
                </div>
                <main className="flex-1">{children}</main>
                <ReassuranceSection />
                <Footer />
                <CartDrawer />
                <Toaster />
                <CookieConsent />
                <AuthCartBridge />
                <DeferredWidgets />
              </WishlistProvider>
            </CartProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
