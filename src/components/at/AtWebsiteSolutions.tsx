import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { MotionTitle, Reveal, useAtReducedMotion } from './AtMotion';

const included = [
  { number: '01', title: 'Design & build', line: "A custom website shaped around your property's story." },
  { number: '02', title: 'Mobile-first', line: 'Built for the phone, where most guests discover you.' },
  { number: '03', title: 'Enquiry-ready', line: 'Clear paths to call, WhatsApp or book.' },
  { number: '04', title: 'Content that sells the stay', line: 'Photography, film and copy from our production team.' },
];

const steps = ['Discover', 'Design', 'Launch'];
const screens = ['Home', 'Stay', 'Dine & Pool'] as const;

/** Placeholder stage block used across the mock screens. */
function MockStage({ label, className = '' }: { label: string; className?: string }) {
  return <div className={`at-product-stage relative ${className}`}>
    <span className="at-label absolute bottom-2 left-3 text-at-marketing-muted">[{label} — placeholder]</span>
  </div>;
}

/** Placeholder resort site shown inside both mockups; the screen prop switches the page. */
function MockSite({ screen, compact = false }: { screen: (typeof screens)[number]; compact?: boolean }) {
  return <div className="bg-at-surface text-at-marketing-ink" aria-hidden="true">
    <div className="flex items-center justify-between border-b border-at-line px-4 py-2.5">
      <span className="at-label">resort.</span>
      {!compact && <span className={`at-label hidden sm:inline ${screen === 'Home' ? 'text-at-acid' : 'text-at-marketing-muted'}`}>Stay · Dine · Pool</span>}
      <span className="at-label bg-at-acid px-2 py-1 text-at-blush">Enquire</span>
    </div>
    {screen === 'Home' && <>
      <div className="flex flex-col items-start gap-3 px-4 py-5">
        <span className="at-label text-at-acid">A hidden retreat</span>
        <span className="font-at-display text-lg leading-tight md:text-xl">Unforgettable moments,<br />minutes from Badlapur.</span>
        <span className="at-label border border-at-line px-3 py-1.5">Explore the stay</span>
      </div>
      <MockStage label="Resort website" className="aspect-[16/8] w-full" />
      <div className="grid grid-cols-3 gap-2 px-4 py-4">
        {[0, 1, 2].map(index => <div key={index} className="at-product-stage flex aspect-[4/5] flex-col justify-between p-2">
          <span className="at-label text-at-marketing-muted">0{index + 1}</span>
          {!compact && <span className="at-label text-at-marketing-muted">Room</span>}
        </div>)}
      </div>
    </>}
    {screen === 'Stay' && <div className="flex flex-col gap-3 px-4 py-5">
      <span className="at-label text-at-acid">The stay</span>
      <span className="font-at-display text-lg leading-tight md:text-xl">Rooms &amp; cottages</span>
      {['Deluxe', 'Superior', 'Cottage'].map((room, index) => <div key={room} className="flex items-center gap-3 border-b border-at-line pb-3">
        <div className="at-product-stage h-12 w-16 shrink-0" aria-hidden="true" />
        <span className="flex-1 text-sm">{room}</span>
        <span className="at-label text-at-marketing-muted">[Rate]</span>
        <span className="at-label border border-at-line px-2 py-1">View</span>
        <span className="sr-only">{index + 1}</span>
      </div>)}
      {!compact && <span className="at-label text-at-marketing-muted">Weekday &amp; weekend tariffs shown per package</span>}
    </div>}
    {screen === 'Dine & Pool' && <div className="flex flex-col gap-3 px-4 py-5">
      <span className="at-label text-at-acid">Slow afternoons</span>
      <span className="font-at-display text-lg leading-tight md:text-xl">Dine · Pool · Turf</span>
      <MockStage label="Pool" className="aspect-[16/7] w-full" />
      <div className="grid grid-cols-2 gap-3">
        <MockStage label="Turf" className="aspect-[4/3]" />
        <MockStage label="Dining" className="aspect-[4/3]" />
      </div>
    </div>}
    {!compact && <div className="space-y-2 px-4 pb-6">
      <div className="h-2 w-3/4 bg-at-line" />
      <div className="h-2 w-1/2 bg-at-line" />
      <div className="h-2 w-2/3 bg-at-line" />
    </div>}
  </div>;
}

export function AtWebsiteSolutions() {
  const reduced = useAtReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<(typeof screens)[number]>('Home');
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], ['-42px', '42px']);
  const phoneDrift = useTransform(scrollYProgress, [0, 1], ['-16px', '16px']);
  const advance = () => setScreen(current => screens[(screens.indexOf(current) + 1) % screens.length]);

  return <section id="marketing-websites" className="at-scroll-section px-6 py-20 md:px-12 md:py-28">
    <MotionTitle lines={['Your stay, online.', 'Before they arrive.']} className="at-section-title" />
    <Reveal className="mt-10 max-w-xl md:ml-auto"><p className="text-xl leading-relaxed">We design and build websites for hotels, resorts and stays — made to show the experience, not just the rooms, and to turn visitors into enquiries.</p></Reveal>

    <Reveal className="mt-14">
      <div ref={stage} className="relative mx-auto max-w-4xl">
        <div role="button" tabIndex={0} aria-label={`Show the ${screens[(screens.indexOf(screen) + 1) % screens.length]} placeholder screen`} onClick={advance} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); advance(); } }} className="relative hidden cursor-pointer overflow-hidden rounded-xl border border-at-line bg-at-surface shadow-xl outline-none transition-colors focus-visible:border-at-acid md:block">
          <div className="flex items-center gap-2 border-b border-at-line px-4 py-3">
            <span className="size-2.5 rounded-full bg-at-acid" /><span className="size-2.5 rounded-full bg-at-line" /><span className="size-2.5 rounded-full bg-at-line" />
            <span className="at-label ml-3 rounded-full border border-at-line px-3 py-1 text-at-marketing-muted">resort.example</span>
          </div>
          <div className="h-[420px] overflow-hidden"><motion.div style={reduced ? undefined : { y: drift }}><AnimatePresence mode="wait" initial={false}><motion.div key={screen} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .3 }}><MockSite screen={screen} /></motion.div></AnimatePresence></motion.div></div>
        </div>
        <div role="button" tabIndex={0} aria-label={`Show the ${screens[(screens.indexOf(screen) + 1) % screens.length]} placeholder screen on the phone mock-up`} onClick={advance} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); advance(); } }} className="mx-auto w-56 cursor-pointer overflow-hidden rounded-[2rem] border border-at-line bg-at-surface p-2 shadow-xl outline-none transition-colors focus-visible:border-at-acid md:absolute md:-bottom-16 md:-right-4 md:mx-0 md:w-52 md:rotate-3">
          <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-at-line" />
          <div className="h-[380px] overflow-hidden rounded-[1.6rem]"><motion.div style={reduced ? undefined : { y: phoneDrift }}><AnimatePresence mode="wait" initial={false}><motion.div key={screen} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .3 }}><MockSite screen={screen} compact /></motion.div></AnimatePresence></motion.div></div>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 md:mt-8">
        {screens.map((label, index) => <button key={label} type="button" onClick={() => setScreen(label)} aria-pressed={screen === label} className={`at-label border px-3 py-1.5 transition-colors duration-300 ${screen === label ? 'border-at-acid text-at-acid' : 'border-at-line text-at-marketing-muted hover:text-at-acid'}`}>0{index + 1} · {label}</button>)}
      </div>
      <p className="at-label mt-3 text-center text-at-marketing-muted">Placeholder screens — click the mock-up or a tab to switch</p>
    </Reveal>

    <div className="mt-24 grid gap-3 sm:grid-cols-2 md:mt-28">
      {included.map(item => <Reveal key={item.number} className="group bg-at-surface p-7 transition-colors duration-500 hover:bg-at-marketing-ink">
        <span className="at-label text-at-acid">{item.number}</span>
        <h3 className="mt-4 text-2xl font-medium transition-colors duration-500 group-hover:text-at-ink">{item.title}</h3>
        <p className="at-label mt-3 leading-relaxed text-at-marketing-muted transition-colors duration-500 group-hover:text-at-ink">{item.line}</p>
      </Reveal>)}
    </div>

    <Reveal className="mt-20">
      <p className="at-label mb-8 text-at-marketing-muted">How it works</p>
      <ol className="flex flex-col items-start gap-5 md:flex-row md:items-center">
        {steps.map((step, index) => <li key={step} className="flex flex-col items-start gap-5 md:flex-row md:items-center">
          <span className="flex items-baseline gap-3"><span className="at-label text-at-acid">0{index + 1}</span><span className="text-3xl font-medium md:text-4xl">{step}</span></span>
          {index < 2 && <span aria-hidden="true" className="flex items-center gap-3 md:mx-8">
            <span className="size-1.5 rounded-full bg-at-acid" />
            <ArrowDown className="size-5 text-at-acid md:hidden" />
            <ArrowRight className="hidden size-5 text-at-acid md:block" />
            <span className="hidden h-px w-24 bg-at-line md:block" />
          </span>}
        </li>)}
      </ol>
    </Reveal>

    <Reveal className="mt-16">
      <a href="#marketing-contact" className="at-label inline-flex items-center gap-3 bg-at-acid px-7 py-4 text-at-blush transition-transform duration-300 hover:-translate-y-0.5">Plan your website<ArrowUpRight className="size-4" /></a>
    </Reveal>
  </section>;
}
