import { BrandsSection } from './BrandsSection';

/** Keep the established placement on both at. pages. */
export function AtClients({ theme }: { theme: 'production' | 'marketing' }) {
  return <BrandsSection theme={theme} />;
}
