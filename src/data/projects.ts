import { atCovers, atCreatorPortraits, atGalleries, type AtStill } from '@/data/at-gallery';
import dysonCover from '@/assets/at/work/dyson-replacement-cover.png';
import fashionCover from '@/assets/at/work/fashion-week-replacement-cover.png';
import pechuCover from '@/assets/at/work/pechu-replacement-cover.png';
import saanjhCover from '@/assets/at/work/saanjh-replacement-cover.png';
import lorealCover from '@/assets/at/work/loreal-corrected-cover.png';
import offbeatCover from '@/assets/at/work/offbeat-grammangal-cover.png';
import chatgptCover from '@/assets/at/work/chatgpt-replacement-cover.png';

/**
 * OUR WORK — every project shown in the work section lives here.
 * Edit titles, clients, categories, years, credits and video links in this file only.
 * Text in [square brackets] is a placeholder waiting for the real detail.
 * previewVideo / fullVideo: paste a video URL; while empty, the tile plays through the stills
 * and the full view shows the stills with a "film to come" note.
 */
export const workFilters = ['All', 'Films', 'Ads', 'Music Videos', 'Brand Films', 'Creator Collabs'] as const;
export type WorkFilter = (typeof workFilters)[number];

export type WorkCredit = { role: string; name: string };
export type WorkProject = {
  id: string;
  number: string;
  title: string;
  client: string;
  role: string;
  /** Shown under the title. */
  categories: string[];
  /** Which filter buttons show this project (besides All). */
  filters: Exclude<WorkFilter, 'All'>[];
  year: string;
  description: string;
  thumbnail?: AtStill;
  stills: AtStill[];
  previewVideo: string;
  fullVideo: string;
  credits: WorkCredit[];
  /** True while the pictures are stand-ins made for the site, not stills from the real project. */
  standIn?: true;
};

/** Owner-supplied Work covers; the separate Selected Stills gallery stays unchanged. */
const workCovers: Record<string, AtStill> = {
  ChatGPT: { src: chatgptCover, srcSet: `${chatgptCover} 568w`, width: 568, height: 475, alt: 'ChatGPT dressing room audition scene' },
  Dyson: { src: dysonCover, srcSet: `${dysonCover} 804w`, width: 804, height: 475, alt: 'Dyson hair styling collection' },
  'Fashion Week': { src: fashionCover, srcSet: `${fashionCover} 686w`, width: 686, height: 475, alt: 'Pune and Bombay Times Fashion Week' },
  Pechu: { src: pechuCover, srcSet: `${pechuCover} 568w`, width: 568, height: 475, alt: 'Pechu film poster' },
  Saanjh: { src: saanjhCover, srcSet: `${saanjhCover} 1630w`, width: 1630, height: 965, alt: 'Saanjh celebration in traditional attire' },
  "L'Oréal Paris": { src: lorealCover, srcSet: `${lorealCover} 568w`, width: 568, height: 475, alt: 'L’Oréal Paris Casting Crème Gloss candlelit display' },
  'Offbeat Bhatak': { src: offbeatCover, srcSet: `${offbeatCover} 1507w`, width: 1507, height: 1044, alt: 'Offbeat Bhatak episode two at Grammangal' },
};

const stillsOf = (key: string): AtStill[] => {
  const list = [atCovers[key], ...(atGalleries[key] ?? [])].filter((s): s is AtStill => Boolean(s));
  const unique = list.filter((s, i) => list.findIndex(o => o.src === s.src) === i);
  const cover = workCovers[key];
  return cover ? [cover, ...unique.slice(1)] : unique;
};
const withMedia = (key: string, project: Omit<WorkProject, 'thumbnail' | 'stills' | 'number'>, index: number): WorkProject => {
  const stills = stillsOf(key);
  const thumbnail = stills[0];
  return { ...project, number: String(index + 1).padStart(3, '0'), stills, ...(thumbnail ? { thumbnail } : {}) };
};

const TBC_CLIENT = '[Client to confirm]';
const TBC_ROLE = '[Our role to confirm]';
const TBC_CREDITS: WorkCredit[] = [{ role: 'Credits', name: '[Credits to come]' }];

export const projects: WorkProject[] = [
  withMedia('authentiQ', {
    id: 'authentiq', title: 'authentiQ', client: 'authentiQ', role: TBC_ROLE,
    categories: ['Brand film'], filters: ['Brand Films'], year: '[Year]',
    description: 'A brand film for authentiQ, following a swimmer, a runner and a lifter through the grind and the refuel.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS,
  }, 0),
  withMedia("L'Oréal Paris", {
    id: 'loreal-paris', title: "L'Oréal Paris", client: TBC_CLIENT, role: TBC_ROLE,
    categories: ['Product & portrait shoot'], filters: ['Ads'], year: '[Year]',
    description: 'Festive product and portrait content for Casting Crème Gloss.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS,
  }, 1),
  withMedia('Pechu', {
    id: 'pechu', title: 'Pechu', client: TBC_CLIENT, role: TBC_ROLE,
    categories: ['Short film'], filters: ['Films'], year: '2023',
    description: 'Two men, one rooftop, one conversation that changes everything. Selected at seven festivals.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS,
  }, 2),
  withMedia('Saanjh', {
    id: 'saanjh', title: 'Saanjh', client: TBC_CLIENT, role: TBC_ROLE,
    categories: ['Music video'], filters: ['Music Videos'], year: '[Year]',
    description: 'A dusk love story told through dance, ritual and the river.',
    previewVideo: '', fullVideo: '', credits: [{ role: 'Director', name: 'Alisha Badlani' }],
  }, 3),
  withMedia('Fashion Week', {
    id: 'fashion-week', title: 'Fashion Week', client: TBC_CLIENT, role: TBC_ROLE,
    categories: ['Event coverage'], filters: [], year: '[Year]',
    description: 'Runway and backstage coverage from Pune and Bombay Times Fashion Week.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS,
  }, 4),
  withMedia('Offbeat Bhatak', {
    id: 'offbeat-bhatak', title: 'Offbeat Bhatak', client: TBC_CLIENT, role: TBC_ROLE,
    categories: ['Web series'], filters: ['Films'], year: '[Year]',
    description: 'A Marathi web series exploring offbeat places and the people who keep them alive.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS,
  }, 5),
  withMedia('Dyson', {
    id: 'dyson', title: 'Dyson', client: 'Dyson', role: TBC_ROLE,
    categories: ['Creator brand collab'], filters: ['Creator Collabs'], year: '[Year]',
    description: 'A creator brand collab with Dyson: a getting-ready routine filmed up close, built around hair, light and movement.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS, standIn: true,
  }, 6),
  withMedia('ChatGPT', {
    id: 'chatgpt', title: 'ChatGPT', client: 'ChatGPT', role: TBC_ROLE,
    categories: ['Creator brand collab'], filters: ['Creator Collabs'], year: '[Year]',
    description: 'A creator brand collab with ChatGPT: everyday ideas planned, scripted and shot the way creators really work.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS,
  }, 7),
  withMedia('1664', {
    id: 'sixteen-sixty-four', title: '1664', client: '1664', role: TBC_ROLE,
    categories: ['Creator brand collab'], filters: ['Creator Collabs'], year: '[Year]',
    description: 'A creator brand collab with 1664: blue-hour evenings, good company and a toast, shot for social.',
    previewVideo: '', fullVideo: '', credits: TBC_CREDITS, standIn: true,
  }, 8),
];

/** Wording for the section. */
export const workCopy = { wordmark: 'WORK' };

export const filterProjects = (list: WorkProject[], filter: WorkFilter): WorkProject[] =>
  filter === 'All' ? list : list.filter(p => p.filters.includes(filter));

export const isPlaceholder = (value: string) => value.startsWith('[');

export const nextStillIndex = (active: number, count: number) => count > 0 ? (active + 1) % count : 0;

/** Portrait gallery shown below the main project grid. ChatGPT uses the owner’s real still; the other four remain AI stand-ins. */
export const creatorCollabGallery = {
  title: 'CREATOR COLLABS.',
  note: 'ChatGPT: real project still · Other brands: AI stand-ins · hover, focus or tap to expand',
  items: [
    { name: 'ChatGPT', still: atCreatorPortraits.ChatGPT },
    { name: "L'Or\u00e9al", still: atCreatorPortraits["L'Or\u00e9al"] },
    { name: 'Dyson', still: atCreatorPortraits.Dyson },
    { name: '1664', still: atCreatorPortraits['1664'] },
    { name: 'Innerbloom', still: atCreatorPortraits.Innerbloom },
  ],
};
