import { useEffect, useMemo, useRef, useState } from 'react';
import { atClients, atContent } from '@/data/at-content';
import { atGalleries, atHeroStill, atCovers, atSelectedStills, type AtStill } from '@/data/at-gallery';
import atLogo from '@/assets/at/at-logo.png';
import { useAtReducedMotion } from '@/components/at/AtMotion';

import { colourFlow, imageColour } from '@/data/at-image-layout';

const BACKS = ['pink', 'green', 'paper', 'soft'] as const;
const DARK_TEXT = new Set(['paper', 'soft']);

type Layout = { cols: number; rows: number };
function useLayout(): Layout {
  const [layout, setLayout] = useState<Layout>({ cols: 6, rows: 4 });
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setLayout(w < 640 ? { cols: 2, rows: 6 } : w < 1024 ? { cols: 4, rows: 5 } : { cols: 6, rows: 4 });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return layout;
}

type PoolItem = { project: number; still: AtStill };

/** Every unique still in the codebase, tied to its project. Deterministic order (no hydration mismatch). */
function buildPool(): PoolItem[] {
  const seen = new Set<string>();
  const byProject: PoolItem[][] = atContent.projects.map((p, project) => {
    const stills = [...(atSelectedStills[p.title] ?? []), atCovers[p.title], ...(atGalleries[p.title] ?? [])].filter((s): s is AtStill => !!s);
    if (p.title === 'Saanjh') stills.push(atHeroStill);
    return stills.filter(s => (seen.has(s.src) ? false : (seen.add(s.src), true))).map(still => ({ project, still }));
  });
  // Interleave projects so neighbours vary.
  const out: PoolItem[] = [];
  for (let round = 0; byProject.some(list => list.length > round); round++) byProject.forEach(list => { const item = list[round]; if (item) out.push(item); });
  return out;
}

export const atWorkPool = buildPool();

export function AtWorkGrid({ onWatch }: { onWatch: (index: number) => void }) {
  const reduced = useAtReducedMotion();
  const { cols, rows: baseRows } = useLayout();
  const [extraRows, setExtraRows] = useState(0);
  const rows = baseRows + extraRows;
  const pool = useMemo(() => colourFlow(atWorkPool, item => item.still, cols), [cols]);
  // Sequential cycling: left neighbour is ±1 and top neighbour ±cols in the pool, never the same image while pool > cols.
  const tiles = useMemo(() => {
    const arranged = Array.from({ length: rows * cols }, (_, i) => pool[i % pool.length]!);
    // The owner chose a different authentiQ frame for the ninth gallery box.
    const replacement = atGalleries['authentiQ']?.[2];
    const project = atContent.projects.findIndex(item => item.title === 'authentiQ');
    if (replacement && project >= 0 && arranged[8]) {
      const existing = arranged.findIndex(item => item.still.src === replacement.src);
      if (existing >= 0) arranged[existing] = arranged[8];
      arranged[8] = { project, still: replacement };
    }
    return arranged;
  }, [rows, cols, pool]);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [hover, setHover] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const waved = useRef(false);
  const timersRef = useRef<number[]>([]);

  // One-time diagonal wave on entry, once per page load.
  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const timers = timersRef.current;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || waved.current) return;
      const onScreen = Array.from({ length: rows * cols }, (_, i) => i);
      if (!onScreen.length) return;
      waved.current = true;
      io.disconnect();
      const delay = (i: number) => (Math.floor(i / cols) + (i % cols)) * 60;
      const min = Math.min(...onScreen.map(delay));
      const max = Math.max(...onScreen.map(delay)) - min;
      onScreen.forEach(i => {
        const d = delay(i) - min;
        timers.push(window.setTimeout(() => setFlipped(s => new Set(s).add(i)), d));
        timers.push(window.setTimeout(() => setFlipped(s => { const c = new Set(s); c.delete(i); return c; }), max + 600 + 900 + d));
      });
    }, { threshold: 0, rootMargin: '0px 0px -30% 0px' });
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, [reduced, cols, rows]);
  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  const toggle = (i: number) => setFlipped(s => { const c = new Set(s); if (c.has(i)) c.delete(i); else c.add(i); return c; });

  return (
    <section ref={sectionRef} id="gallery" className="at-scroll-section at-wg" aria-labelledby="at-wg-title">
      <header className="at-wg-head">
        <h2 id="at-wg-title" className="at-wg-title">SELECTED STILLS.</h2>
        <p className="at-wg-note">tap to flip</p>
      </header>
      <div className="at-wg-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} onPointerLeave={() => setHover(null)}>
          {tiles.map(({ project: p, still }, i) => {
            const item = atContent.projects[p]!;
            const isFlipped = flipped.has(i);
            const back = BACKS[(Math.floor(i / cols) + (i % cols)) % BACKS.length];
            const clientLogo = atClients.find(c => c.name.toLowerCase() === item.title.toLowerCase());
            const meta = [item.category, item.year && !item.year.startsWith('[') ? item.year : '', item.title === 'Pechu' ? `${atContent.awards.length} festival selections` : ''].filter(Boolean).join(' · ');
            return (
              <div key={i} data-tile={i} className={`at-wg-card ${isFlipped ? 'is-flipped' : ''} ${hover !== null && hover !== i ? 'is-dim' : ''}`} data-back={back} onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(i); }}>
                <button type="button" className="at-wg-toggle" aria-pressed={isFlipped} aria-label={`${item.title}, show details`} onClick={() => toggle(i)} />
                <div className="at-wg-inner" aria-hidden="true">
                  <div className="at-wg-face at-wg-front at-photo-box" style={{ backgroundColor: imageColour(still).colour, ['--at-photo' as string]: `url("${still.src}")` }}>
                    <img src={still.src} srcSet={still.srcSet} sizes="(min-width:1024px) 17vw, (min-width:640px) 25vw, 50vw" alt="" loading="lazy" decoding="async" width={still.width} height={still.height} />
                  </div>
                  <div className="at-wg-face at-wg-back">
                    <div className="flex items-start justify-end gap-3">
                      <img src={clientLogo?.src ?? atLogo} alt="" className={`at-wg-logo ${DARK_TEXT.has(back) ? 'is-dark' : 'is-light'}`} />
                    </div>
                    <div className="mt-auto">
                      <h3 className="at-wg-name">{item.title}</h3>
                      {meta && <p className="at-wg-meta">{meta}</p>}
                      <span className="at-wg-watch-space" />
                    </div>
                  </div>
                </div>
                <button type="button" className="at-wg-watch" inert={!isFlipped} tabIndex={isFlipped ? 0 : -1} onClick={() => onWatch(p)}><span aria-hidden="true">▶</span> watch<span className="sr-only"> {item.title}</span></button>
              </div>
            );
          })}
      </div>
      {cols === 2 && extraRows === 0 && <div className="at-wg-morewrap"><button type="button" className="at-wg-more" onClick={() => setExtraRows(Math.max(4, Math.ceil(pool.length / cols) - baseRows))}>SEE ALL →</button></div>}
    </section>
  );
}
