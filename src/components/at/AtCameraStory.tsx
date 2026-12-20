import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useAtReducedMotion } from '@/components/at/AtMotion';

const CHAPTERS = [
  { word: 'Frame', title: ['First,', 'frame it.'], body: 'Before anything rolls, the camera finds its place. Every story starts with a decision about where to look.' },
  { word: 'Focus', title: ['Then,', 'find focus.'], body: 'The ring turns, the aperture breathes. What matters sharpens. Everything else falls softly away.' },
  { word: 'Roll', title: ['Quiet.', 'Rolling.'], body: 'The reel spins, the red light burns. For a few seconds the whole world holds still for one take.' },
  { word: 'Cut', title: ['Cut.', 'Print it.'], body: 'And then you step through the lens, into the image itself. This is where we take you.' },
];

function ApertureBlade({ index, blade }: { index: number; blade: MotionValue<number> }) {
  const rotate = useTransform(blade, b => index * (360 / 7) + b);
  return <motion.line x1={500} y1={265} x2={500} y2={207} stroke="currentColor" strokeWidth={3} className="text-at-acid" style={{ rotate, originX: '500px', originY: '265px' }} />;
}

/** Scroll-scrubbed cinema camera story: pinned stage, four chapters, ends by flying through the lens. */
export function AtCameraStory({ image }: { image: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useAtReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const [step, setStep] = useState(0);
  const [tc, setTc] = useState('00:00:00:00');
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setStep(Math.min(3, Math.floor(v * 4)));
    const f = Math.floor(Math.max(0, v - 0.5) * 2 * 24 * 12);
    setTc(`00:00:${String(Math.floor(f / 24)).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`);
  });

  const camX = useTransform(p, [0, 0.2], ['40vw', '0vw']);
  const camRot = useTransform(p, [0, 0.2, 0.5], [-18, 0, 0]);
  const camScale = useTransform(p, [0, 0.75, 0.95], [0.9, 1, 9]);
  const camOpacity = useTransform(p, [0.9, 0.97], [1, 0]);
  const ring = useTransform(p, [0.2, 0.5], [0, 300]);
  const blade = useTransform(p, [0.2, 0.4, 0.55], [0, 32, 10]);
  const reel = useTransform(p, [0.45, 0.8], [0, 1440]);
  const rec = useTransform(p, [0.48, 0.52], [0, 1]);
  const reveal = useTransform(p, [0.82, 1], ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)']);
  const revealScale = useTransform(p, [0.82, 1], [1.4, 1]);
  const barH = useTransform(p, [0.5, 0.6, 0.9, 1], ['0vh', '9vh', '9vh', '0vh']);

  if (reduced) {
    return <section className="px-6 py-24 md:px-12" aria-label="How a frame is made">
      <div className="grid gap-10 md:grid-cols-4">{CHAPTERS.map((c, i) => <div key={c.word}><p className="at-label text-at-acid">0{i + 1} / {c.word}</p><h3 className="mt-4 text-3xl">{c.title.join(' ')}</h3><p className="mt-3 text-at-muted">{c.body}</p></div>)}</div>
    </section>;
  }

  return <section ref={ref} className="relative h-[520vh]" aria-label="How a frame is made">
    <div className="sticky top-0 h-screen overflow-hidden">
      {/* letterbox bars */}
      <motion.div style={{ height: barH }} className="absolute inset-x-0 top-0 z-30 bg-at-ink" />
      <motion.div style={{ height: barH }} className="absolute inset-x-0 bottom-0 z-30 bg-at-ink" />

      {/* chapter copy */}
      <div className="absolute left-6 top-1/2 z-20 w-[min(26rem,80vw)] -translate-y-1/2 md:left-12">
        {CHAPTERS.map((c, i) => <motion.div key={c.word} className="absolute inset-x-0 top-1/2 -translate-y-1/2"
          initial={false} animate={{ opacity: step === i ? 1 : 0, y: step === i ? '-50%' : step > i ? '-80%' : '-20%', filter: step === i ? 'blur(0px)' : 'blur(8px)' }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <p className="at-label mb-5 text-at-acid">0{i + 1} / {c.word}</p>
          <h3 className="text-5xl leading-[0.95] md:text-7xl">{c.title[0]}<br /><span className="text-at-acid">{c.title[1]}</span></h3>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-at-muted">{c.body}</p>
        </motion.div>)}
      </div>

      {/* step rail */}
      <div className="absolute bottom-10 left-6 z-40 flex items-end gap-6 md:left-12">
        <p className="at-label"><span className="text-3xl text-at-paper">0{step + 1}</span><span className="text-at-muted"> / 04</span></p>
        <ol className="hidden gap-4 md:flex">{CHAPTERS.map((c, i) => <li key={c.word} className={`at-label transition-colors ${i <= step ? 'text-at-acid' : 'text-at-muted'}`}>{c.word}</li>)}</ol>
      </div>
      <p className="at-label absolute bottom-10 right-6 z-40 tabular-nums text-at-muted md:right-12"><motion.span style={{ opacity: rec }} className="mr-2 inline-block size-2 animate-pulse rounded-full bg-at-acid" />TC {tc}</p>

      {/* the camera */}
      <motion.div style={{ x: camX, rotate: camRot, scale: camScale, opacity: camOpacity }} className="absolute right-[-10vw] top-1/2 w-[min(46rem,95vw)] -translate-y-1/2 md:right-[4vw]">
        <svg viewBox="0 0 600 420" className="w-full" aria-hidden="true">
          {/* reels */}
          {[150, 300].map((cx) => <motion.g key={cx} style={{ rotate: reel, originX: `${cx}px`, originY: '95px' }}>
            <circle cx={cx} cy={95} r={78} fill="none" stroke="currentColor" strokeWidth={2} className="text-at-paper" />
            <circle cx={cx} cy={95} r={14} className="fill-at-acid" />
            {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={cx + Math.cos((a * Math.PI) / 180) * 44} cy={95 + Math.sin((a * Math.PI) / 180) * 44} r={16} fill="none" stroke="currentColor" className="text-at-paper/60" strokeWidth={2} />)}
          </motion.g>)}
          {/* body */}
          <rect x={70} y={170} width={330} height={190} rx={6} fill="none" stroke="currentColor" strokeWidth={2} className="text-at-paper" />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={95 + i * 14} y1={330} x2={95 + i * 14} y2={345} stroke="currentColor" className="text-at-paper/40" strokeWidth={2} />)}
          <motion.circle cx={370} cy={195} r={8} className="fill-at-acid" style={{ opacity: rec }} />
          <text x={90} y={205} className="fill-at-muted" style={{ font: '12px IBM Plex Mono, monospace', letterSpacing: 3 }}>AT. CINE / 35</text>
          {/* matte box + lens */}
          <path d="M400 210 L440 220 L440 310 L400 320 Z" fill="none" stroke="currentColor" strokeWidth={2} className="text-at-paper" />
          <motion.g style={{ rotate: ring, originX: '500px', originY: '265px' }}>
            <circle cx={500} cy={265} r={78} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="3 7" className="text-at-paper" />
          </motion.g>
          <circle cx={500} cy={265} r={62} fill="none" stroke="currentColor" strokeWidth={2} className="text-at-paper" />
          {/* aperture blades */}
          {Array.from({ length: 7 }, (_, i) => <ApertureBlade key={i} index={i} blade={blade} />)}
          <circle cx={500} cy={265} r={18} className="fill-at-ink" stroke="currentColor" strokeWidth={2} />
          {/* tripod */}
          <path d="M235 360 L170 415 M235 360 L235 418 M235 360 L300 415" stroke="currentColor" strokeWidth={2} className="text-at-paper/50" />
        </svg>
      </motion.div>

      {/* through the lens */}
      <motion.div style={{ clipPath: reveal }} className="absolute inset-0 z-10">
        <motion.img src={image} alt="Sample frame seen through the lens" style={{ scale: revealScale }} className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-at-ink/40" />
        <p className="at-label absolute right-6 top-1/2 text-at-paper md:right-12">[ Through the lens ]</p>
      </motion.div>
    </div>
  </section>;
}
