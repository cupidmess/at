import portrait from '@/assets/at/portrait.jpg';
import blue from '@/assets/at/blue.jpg';

export const atMarketingContent = {
  introduction: 'The other side of at. Marketing solutions that bring brands and their stories closer to people.',
  about: 'A good story deserves to be seen. We connect the craft of production with the thinking behind marketing — giving your brand a voice, a direction and a reason to be remembered.',
  results: {
    label: '01 / The numbers · Across managed resort accounts · July – November 2026',
    headlineStats: [
      { value: 2.17, display: '2.17M', decimals: 2, suffix: 'M', label: 'views delivered' },
      { value: 983, display: '983', decimals: 0, suffix: '', label: 'new followers' },
      { value: 340, display: '340', decimals: 0, suffix: '', label: 'direct enquiries', accent: true },
    ],
    supporting: [
      { value: '17.2%', label: 'ad engagement rate' },
      { value: '27,893', label: 'profile visits' },
      { value: '89.4%', label: 'reach from non-followers', ring: true },
    ],
    footnote: 'Account one: 90-day pull, 4 Aug – 1 Nov 2026. Account two: Jul – Oct 2026. Views are account totals including paid delivery.',
    pullStat: { value: '340', line: 'direct enquiries — from content people chose to watch' },
    studiesNote: 'Client names withheld pending permission — available on request.',
    accounts: [
      { name: 'Account one', type: 'Cottage resort', location: 'Maharashtra', period: '90 days · 4 Aug – 1 Nov 2026', metrics: [
        { value: '1.61M', label: 'views' }, { value: '242,800', label: 'accounts reached' }, { value: '340', label: 'message enquiries' },
        { value: '16.9%', label: 'ad engagement rate' }, { value: '17K', label: 'profile visits' },
      ] },
      { name: 'Account two', type: 'Boutique resort', location: 'Maharashtra', period: '4 months · Jul – Oct 2026', metrics: [
        { value: '564K', label: 'views' }, { value: '89,268', label: 'reached in peak month' }, { value: '730', label: 'new followers' },
        { value: '18.1%', label: 'ad engagement rate' }, { value: '10,893', label: 'profile visits' },
      ] },
    ],
    audience: [
      { value: '85.0%', label: 'aged 25–44', segments: [85] },
      { value: '66.9% men · 33.1% women', label: 'audience gender', segments: [66.9, 33.1] },
      { value: '96.7%', label: 'based in India', segments: [96.7] },
      { value: '52% English · 32% Marathi', label: 'audience language', segments: [52, 32] },
      { value: '89.4%', label: 'not yet following', segments: [89.4] },
      { value: '8.2L', label: 'Reel views on the top account', segments: [] },
    ],
    posters: ['Offbeat Bhatak poster', 'Graphic post', 'Offbeat Bhatak poster', 'Graphic post'],
  },
  // Draft service areas, not a confirmed service catalogue.
  playground: {
    label: '02 / The creative playground',
    heading: ['One product.', 'Different possibilities.'],
    disclaimer: 'Fictional product / Illustrative marketing concepts',
    productName: 'FORM',
    productSubtitle: 'EAU DE PARFUM',
    examples: [
      { name: 'Product launch', headline: 'Meet your new obsession.', description: 'A product-led launch concept: striking pack imagery, a reveal film and a focused launch story.', outputs: ['Product film', 'Launch visuals', 'Product storytelling'] },
      { name: 'Social campaign', headline: 'Made for the feed.', description: 'A social-first concept that turns a single product into a recognisable series of short-form moments.', outputs: ['Short-form films', 'Social visuals', 'Content series'] },
      { name: 'Brand identity', headline: 'Recognisable. Before a word.', description: 'A brand direction concept connecting packaging, visual identity and a consistent tone of voice.', outputs: ['Packaging direction', 'Visual identity', 'Brand voice'] },
    ],
  },
  services: [
    { name: 'Brand direction', description: 'A clear point of view. A distinct voice. A story that belongs to your brand.', deliverables: ['Positioning', 'Brand voice', 'Creative direction'] },
    { name: 'Content & social', description: 'From a single idea to a connected world of content, made with people in mind.', deliverables: ['Content planning', 'Visual storytelling', 'Social concepts'] },
    { name: 'Meta advertising & campaigns', description: 'Ideas with a purpose, shaped around what your brand wants to say and who needs to hear it.', deliverables: ['Campaign concepts', 'Meta advertising', 'Production alignment'] },
    { name: 'Graphic design & posters', description: 'Visual stories with a distinct point of view, from social posts to campaign posters.', deliverables: ['Graphic posts', 'Poster design', 'Campaign visuals'] },
    { name: 'Digital presence', description: 'A cohesive brand experience across the places your audience meets you.', deliverables: ['Digital creative', 'Messaging', 'Content direction'] },
  ],
  studies: [
    { title: 'Culture in motion.', category: 'Social-first campaign concept', image: portrait },
    { title: 'A different perspective.', category: 'Brand direction concept', image: blue },
  ],
  projectTypes: ['Marketing strategy', 'Brand direction', 'Content / social', 'Campaign', 'Digital presence', 'Website solutions', 'Other'],
};