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

export const TRUSTPILOT_REVIEWS: TrustpilotReviewItem[] = [];
