import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionStyle } from 'framer-motion';
import type { AtStill } from '@/data/at-gallery';
import { atContent } from '@/data/at-content';
import { AtKahani } from '@/components/at/AtKahani';
import { MotionTitle, useAtReducedMotion } from '@/components/at/AtMotion';

// off: plain stacked sections (before hydration and on phones)
// fly: desktop, the hero media lands in the first Kahani image slot
// mobile: the hero media only scales down while the green fades in
// fade: desktop reduced motion, a 300ms crossfade
type Mode = 'off' | 'fly' | 'mobile' | 'fade';
type Geometry = { top: number; pin: number; x: number; y: number; sx: number; sy: number; radius: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const range = (value: number, from: number, to: number) => clamp((value - from) / (to - from));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function AtHeroFlight(_props: { slides?: AtStill[] }) {
  const reduced = useAtReducedMotion();
  const [mode, setMode] = useState<Mode>('off');
  const [landed, setLanded] = useState(false);
  const [faded, setFaded] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const modeRef = useRef<Mode>('off');
  const geo = useRef<Geometry>({ top: 0, pin: 1, x: 0, y: 0, sx: 1, sy: 1, radius: 0 });
  const version = useMotionValue(0);
  const { scrollY } = useScroll();

  const raw = useTransform<number, number>([scrollY, version], ([y = 0]) => modeRef.current === 'off' ? 0 : clamp((y - geo.current.top) / geo.current.pin));
  const p = useSpring(raw, { stiffness: 210, damping: 32, mass: .35 });
  // How far the Kahani section has scrolled away from the pinned stage, so a late landing still meets the slot.
  const over = useTransform(scrollY, () => {
    const s = stage.current, n = next.current;
    return s && n ? Math.max(0, s.getBoundingClientRect().top - n.getBoundingClientRect().top) : 0;
  });

  // Every flight value derives from scroll progress, the scroll past the pin and the measured slot.
  function useFlight(compute: (progress: number, mode: Mode, g: Geometry, past: number) => number) {
    return useTransform<number, number>([p, over, version], ([progress = 0, past = 0]) => compute(progress, modeRef.current, geo.current, past));
  }
  const moves = (mode: Mode) => mode === 'fly' || mode === 'mobile';
  const travel = (progress: number, mode: Mode) => moves(mode) ? smooth(range(progress, .04, 1)) : 0;
  const x = useFlight((progress, m, g) => g.x * travel(progress, m));
  const y = useFlight((progress, m, g, past) => (g.y - (m === 'fly' ? past : 0)) * travel(progress, m));
  const sx = useFlight((progress, m, g) => 1 + (g.sx - 1) * travel(progress, m));
  const sy = useFlight((progress, m, g) => 1 + (g.sy - 1) * travel(progress, m));
  // The inner layer counter-scales so the picture keeps its proportions while the frame changes shape.
  const ix = useFlight((progress, m, g) => { const a = 1 + (g.sx - 1) * travel(progress, m); const b = 1 + (g.sy - 1) * travel(progress, m); return Math.max(a, b) / a; });
  const iy = useFlight((progress, m, g) => { const a = 1 + (g.sx - 1) * travel(progress, m); const b = 1 + (g.sy - 1) * travel(progress, m); return Math.max(a, b) / b; });
  const radius = useFlight((progress, m, g) => g.radius * travel(progress, m));
  const textOpacity = useFlight((progress, m) => moves(m) ? 1 - range(progress, 0, .3) : 1);
  const textY = useFlight((progress, m) => moves(m) ? -40 * range(progress, 0, .3) : 0);
  const scrim = useFlight((progress, m) => moves(m) ? 1 - range(progress, 0, .4) : 1);
  const black = useFlight((progress, m) => moves(m) ? 1 - range(progress, .1, .6) : 1);
  const reveal = useFlight((progress, m) => m === 'fly' ? range(progress, .6, 1) : 1);

  useMotionValueEvent(p, 'change', value => {
    setLanded(modeRef.current === 'fly' && value > .992);
    setFaded(modeRef.current === 'fade' && value > .5);
  });

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)');
    const pick = () => setMode(wide.matches ? (reduced ? 'fade' : 'fly') : 'off');
    pick();
    wide.addEventListener('change', pick);
    return () => wide.removeEventListener('change', pick);
  }, [reduced]);

  useEffect(() => {
    modeRef.current = mode;
    const measure = () => {
      const w = wrap.current, s = stage.current, m = media.current, n = next.current;
      if (!w || !s || !m || !n) return;
      const g: Geometry = { top: w.getBoundingClientRect().top + window.scrollY, pin: 1, x: 0, y: 0, sx: 1, sy: 1, radius: 0 };
      const width = m.offsetWidth || 1;
      const height = m.offsetHeight || 1;
      if (mode === 'mobile') {
        g.pin = Math.max(1, (pin.current?.offsetHeight ?? 0) - s.offsetHeight);
        g.sx = g.sy = .85;
        g.x = width * .075;
        g.y = height * .075;
        g.radius = 24;
      } else if (mode !== 'off') {
        g.pin = Math.max(1, spacer.current?.offsetHeight ?? 1);
      }
      if (mode === 'fly') {
        const slot = Array.from(n.querySelectorAll<HTMLElement>('[data-flight-slot]')).find(el => el.offsetParent !== null);
        if (slot) {
          // FLIP target from layout offsets, so running transforms and scroll position never skew it.
          let el: HTMLElement | null = slot;
          while (el && el !== n) { g.x += el.offsetLeft; g.y += el.offsetTop; el = el.offsetParent as HTMLElement | null; }
          g.sx = slot.offsetWidth / width;
          g.sy = slot.offsetHeight / height;
          g.radius = (parseFloat(getComputedStyle(slot).borderTopLeftRadius) || 0) / Math.max(g.sx, .001);
        }
      }
      geo.current = g;
      version.set(version.get() + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (next.current) observer.observe(next.current);
    if (stage.current) observer.observe(stage.current);
    window.addEventListener('resize', measure);
    void document.fonts?.ready.then(measure);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, [mode, version]);

  return <div ref={wrap} className="at-flight" data-flight={mode} data-landed={landed ? '' : undefined} data-faded={faded ? '' : undefined}>
    <div ref={pin} className="at-flight-pin">
      <div ref={stage} className="at-flight-stage">
        <section className="at-hero relative flex flex-col justify-end px-6 pb-8 pt-32 md:px-12 md:pb-10" aria-label="at. creative production">
          <motion.div aria-hidden="true" className="absolute inset-0 bg-at-ink" style={{ opacity: black }} />
          <motion.div ref={media} className="at-flight-media absolute inset-0 overflow-hidden" style={{ x, y, scaleX: sx, scaleY: sy, borderRadius: radius, transformOrigin: '0 0' }}>
            <motion.div className="absolute inset-0" style={{ scaleX: ix, scaleY: iy }}>
              <video className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '42% 50%' }} autoPlay muted loop playsInline preload="auto" poster={atContent.openingPoster} aria-hidden="true" tabIndex={-1}>
                <source src={atContent.openingVideo} type="video/mp4" />
              </video>
              <motion.div className="absolute inset-0 bg-at-scrim" style={{ opacity: scrim }} />
            </motion.div>
          </motion.div>
          <motion.div className="relative z-10" style={{ opacity: textOpacity, y: textY }}>
            <MotionTitle as="h1" lines={["WE MAKE", "THINGS FEEL."]} className="at-hero-title max-w-5xl" delay={.75} />
            <p className="at-hero-sub mt-6 md:mt-8">Shaping stories through moving images.</p>
          </motion.div>
        </section>
      </div>
    </div>
    <motion.div ref={next} className="at-flight-next" style={{ '--k-reveal': reveal } as MotionStyle}>
      <AtKahani variant="green" animateEntrance={mode !== 'off'} />
    </motion.div>
    <div ref={spacer} className="at-flight-spacer" aria-hidden="true" />
  </div>;
}
