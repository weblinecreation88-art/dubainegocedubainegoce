'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  TRUSTPILOT_REVIEWS,
  TRUSTPILOT_SUMMARY,
  TRUSTPILOT_URL,
  type TrustpilotReviewItem,
} from '@/data/trustpilot-reviews';

const TP_GREEN = '#00b67a';

function Stars({ rating, size = 22 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex gap-[2px]" aria-label={`${rating} étoiles sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="inline-flex items-center justify-center"
          style={{ width: size, height: size, background: i <= rating ? TP_GREEN : '#dcdce6' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" width={size * 0.72} height={size * 0.72} fill="#fff">
            <path d="M12 2.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.7l7.1-.6z" />
          </svg>
        </span>
      ))}
    </span>
  );
}

function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days < 1) return "aujourd'hui";
  if (days < 30) return `il y a ${days} jour${days > 1 ? 's' : ''}`;
  if (days < 365) return `il y a ${Math.floor(days / 30)} mois`;
  const y = Math.floor(days / 365);
  return `il y a ${y} an${y > 1 ? 's' : ''}`;
}

function ReviewCard({ review }: { review: TrustpilotReviewItem }) {
  return (
    <a
      href={review.url ?? TRUSTPILOT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="snap-start shrink-0 w-[82%] sm:w-[46%] lg:w-[calc((100%-3*1.5rem)/4)] min-w-[240px] bg-[#f5f5f7] p-5 flex flex-col text-left hover:bg-[#eeeef1] transition-colors"
    >
      <div className="flex items-center gap-2 mb-3">
        <Stars rating={review.rating} />
        {review.verified && (
          <span className="inline-flex items-center gap-1 text-[13px] text-[#555] underline underline-offset-2">
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="#555" />
              <path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" strokeWidth="2.2" fill="none" />
            </svg>
            Vérifié
          </span>
        )}
      </div>
      <p className="font-semibold text-[15px] text-[#191919] line-clamp-1 mb-1">{review.title}</p>
      <p className="text-[14px] text-[#333] leading-snug line-clamp-2 mb-5">{review.text}</p>
      <p className="mt-auto text-[13px] text-[#6b6b6b]">
        <span className="font-semibold text-[#444]">{review.author}</span>, {timeAgo(review.date)}
      </p>
    </a>
  );
}

export function TrustpilotCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  const { score, count } = TRUSTPILOT_SUMMARY;
  const reviews = TRUSTPILOT_REVIEWS;

  return (
    <div>
      {reviews.length > 0 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Avis précédents"
            className="hidden sm:flex absolute -left-3 lg:-left-10 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full border border-[#cfcfcf] bg-white text-[#333] hover:border-black"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div
            ref={track}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {reviews.map((r, i) => (
              <ReviewCard key={`${r.author}-${i}`} review={r} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Avis suivants"
            className="hidden sm:flex absolute -right-3 lg:-right-10 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full border border-[#333] bg-white text-[#333] hover:bg-black hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 text-center text-[15px] text-[#191919]">
        Une note de <strong>{score.toLocaleString('fr-FR', { minimumFractionDigits: 1 })}</strong> sur 5 sur la base de{' '}
        <a href={TRUSTPILOT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {count} avis
        </a>
        .
        <a
          href={TRUSTPILOT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 flex items-center justify-center gap-1 font-semibold text-[17px] text-[#191919]"
          aria-label="Voir nos avis sur Trustpilot"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill={TP_GREEN} aria-hidden="true">
            <path d="M12 2.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.7l7.1-.6z" />
          </svg>
          Trustpilot
        </a>
      </div>
    </div>
  );
}
