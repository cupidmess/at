import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, useInView, useSpring } from 'framer-motion';
import { awards, awardsPoster, awardText, type AwardKind } from '@/data/awards';
import { useAtReducedMotion } from '@/components/at/AtMotion';

// off: reduced motion or before hydration
// full: desktop parallax and tilt, without a scroll transition
// lite: phone interactions, without parallax or tilt
type Mode = 'off' | 'full' | 'lite';
type Card = { index: number; left: number; top: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const COUNTS: { kind: AwardKind; one: string; many: string }[] = [
  { kind: 'selection', one: 'OFFICIAL SELECTION', many: 'OFFICIAL SELECTIONS' },
  { kind: 'mention', one: 'JURY MENTION', many: 'JURY MENTIONS' },
  { kind: 'nomination', one: 'NOMINATION', many: 'NOMINATIONS' },
];

/** Awards & recognition: the film poster with interactive laurels, normal scrolling. */
export function AtRecognition() {
  const reduced = useAtReducedMotion();
  const [mode, setMode] = useState<Mode>('off');
  const [hydrated, setHydrated] = useState(false);
  const [compact, setCompact] = useState(false);
  const [landed, setLanded] = useState(false);
  const [counting, setCounting] = useState(false);
  const [tally, setTally] = useState(1);
  const [card, setCard] = useState<Card | null>(null);
  const stage = useRef<HTMLElement>(null);
  const inView = useInView(stage, { amount: .4 });
  const image = awardsPoster.image;

  // Cursor parallax, desktop only.
  const px = useSpring(0, { stiffness: 60, damping: 18 });
  const py = useSpring(0, { stiffness: 60, damping: 18 });
  function parallax(event: ReactPointerEvent<HTMLElement>) {
    if (mode !== 'full' || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set(-12 * ((event.clientX - rect.left) / rect.width * 2 - 1));
    py.set(-12 * ((event.clientY - rect.top) / rect.height * 2 - 1));
  }

  useEffect(() => { if (hydrated) setLanded(inView); }, [hydrated, inView]);

  useEffect(() => {
    setHydrated(true);
    const wide = window.matchMedia('(min-width: 768px)');
    const roomy = window.matchMedia('(min-width: 1024px)');
    const pick = () => { setMode(reduced ? 'off' : wide.matches ? 'full' : 'lite'); setCompact(!roomy.matches); };
    pick();
    wide.addEventListener('change', pick);
    roomy.addEventListener('change', pick);
    return () => { wide.removeEventListener('change', pick); roomy.removeEventListener('change', pick); };
  }, [reduced]);

  // The counter starts once the laurels have landed, and runs once.
  useEffect(() => {
    if (!landed || counting) return;
    const timer = setTimeout(() => setCounting(true), reduced ? 0 : awards.length * 80 + 450);
    return () => clearTimeout(timer);
  }, [landed, counting, reduced]);
  useEffect(() => {
    if (!counting) return;
    if (reduced) { setTally(1); return; }
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => { const t = clamp((now - started) / 900); setTally(t); if (t < 1) frame = requestAnimationFrame(tick); };
    setTally(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [counting, reduced]);

  useEffect(() => {
    if (!card) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setCard(null); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [card]);

  const sheet = mode === 'lite' || (mode === 'off' && compact && hydrated && typeof window !== 'undefined' && window.innerWidth < 768);
  function open(index: number, element: HTMLElement) {
    const host = stage.current;
    if (!host) return;
    const box = element.getBoundingClientRect();
    const frame = host.getBoundingClientRect();
    const width = 264;
    const right = box.right - frame.left + 14;
    const left = right + width > frame.width - 16 ? box.left - frame.left - width - 14 : right;
    setCard({ index, left: Math.max(16, left), top: Math.min(Math.max(box.top - frame.top + box.height / 2 - 60, 110), frame.height - 150) });
  }
  function tilt(event: ReactPointerEvent<HTMLButtonElement>) {
    if (mode !== 'full' || event.pointerType !== 'mouse') return;
    const target = event.currentTarget.querySelector<HTMLElement>('.at-rec-tilt');
    if (!target) return;
    const box = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - box.left) / box.width * 2 - 1;
    const dy = (event.clientY - box.top) / box.height * 2 - 1;
    target.style.transform = `perspective(420px) rotateX(${-dy * 8}deg) rotateY(${dx * 8}deg) translate(${dx * 4}px, ${dy * 4}px)`;
  }
  function settle(event: ReactPointerEvent<HTMLButtonElement>) {
    const target = event.currentTarget.querySelector<HTMLElement>('.at-rec-tilt');
    if (target) target.style.transform = '';
    if (event.pointerType === 'mouse') setCard(null);
  }

  const current = card ? awards[card.index] : undefined;
  const totals = COUNTS.map(group => ({ ...group, total: awards.filter(award => award.kind === group.kind).length })).filter(group => group.total > 0);
  const tall = awardsPoster.tall;
  // Both posters travel as variables; the stylesheet picks the portrait one on phones, so it is right before the script runs.
  const vars = { '--rec-ar1': image.width / image.height, '--rec-sky1': awardsPoster.sky, '--rec-img1': `url("${image.src}")`, '--rec-ar2': tall.width / tall.height, '--rec-sky2': awardsPoster.tallSky, '--rec-img2': `url("${tall.src}")` } as CSSProperties;

  return <div className="at-rec" data-rec={mode} data-landed={landed || !hydrated ? '' : undefined} style={vars}>
    <div className="at-rec-pin">
      <section ref={stage} id="credits" className="at-rec-stage at-scroll-section" aria-labelledby="at-rec-label" onPointerMove={parallax}>
        <motion.div className="at-rec-camera">
          <div className="at-rec-back" aria-hidden="true" />
          <motion.div className="at-rec-plane" style={{ x: px, y: py }}>
            <picture>
              <source media="(max-width: 767px)" srcSet={tall.src} width={tall.width} height={tall.height} />
              <img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />
            </picture>
            {awards.map((award, index) => <button
              key={award.festival}
              type="button"
              className="at-rec-spot"
              data-active={card?.index === index ? '' : undefined}
              style={{ '--x1': award.x, '--y1': award.y, '--w1': award.w, '--h1': award.h, '--x2': award.tall.x, '--y2': award.tall.y, '--w2': award.tall.w, '--h2': award.tall.h, '--i': index, '--rise': 60 + (index * 37) % 90, '--fade': 1.4 + (index % 3) * .5 } as CSSProperties}
              aria-label={awardText(award)}
              aria-expanded={card?.index === index}
              onPointerEnter={event => { if (event.pointerType === 'mouse') open(index, event.currentTarget); }}
              onPointerMove={tilt}
              onPointerLeave={settle}
              onFocus={event => { if (event.currentTarget.matches(':focus-visible')) open(index, event.currentTarget); }}
              onBlur={() => { if (!sheet) setCard(null); }}
              onClick={event => { if (card?.index === index && sheet) setCard(null); else open(index, event.currentTarget); }}
            >
              <span className="at-rec-tilt at-rec-crop" />
            </button>)}
          </motion.div>
          <div className="at-rec-clouds" aria-hidden="true" />
          <div className="at-rec-shade" aria-hidden="true" />
        </motion.div>

        <motion.div className="at-rec-ui">
          <div className="at-rec-head">
            <h2 id="at-rec-label" className="sr-only">Awards and recognition</h2>
            <p className="at-rec-count at-label" aria-label={totals.map(group => `${group.total} ${group.total === 1 ? group.one : group.many}`).join(' · ')}>
              {totals.map((group, index) => <span key={group.kind} aria-hidden="true">{index > 0 && ' · '}<b>{Math.round(group.total * tally)}</b> {group.total === 1 ? group.one : group.many}</span>)}
            </p>
          </div>
          <a className="at-rec-watch" href={awardsPoster.watchUrl} onClick={event => { if (awardsPoster.watchUrl === '#') event.preventDefault(); }}>Watch the film <span aria-hidden="true">↗</span></a>
        </motion.div>

        {current && card && !sheet && <motion.div className="at-rec-card" role="status" style={{ left: card.left, top: card.top }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18 }}>
          <p className="at-label at-rec-type">{current.type}</p>
          <p className="at-rec-fest">{current.festival}</p>
          {(current.year || current.city) && <p className="at-label at-rec-where">{[current.year, current.city].filter(Boolean).join(' · ')}</p>}
        </motion.div>}

      </section>
    </div>

    {current && sheet && <div className="at-rec-sheet-wrap">
      <button type="button" className="at-rec-scrim" aria-label="Close award details" onClick={() => setCard(null)} />
      <motion.div className="at-rec-sheet" role="dialog" aria-label={current.type} initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: reduced ? 0 : .28, ease: [.22, 1, .36, 1] }}>
        <p className="at-label at-rec-type">{current.type}</p>
        <p className="at-rec-fest">{current.festival}</p>
        {(current.year || current.city) && <p className="at-label at-rec-where">{[current.year, current.city].filter(Boolean).join(' · ')}</p>}
      </motion.div>
    </div>}
  </div>;
}
