import type { AtStill } from './at-gallery';
import poster from '@/assets/at/awards/pechu-poster.webp';
import tallPoster from '@/assets/at/awards/pechu-poster-portrait.webp';

export type AwardKind = 'selection' | 'mention' | 'nomination';
// x / y / w / h are percentages of the poster image, so hotspots stay on their laurels at every size.
// `tall` holds the same box measured on the portrait poster that phones show.
export type AwardBox = { x: number; y: number; w: number; h: number };
export type Award = { type: string; festival: string; year?: string; city?: string; kind: AwardKind; x: number; y: number; w: number; h: number; tall: AwardBox };

export const awardsPoster: { image: AtStill; sky: string; tall: AtStill; tallSky: string; film: string; watchUrl: string } = {
  image: { src: poster, srcSet: `${poster} 1280w`, width: 1280, height: 720, alt: 'Pechu — film poster with festival laurels and credits' },
  sky: '#627577',
  tall: { src: tallPoster, srcSet: `${tallPoster} 1080w`, width: 1080, height: 1350, alt: 'Pechu — film poster with festival laurels and credits' },
  tallSky: '#5E7678',
  film: 'Pechu',
  watchUrl: '#',
};

// Measured on the 1280 × 720 poster, and `tall` on the 1080 × 1350 one; re-measure if either file changes.
export const awards: Award[] = [
  { type: 'Official Selection', festival: 'South Asian Short Film Festival', year: '2023', kind: 'selection', x: 4.3, y: 10.8, w: 11.3, h: 13.6, tall: { x: 7.2, y: 31.1, w: 16.8, h: 9 } },
  { type: 'Special Festival Mention', festival: '13th Dada Saheb Phalke Film Festival', year: '2023', city: 'New Delhi NCR', kind: 'mention', x: 19.2, y: 10.6, w: 12.2, h: 14.8, tall: { x: 30.2, y: 31, w: 18.2, h: 9.8 } },
  { type: 'Official Selection', festival: 'Chennai National Short Film Festival', year: '2023', kind: 'selection', x: 11.9, y: 27, w: 11.7, h: 13.8, tall: { x: 6.3, y: 43.8, w: 17.6, h: 9.2 } },
  { type: 'Official Selection', festival: 'Kerala Short Film Festival', kind: 'selection', x: 44.4, y: 38.3, w: 11.2, h: 11.8, tall: { x: 31.1, y: 44.5, w: 16.2, h: 7.8 } },
  { type: 'Official Selection', festival: 'Pune Short Film Festival', kind: 'selection', x: 70.2, y: 11.6, w: 11.2, h: 12, tall: { x: 54.2, y: 31.8, w: 16.2, h: 7.8 } },
  { type: 'Honourable Jury Mention', festival: '12th Bangalore Shorts Film Festival', year: '2023', kind: 'mention', x: 84.7, y: 10.6, w: 11.4, h: 13.6, tall: { x: 76.3, y: 31.1, w: 16.7, h: 9 } },
  { type: 'Short Film Nominee', festival: 'Shorted', kind: 'nomination', x: 78.9, y: 26.6, w: 8.6, h: 12.4, tall: { x: 78.5, y: 44, w: 12.5, h: 7.9 } },
];

export const awardText = (award: Award) => [award.type, [award.festival, award.year].filter(Boolean).join(' '), award.city].filter(Boolean).join(', ');
