import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useMotionValue, useMotionValueEvent, type MotionValue } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1] as const;

/** Original idle viewfinder, with position-only springs and no hover/press modes. */
export function AtCursor() {
  const reduced = useAtReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const dotX = useSpring(x, { stiffness: 1000, damping: 60 });
  const dotY = useSpring(y, { stiffness: 1000, damping: 60 });
  const frameX = useSpring(x, { stiffness: 170, damping: 16 });
  const frameY = useSpring(y, { stiffness: 170, damping: 16 });

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const hide = () => {
      setEnabled(false);
      document.documentElement.classList.remove('at-cursor-on');
    };
    const move = (event: PointerEvent) => {
      if (reduced || !media.matches || event.pointerType === 'touch') { hide(); return; }
      x.set(event.clientX);
      y.set(event.clientY);
      setEnabled(true);
      document.documentElement.classList.add('at-cursor-on');
    };
    const change = () => { if (!media.matches || reduced) hide(); };
    hide();
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    media.addEventListener('change', change);
    return () => {
      document.documentElement.classList.remove('at-cursor-on');
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      media.removeEventListener('change', change);
    };
  }, [reduced, x, y]);

  if (!enabled || reduced) return null;
  return <div aria-hidden="true" data-testid="at-cursor" className="at-viewfinder-cursor pointer-events-none fixed inset-0 z-[200]">
    <motion.div className="absolute left-0 top-0" style={{ x: frameX, y: frameY }}>
      <div className="at-cursor-frame -translate-x-1/2 -translate-y-1/2">
        <div className="at-cursor-brackets absolute">
          <span className="at-cursor-corner absolute left-0 top-0 border-l border-t" />
          <span className="at-cursor-corner absolute right-0 top-0 border-r border-t" />
          <span className="at-cursor-corner absolute bottom-0 left-0 border-b border-l" />
          <span className="at-cursor-corner absolute bottom-0 right-0 border-b border-r" />
        </div>
      </div>
    </motion.div>
    <motion.div className="absolute left-0 top-0" style={{ x: dotX, y: dotY }}>
      <span className="block size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-at-acid" />
    </motion.div>
  </div>;
}

export function useAtReducedMotion() {
  const preference = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated && Boolean(preference);
}

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useAtReducedMotion();
  return <motion.div className={className} initial={{ y: 0 }} whileInView={reduced ? {} : { y: [48, 0], opacity: [0.35, 1] }} viewport={{ once: true, amount: .12 }} transition={{ duration: 1.1, delay, ease }}>{children}</motion.div>;
}

export function MotionTitle({ lines, className = '', as = 'h2', delay = 0 }: { lines: string[]; className?: string; as?: 'h1' | 'h2'; delay?: number }) {
  const reduced = useAtReducedMotion();
  const Tag = as;
  return <Tag className={className} aria-label={lines.join(' ')}>{lines.map((line, index) => <span key={line} className="at-title-mask block" aria-hidden="true"><motion.span className="block" initial={{ y: 0 }} whileInView={reduced ? {} : { y: ['110%', '0%'], rotate: [3, 0] }} viewport={{ once: true, amount: .35 }} transition={{ duration: 1.2, delay: delay + index * .13, ease }}>{line.split(/(FEEL\.|GOOD STORY\.|MIND\?)/).map((part, i) => <span key={i} className={/^(FEEL\.|GOOD STORY\.|MIND\?)$/.test(part) ? 'text-at-acid' : undefined}>{part}</span>)}</motion.span></span>)}</Tag>;
}

const scrambleGlyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\<>*#%&@$';
const accentTokens = ['FEEL.', 'GOOD STORY.', 'MIND?'];

function accentFlags(line: string) {
  const flags: boolean[] = new Array(line.length).fill(false);
  accentTokens.forEach(token => {
    const at = line.indexOf(token);
    if (at >= 0) for (let i = at; i < at + token.length; i += 1) flags[i] = true;
  });
  return flags;
}

/** Headline that decodes itself: letters shuffle through random glyphs and settle left to right on hover. */
export function ScrambleTitle({ lines, className = '', as = 'h1', delay = 0 }: { lines: string[]; className?: string; as?: 'h1' | 'h2'; delay?: number }) {
  const reduced = useAtReducedMotion();
  const Tag = as;
  const [shown, setShown] = useState<string[]>(lines);
  const timer = useRef<number | null>(null);

  function decode() {
    if (reduced) return;
    if (timer.current !== null) window.clearInterval(timer.current);
    let step = 0;
    const settle = 0.45;
    const longest = Math.max(...lines.map(line => line.length));
    timer.current = window.setInterval(() => {
      step += 1;
      const settled = step * settle;
      setShown(lines.map(line => line.split('').map((char, index) => {
        if (char === ' ') return ' ';
        if (index < settled) return char;
        return scrambleGlyphs[Math.floor(Math.random() * scrambleGlyphs.length)] ?? 'A';
      }).join('')));
      if (settled >= longest) {
        if (timer.current !== null) window.clearInterval(timer.current);
        timer.current = null;
        setShown(lines);
      }
    }, 34);
  }

  useEffect(() => () => { if (timer.current !== null) window.clearInterval(timer.current); }, []);

  return <Tag className={className} aria-label={lines.join(' ')} onPointerEnter={decode}>{lines.map((line, index) => <span key={line} className="at-title-mask block" aria-hidden="true"><motion.span className="block" initial={{ y: 0 }} whileInView={reduced ? {} : { y: ['110%', '0%'], rotate: [3, 0] }} viewport={{ once: true, amount: .35 }} transition={{ duration: 1.2, delay: delay + index * .13, ease }}>{(shown[index] ?? line).split('').map((char, i) => <span key={i} className={accentFlags(line)[i] ? 'text-at-acid' : undefined}>{char === ' ' ? '\u00A0' : char}</span>)}</motion.span></span>)}</Tag>;
}

function DodgeLetter({ char, accent, pointerX, pointerY, reduced }: { char: string; accent: boolean; pointerX: MotionValue<number>; pointerY: MotionValue<number>; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, { stiffness: 280, damping: 19 });
  const y = useSpring(targetY, { stiffness: 280, damping: 19 });
  const rotate = useTransform(x, [-36, 36], [-7, 7]);
  useMotionValueEvent(pointerX, 'change', px => {
    const element = ref.current;
    if (!element || reduced) return;
    const box = element.getBoundingClientRect();
    const dx = box.left + box.width / 2 - x.get() - px;
    const dy = box.top + box.height / 2 - y.get() - pointerY.get();
    const distance = Math.hypot(dx, dy);
    const force = Math.max(0, 1 - distance / 125) * 36;
    targetX.set(distance > 0 ? dx / distance * force : 0);
    targetY.set(distance > 0 ? dy / distance * force : -force);
  });
  return <motion.span ref={ref} className={`inline-block ${accent ? 'text-at-acid' : ''}`} style={reduced ? undefined : { x, y, rotate }}>{char === ' ' ? '\u00A0' : char}</motion.span>;
}

/** Letters dodge a nearby mouse pointer, then spring back without changing their layout slots. */
export function DodgeTitle({ lines, className = '', as = 'h1', delay = 0 }: { lines: string[]; className?: string; as?: 'h1' | 'h2'; delay?: number }) {
  const reduced = useAtReducedMotion();
  const Tag = as;
  const pointerX = useMotionValue(-10000);
  const pointerY = useMotionValue(-10000);
  function reset() { pointerY.set(-10000); pointerX.set(-10000); }
  useEffect(() => { if (reduced) reset(); }, [reduced]);
  return <Tag className={className} aria-label={lines.join(' ')} onPointerMove={event => {
    if (reduced || event.pointerType !== 'mouse') return;
    pointerY.set(event.clientY);
    pointerX.set(event.clientX);
  }} onPointerLeave={reset}>
    {lines.map((line, index) => <span key={line} className="block" aria-hidden="true"><motion.span className="block" initial={{ y: 0 }} whileInView={reduced ? {} : { y: [48, 0] }} viewport={{ once: true, amount: .35 }} transition={{ duration: 1.2, delay: delay + index * .13, ease }}>{line.split(' ').map((word, wordIndex) => <span key={wordIndex}>{wordIndex > 0 && ' '}<span className="inline-block whitespace-nowrap">{word.split('').map((char, i) => <DodgeLetter key={i} char={char} accent={accentTokens.includes(word)} pointerX={pointerX} pointerY={pointerY} reduced={reduced} />)}</span></span>)}</motion.span></span>)}
  </Tag>;
}

export function ParallaxMedia({ children, className = '', hero = false }: { children: ReactNode; className?: string; hero?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useAtReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // Max 1.05 scale so stills never soften; travel kept within the overscan.
  const y = useTransform(scrollYProgress, [0, 1], ['-2%', '2%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1.05]);
  return <div ref={ref} className={`overflow-hidden ${className}`}><motion.div className="h-full w-full" style={reduced ? undefined : { y, scale }}>{children}</motion.div></div>;
}

export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useAtReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 150, damping: 18 });
  const springY = useSpring(rotateY, { stiffness: 150, damping: 18 });
  return <motion.div className={className} style={reduced ? undefined : { rotateX: springX, rotateY: springY, transformPerspective: 900 }} onPointerMove={event => {
    if (reduced || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - .5) * 10);
    rotateX.set(-((event.clientY - box.top) / box.height - .5) * 10);
  }} onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}>{children}</motion.div>;
}

/** A hero logo that follows the scroll into a compact, interactive corner mark. */
export function ScrollLogo({ src, alt }: { src: string; alt: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const reduced = useAtReducedMotion();
  const [layout, setLayout] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const { scrollY } = useScroll();
  useEffect(() => {
    const element = slot.current;
    if (!element) return;
    const measure = () => {
      const box = element.getBoundingClientRect();
      setLayout({ left: box.left, top: box.top + window.scrollY, width: box.width, height: box.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  const progress = useTransform(() => Math.min(1, Math.max(0, scrollY.get() / Math.max(300, (layout?.height ?? 500) * 1.1))));
  const width = useTransform(() => (layout?.width ?? 0) * (1 - progress.get()) + 96 * progress.get());
  const height = useTransform(() => (layout?.height ?? 0) * (1 - progress.get()) + 68 * progress.get());
  const left = useTransform(() => (layout?.left ?? 0) * (1 - progress.get()) + 16 * progress.get());
  const top = useTransform(() => ((layout?.top ?? 80) - scrollY.get()) * (1 - progress.get()) + 16 * progress.get());
  return <div ref={slot} className="absolute inset-x-0 top-24 mx-auto h-[34%] max-w-md px-6 md:max-w-lg">
    {layout && !reduced && <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-30 h-24 border-b border-at-line bg-at-ink" style={{ opacity: progress }} />}
    {(!layout || reduced) && <Tilt className="h-full w-full"><a href="#marketing-top" aria-label="at. logo — back to top" className="block h-full w-full"><img src={src} alt={alt} className="h-full w-full object-contain" fetchPriority="high" /></a></Tilt>}
    {layout && !reduced && <motion.div className="pointer-events-none fixed z-40" style={{ left, top, width, height }}>
      <Tilt className="h-full w-full"><motion.a href="#marketing-top" aria-label="at. logo — back to top" title="Back to top" className="pointer-events-auto block h-full w-full focus-visible:outline-2 focus-visible:outline-at-acid" whileHover={{ scale: 1.06 }} whileTap={{ scale: .94 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }}><img src={src} alt={alt} className="h-full w-full object-contain" fetchPriority="high" draggable={false} /></motion.a></Tilt>
    </motion.div>}
  </div>;
}

export function Magnetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useAtReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 16 });
  const springY = useSpring(y, { stiffness: 180, damping: 16 });
  return <motion.div className={className} style={reduced ? undefined : { x: springX, y: springY }} onPointerMove={event => {
    if (reduced || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * .16);
    y.set((event.clientY - box.top - box.height / 2) * .16);
  }} onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.div>;
}

function PullStatWord({ word, index, count, progress }: { word: string; index: number; count: number; progress: MotionValue<number> }) {
  const start = .12 + index / count * .64;
  const opacity = useTransform(progress, [start, start + .1], [0, 1]);
  return <motion.span className="at-pull-word inline-block" style={{ opacity }}>{word}</motion.span>;
}

/** Desktop scroll-scrubbed statement, with full-height static mobile and reduced-motion alternatives. */
export function PullStat({ value, line }: { value: string; line: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useAtReducedMotion();
  const words = line.split(' ');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return <section ref={ref} id="marketing-pull-stat" className="at-pull-stat border-y border-at-line" aria-label={`${value} ${line}`} data-reduced={reduced}>
    <div className="at-pull-stage flex flex-col items-center justify-center gap-6 px-6 py-24 text-center md:px-12" aria-hidden="true">
      <span className="at-pull-number font-medium leading-none text-at-acid">{value}</span>
      <p className="at-pull-copy flex max-w-3xl flex-wrap justify-center gap-x-3 gap-y-1 text-2xl leading-snug md:text-4xl">
        {words.map((word, index) => reduced ? <span key={index}>{word}</span> : <PullStatWord key={index} word={word} index={index} count={words.length} progress={scrollYProgress} />)}
      </p>
    </div>
  </section>;
}

export function ScrollProgress() {
  const reduced = useAtReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  if (reduced) return null;
  return <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-at-acid" style={{ scaleX }} />;
}

export function SceneReveal({ children, className = '', direction = 1, delay = 0 }: { children: ReactNode; className?: string; direction?: number; delay?: number }) {
  const reduced = useAtReducedMotion();
  return <motion.div className={`relative ${className}`} initial={false}
    whileInView={reduced ? {} : { clipPath: ['inset(0 0 95% 0)', 'inset(0 0 0% 0)'], y: [70 * direction, 0], rotate: [3 * direction, 0] }}
    viewport={{ once: true, amount: .18 }} transition={{ duration: 1.25, delay, ease }}>
    {children}
  </motion.div>;
}

/** Scroll-scrubbed viewfinder closing shot; content and links remain static for reduced motion. */
export function ClosingFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useAtReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });
  const scale = useTransform(p, [0, 1], [.72, 1]);
  const rotate = useTransform(p, [0, 1], [-90, 0]);
  const spread = useTransform(p, [0, 1], ['12%', '0%']);
  return <div ref={ref} className="at-closing-frame relative py-10 md:py-16">
    <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={reduced ? undefined : { inset: spread }}>
      {['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map(corner => <span key={corner} className={`absolute size-7 border-at-acid md:size-12 ${corner}`} />)}
    </motion.div>
    <div className="relative px-5 md:px-10">{children}</div>
    <div className="mt-8 flex justify-end pr-6 md:pr-10"><Magnetic><motion.a href="#at-enquiry" aria-label="Start a project enquiry" className="group flex size-20 items-center justify-center rounded-full border border-at-acid text-at-acid transition-colors hover:bg-at-acid hover:text-at-paper md:size-28" style={reduced ? undefined : { scale, rotate }} whileHover={reduced ? {} : { rotate: 45 }} whileTap={reduced ? {} : { scale: .9 }}><ArrowUpRight className="size-10 md:size-14" /></motion.a></Magnetic></div>
  </div>;
}