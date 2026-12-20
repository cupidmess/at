import { atClients, atContent } from './at-content';
import { atHeroStill } from './at-gallery';
import logo from '@/assets/at/at-logo.png';
import banod from '@/assets/at/brands/banod-monochrome.png';
import ondraga from '@/assets/at/brands/ondraga-monochrome.png';

// Existing 1.5 MB illustrative montage; replace this single source with final footage.
export const BRANDS_VIDEO_SRC = atContent.reel.mp4;
export const brandsContent = {
  image: atHeroStill,
  poster: atHeroStill.src,
  logo: logo,
  tagline: 'Shaping stories through moving images.',
  clients: [
    ...atClients.filter(client => !client.placeholder).map(client => ({ ...client, ...(client.name === 'Ondraga Entertainment' ? { url: '#credits' } : {}), color: client.src, src: client.name === 'Banod.Co Brewing & Bistro' ? banod : client.name === 'Ondraga Entertainment' ? ondraga : client.src })),
  ],
  socials: { instagram: atContent.instagram, linkedin: '', youtube: '' },
};