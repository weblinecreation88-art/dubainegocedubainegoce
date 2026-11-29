/**
 * Avis Trustpilot affichés sur le site (carrousel de l'accueil).
 *
 * À remplir UNIQUEMENT avec les avis réellement publiés sur
 * https://fr.trustpilot.com/review/dubainegoce.fr, recopiés à l'identique
 * (export Trustpilot Business : Avis → Exporter), jamais inventés ni retouchés.
 * Mettre aussi à jour la note et le nombre d'avis quand ils changent.
 */

export const TRUSTPILOT_URL = 'https://fr.trustpilot.com/review/dubainegoce.fr';

/** Note et volume affichés sur le profil Trustpilot (relevés le 29/11/2026). */
export const TRUSTPILOT_SUMMARY = {
  score: 4.0,
  count: 4,
};

export type TrustpilotReviewItem = {
  /** Nombre d'étoiles (1 à 5), tel qu'affiché sur Trustpilot. */
  rating: number;
  title: string;
  text: string;
  /** Nom affiché par Trustpilot. */
  author: string;
  /** Date de l'expérience / publication, format ISO (AAAA-MM-JJ). */
  date: string;
  /** Badge « Vérifié » présent sur Trustpilot. */
  verified: boolean;
  /** Lien direct vers l'avis sur Trustpilot (optionnel). */
  url?: string;
};

// Relevés sur Trustpilot le 29/11/2026, textes recopiés sans modification.
export const TRUSTPILOT_REVIEWS: TrustpilotReviewItem[] = [
  {
    rating: 5,
    title: 'Très bon produit livraison rapide',
    text: 'Très bon produit livraison rapide',
    author: 'abid Mohammed El amine',
    date: '2024-09-04',
    verified: true,
    url: 'https://fr.trustpilot.com/reviews/66d863989a124c29c090b685',
  },
  {
    rating: 5,
    title: 'Un service de qualité et rapide',
    text: 'Un service de qualité et rapide',
    author: 'Ayoub',
    date: '2024-07-16',
    verified: true,
    url: 'https://fr.trustpilot.com/reviews/6695f07a4ace7357722c6785',
  },
  {
    rating: 5,
    title: 'Envoi rapide et soigné',
    text: 'Envoi rapide et soigné. Produit conforme. Je suis ravi, merci.',
    author: 'Tristan T.',
    date: '2024-06-15',
    verified: true,
    url: 'https://fr.trustpilot.com/reviews/666da13552da75c2d73c5bc5',
  },
  {
    rating: 5,
    title: 'Je recommande',
    text: 'Communication parfaite, produit très bien emballé et conforme, prix imbattable.',
    author: 'Romain',
    date: '2024-05-23',
    verified: true,
    url: 'https://fr.trustpilot.com/reviews/664ee0a2577ef75f8c6d2966',
  },
];
