import coast from '@/assets/at/coast.jpg';
import portrait from '@/assets/at/portrait.jpg';
import desert from '@/assets/at/desert.jpg';
import blue from '@/assets/at/blue.jpg';
import production from '@/assets/at/production.jpg';
import clientBanod from '@/assets/at/clients/banod.png';
import clientGreenleaf from '@/assets/at/clients/greenleaf-thane.png';
import clientOndraga from '@/assets/at/clients/ondraga.png';
import clientEmblem from '@/assets/at/clients/client-emblem.png';
import clientNirva from '@/assets/at/clients/nirva.png';
import clientAuthentiq from '@/assets/at/clients/authentiq.png';
import clientShotReadyHai from '@/assets/at/clients/shot-ready-hai.png';
import clientVisawa from '@/assets/at/clients/visawa.png';
import clientYume from '@/assets/at/clients/yume-resort.png';
import heroPoster from '@/assets/at/work/saanjh-18-dance-golden-mist.webp';
import { atCovers } from '@/data/at-gallery';
import webm from '@/assets/at/studio-reel.webm';
import mp4 from '@/assets/at/studio-reel.mp4';
import openingPoster from '@/assets/at/opening-film-poster.webp';
import openingFilm from '@/assets/at/opening-film.mp4';

export const atContent = {
  name: 'at.',
  email: '',
  instagram: '',
  headline: 'WE MAKE THINGS FEEL.',
  introduction: 'An independent creative production company shaping stories through moving images.',
  about: 'We are an independent creative production company bringing ideas to life through film, imagery and visual storytelling. From the first spark of an idea to the final frame, we believe in making work that connects, moves and stays with you.',
  hero: heroPoster,
  openingPoster: openingPoster,
  openingVideo: openingFilm,
  production,
  process: [
    { name: 'Frame', title: 'Find the story.', body: 'Every story starts with a decision about where to look.' },
    { name: 'Focus', title: 'Make it matter.', body: 'What matters sharpens. Everything else falls softly away.' },
    { name: 'Create', title: 'Bring it to life.', body: 'Light, performance and movement come together in one moment.' },
    { name: 'Finish', title: 'Shape the feeling.', body: 'The final image carries the story beyond the frame.' },
  ],
  reel: { webm: webm, mp4: mp4, label: 'SHOWREEL 2026', note: 'Sample montage · Generated imagery, not completed client work' },
  // Confirm the real service list before replacing these sample capability labels.
  capabilitiesConfirmed: false,
  capabilities: [
    { name: 'Film production', image: production },
    { name: 'Commercials & brand films', image: blue },
    { name: 'Music videos', image: portrait },
    { name: 'Creative direction', image: coast },
    { name: 'Documentary', image: desert },
    { name: 'Post-production', image: production },
  ],
  awardsConfirmed: true,
  awards: [
    { year: '2023', name: '13th Dada Saheb Phalke Film Festival, New Delhi', result: 'Special Festival Mention', project: 'Pechu', won: true },
    { year: '2023', name: '12th Bangalore Shorts Film Festival', result: 'Honorable Jury Mention', project: 'Pechu', won: true },
    { year: '2023', name: 'South Asian Short Film Festival', result: 'Official Selection', project: 'Pechu', won: false },
    { year: '2023', name: 'Chennai National Short Film Festival', result: 'Official Selection', project: 'Pechu', won: false },
    { year: '2023', name: '13th Pune Short Film Festival', result: 'Official Selection', project: 'Pechu', won: false },
    { year: '2023', name: 'Kerala Short Film Festival', result: 'Official Selection', project: 'Pechu', won: false },
    { year: '2023', name: 'Shorted', result: 'Short Film Nominee', project: 'Pechu', won: false },
  ],
  // Fashion Week image (work-fashionweek.jpg) not supplied yet — empty image shows a placeholder frame.
  projects: [
    { title: 'authentiQ', category: 'Brand film', year: '[Year]', image: atCovers['authentiQ']?.src ?? '', description: 'A brand film for authentiQ, following a swimmer, a runner and a lifter through the grind and the refuel.', format: 'Landscape', sample: false },
    { title: 'Saanjh', category: 'Music video', year: '[Year]', image: atCovers['Saanjh']?.src ?? '', description: 'A dusk love story told through dance, ritual and the river. Directed by Alisha Badlani.', format: 'Landscape', sample: false },
    { title: 'Pechu', category: 'Short film', year: '2023', image: atCovers['Pechu']?.src ?? '', description: 'Two men, one rooftop, one conversation that changes everything. Selected at seven festivals.', format: 'Landscape', sample: false },
    { title: "L'Oréal Paris", category: 'Product & portrait shoot', year: '[Year]', image: atCovers["L'Oréal Paris"]?.src ?? '', description: 'Festive product and portrait content for Casting Crème Gloss.', format: 'Portrait', sample: false },
    { title: 'Fashion Week', category: 'Event coverage', year: '[Year]', image: atCovers['Fashion Week']?.src ?? '', description: 'Runway and backstage coverage from Pune and Bombay Times Fashion Week.', format: 'Landscape', sample: false },
    { title: 'Offbeat Bhatak', category: 'Web series', year: '[Year]', image: atCovers['Offbeat Bhatak']?.src ?? '', description: 'A Marathi web series exploring offbeat places and the people who keep them alive.', format: 'Landscape', sample: false },
    { title: 'ChatGPT', category: 'Creator brand collab', year: '[Year]', image: atCovers['ChatGPT']?.src ?? '', description: 'A creator brand collab with ChatGPT: everyday ideas planned, scripted and shot the way creators really work.', format: 'Landscape', sample: false },
    { title: 'Dyson', category: 'Creator brand collab', year: '[Year]', image: atCovers['Dyson']?.src ?? '', description: 'A creator brand collab with Dyson: a getting-ready routine filmed up close, built around hair, light and movement.', format: 'Landscape', sample: false },
    { title: '1664', category: 'Creator brand collab', year: '[Year]', image: atCovers['1664']?.src ?? '', description: 'A creator brand collab with 1664: blue-hour evenings, good company and a toast, shot for social.', format: 'Landscape', sample: false },
  ],
  projectTypes: ['Film', 'Commercial / brand film', 'Music video', 'Documentary', 'Photography', 'Other'],
};

export type AtClient = { name: string; src?: string; url?: string; placeholder?: boolean };

// Client logos (backgrounds removed from the uploads; originals untouched).
// "Client logo" is the unnamed navy emblem upload — confirm its brand name.
export const atClients: AtClient[] = [
  { name: 'Banod.Co Brewing & Bistro', src: clientBanod },
  { name: 'Greenleaf Thane', src: clientGreenleaf },
  { name: 'Ondraga Entertainment', src: clientOndraga },
  { name: 'Client logo', src: clientEmblem },
  { name: 'Nirva — The Cottage Resort', src: clientNirva },
  { name: 'authentiQ', src: clientAuthentiq },
  { name: 'Shot Ready Hai', src: clientShotReadyHai },
  { name: 'The Visawa Resort', src: clientVisawa },
  { name: 'Yume Resort', src: clientYume },
  // Creator brand collabs: shown as names until their logo files are supplied.
  { name: 'ChatGPT' },
  { name: 'Dyson' },
  { name: '1664' },
  { name: 'Your logo — placeholder', placeholder: true },
];

export function formatAtEnquiry(values: { name: string; email: string; company: string; type: string; description: string }) {
  return `PROJECT ENQUIRY — at.\n\nName: ${values.name}\nEmail: ${values.email}\nCompany / brand: ${values.company || 'Not specified'}\nProject type: ${values.type}\n\n${values.description}`;
}