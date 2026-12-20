import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { useAtReducedMotion } from '@/components/at/AtMotion';

const R = 43;
const CIRC = 2 * Math.PI * R;

/** The recording dot connects the two sides of at. */
export function AtOrb({ marketing = false }: { marketing?: boolean }) {
  const reduced = useAtReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  const y = useTransform(smooth, [0, 1], ['18vh', '72vh']);
  const word = marketing ? 'PRODUCTION' : 'MARKETING';
  const label = marketing ? 'Switch to Production' : 'Switch to Marketing';
  const ringColor = marketing ? '#F2D7DF' : '#D44474';

  // Phones: the badge can be dragged out of the way. Once moved it stays where it was put instead of following the scroll.
  const [phone, setPhone] = useState(false);
  const [placed, setPlaced] = useState<number | null>(null);
  const outer = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const keepOnScreen = () => {
    const box = handle.current?.getBoundingClientRect();
    if (!box) return;
    const edge = 8;
    const fixX = Math.min(Math.max(box.left, edge), window.innerWidth - edge - box.width) - box.left;
    const fixY = Math.min(Math.max(box.top, edge), window.innerHeight - edge - box.height) - box.top;
    if (fixX) animate(dx, dx.get() + fixX, { duration: reduced ? 0 : .25 });
    if (fixY) animate(dy, dy.get() + fixY, { duration: reduced ? 0 : .25 });
  };
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const pick = () => {
      setPhone(query.matches);
      if (!query.matches) { setPlaced(null); dx.set(0); dy.set(0); }
    };
    pick();
    query.addEventListener('change', pick);
    return () => query.removeEventListener('change', pick);
  }, [dx, dy]);
  useEffect(() => {
    if (placed === null) return;
    window.addEventListener('resize', keepOnScreen);
    return () => window.removeEventListener('resize', keepOnScreen);
  });
  return <motion.div ref={outer} className={`fixed right-3 top-0 z-[60] md:right-6 ${marketing ? 'at-marketing-recording' : ''}`} style={{ y: placed !== null ? placed : reduced ? '60vh' : y }}>
    <motion.div
      ref={handle}
      style={{ x: dx, y: dy }}
      whileTap={reduced ? {} : { scale: .9 }}
      drag={phone}
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => { dragged.current = true; if (outer.current) setPlaced(outer.current.getBoundingClientRect().top); }}
      onDragEnd={() => { keepOnScreen(); setTimeout(() => { dragged.current = false; }, 80); }}
      onClickCapture={event => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); } }}
    >
      <Link to={marketing ? '/at' : '/at-marketing'} draggable={false} title={label} className="at-orb-link group relative grid size-24 place-items-center rounded-full bg-black shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-at-acid">
        <span className="sr-only">{label}: We also do {word.toLowerCase()}</span>
        <AnimatePresence mode="wait">
          <motion.svg key={word} viewBox="0 0 112 112" aria-hidden="true" className="at-orb-ring" initial={false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
            <defs><path id={`orb-ring-${word}`} d={`M56,56 m-${R},0 a${R},${R} 0 1,1 ${R * 2},0 a${R},${R} 0 1,1 -${R * 2},0`} /></defs>
            <text fill={ringColor}><textPath href={`#orb-ring-${word}`} textLength={CIRC} lengthAdjust="spacing">WE ALSO DO {word} • WE ALSO DO {word} • </textPath></text>
          </motion.svg>
        </AnimatePresence>
        <span className="relative transition-transform duration-300 group-hover:scale-110"><svg viewBox="0 0 40 16" aria-hidden="true" className="w-9" fill="none" stroke="#F5F1EA" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 8h34M29 2l7 6-7 6" /></svg></span>
        <span className="at-label pointer-events-none absolute right-full mr-1 bg-at-ink px-2 py-1 text-at-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{marketing ? 'Production' : 'Marketing'}<span className="ml-2">↗</span></span>
      </Link>
    </motion.div>
  </motion.div>;
}
