import type { ReactNode } from 'react';

/** Gallery and Brands scroll normally, without a pinned hand-over. */
export function AtViewfinder({ grid, brands }: { grid: ReactNode; brands: ReactNode }) {
  return <div className="at-vf">
    <div className="at-vf-grid">{grid}</div>
    <div className="at-vf-brands">{brands}</div>
  </div>;
}
