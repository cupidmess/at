import { useState } from 'react';
import { motion } from 'framer-motion';
import { atContent } from '@/data/at-content';
import { MotionTitle, Reveal, useAtReducedMotion } from '@/components/at/AtMotion';

type AwardRow = (typeof atContent.awards)[number];

/** Recognition section: table-style award list, grouped by year, newest first. */
export function AtAwards() {
  const reduced = useAtReducedMotion();
  const awards = atContent.awards;
  const [hovered, setHovered] = useState<number | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0, mouse: false });

  // Newest year first; the year only prints on the first row of each group.
  const rows = [...awards]
    .sort((a, b) => Number(b.year) - Number(a.year))
    .map((row, index, list) => ({ ...row, showYear: index === 0 || list[index - 1].year !== row.year }));

  return <section id="awards" className="at-scroll-section px-6 py-20 md:px-12 md:py-28" aria-label="Awards and selections">
    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="at-label mb-5 text-at-acid">Recognition</p>
        <MotionTitle lines={["Work that", "travelled."]} className="at-section-title" />
      </div>
    </div>

    <Reveal>
      <p className="at-label text-at-muted"><span className="text-at-acid">{rows.length}</span> awards &amp; selections</p>
    </Reveal>

    <ul className="mt-8 border-t border-at-line" onPointerLeave={() => setHovered(null)}>
      {rows.map((row, index) => <AwardItem
        key={`${row.year}-${row.name}-${index}`}
        row={row}
        index={index}
        hovered={hovered}
        onEnter={event => { if (event.pointerType === 'mouse') { setHovered(index); setPointer({ x: event.clientX, y: event.clientY, mouse: true }); } }}
        onMove={event => { if (event.pointerType === 'mouse') setPointer({ x: event.clientX, y: event.clientY, mouse: true }); }}
        onLeave={() => setHovered(null)}
      />)}
    </ul>

    {hovered !== null && pointer.mouse && !reduced && <motion.div
      aria-hidden="true"
      className="at-label pointer-events-none fixed z-50 bg-at-ink/90 px-3 py-2 text-at-muted"
      style={{ left: pointer.x + 20, top: pointer.y + 20 }}
      initial={{ opacity: 0, scale: .9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: .2 }}
    >[ Project still ]</motion.div>}
  </section>;
}

function AwardItem({ row, index, hovered, onEnter, onMove, onLeave }: {
  row: AwardRow & { showYear: boolean };
  index: number;
  hovered: number | null;
  onEnter: (event: React.PointerEvent) => void;
  onMove: (event: React.PointerEvent) => void;
  onLeave: () => void;
}) {
  return <Reveal delay={index * .08}>
    <li
      className="border-b border-at-line transition-colors duration-500"
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="grid gap-y-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:py-7">
        <p className="at-label text-at-muted md:col-span-1">
          {row.showYear ? row.year : ''}
          <span className="md:hidden">{row.showYear ? ' · ' : ''}{row.result}</span>
        </p>
        <h3 className={`text-2xl font-medium transition-colors duration-300 md:col-span-5 md:text-3xl ${hovered === index ? 'text-at-acid' : ''}`}>
          {row.won && <span className="mr-3 inline-block size-2 rounded-full bg-at-acid align-middle" aria-label="Winner" />}
          {row.name}
        </h3>
        <p className="at-label hidden text-at-muted md:col-span-4 md:block">{row.result}</p>
        <p className="text-sm text-at-paper/80 md:col-span-2 md:text-right md:text-at-muted">{row.project}</p>
      </div>
    </li>
  </Reveal>;
}
