import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Image, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MotionTitle, PullStat, Reveal, SceneReveal, useAtReducedMotion } from './AtMotion';
import { atMarketingContent } from '@/data/at-marketing-content';
import { AtClients } from '@/components/at/AtClients';

const results = atMarketingContent.results;

function CountStat({ stat }: { stat: typeof results.headlineStats[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, amount: .5 });
  const reduced = useAtReducedMotion();
  const [display, setDisplay] = useState(stat.display);
  useEffect(() => {
    if (!visible || reduced) { setDisplay(stat.display); return; }
    const controls = animate(0, stat.value, { duration: 1.8, ease: 'easeOut', onUpdate: value => setDisplay(value.toLocaleString('en-US', { minimumFractionDigits: stat.decimals, maximumFractionDigits: stat.decimals }) + stat.suffix), onComplete: () => setDisplay(stat.display) });
    return () => controls.stop();
  }, [visible, reduced, stat]);
  return <div ref={ref} className="min-w-0 border-t border-at-line py-7" aria-label={`${stat.display} ${stat.label}`}>
    <span aria-hidden="true" className={`at-result-number block font-medium tabular-nums ${stat.accent ? 'text-at-acid' : ''}`}>{display}</span>
    <span aria-hidden="true" className="at-label mt-3 block text-at-muted">{stat.label}</span>
  </div>;
}

function CaseStudy({ account, index }: { account: typeof results.accounts[number]; index: number }) {
  const [expanded, setExpanded] = useState(false);
  return <SceneReveal className={index === 1 ? 'md:mt-24' : ''}>
    <article className="at-result-case group" data-expanded={expanded}>
      <div className="at-case-placeholder relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-at-product-stage" role="img" aria-label={`${account.type} — image or video placeholder`}>
        <span aria-hidden="true" className="at-case-frame absolute inset-8 border border-at-acid/40 transition-transform duration-700 group-hover:scale-90" />
        <Image className="size-10 text-at-acid" strokeWidth={1} />
        <span className="at-label absolute bottom-5 left-5 text-at-muted">{account.type} / Image or video pending</span>
        <span className="at-label absolute right-5 top-5 text-at-acid">0{index + 1}</span>
      </div>
      <div className="pt-6">
        <p className="at-label text-at-acid">{account.location} · {account.period}</p>
        <h3 className="mt-3 text-3xl">{account.name} <span className="block text-at-muted">{account.type}</span></h3>
        <div className="mt-7 grid grid-cols-3 gap-3 border-t border-at-line pt-5">{account.metrics.slice(0, 3).map(metric => <div key={metric.label} className="min-w-0"><span className="at-case-number block font-medium">{metric.value}</span><span className="at-label mt-2 block text-at-muted">{metric.label}</span></div>)}</div>
        <Button variant="ghost" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls={`account-details-${index}`} className="mt-4 h-auto w-full justify-between rounded-none border-b border-at-line px-0 py-4 text-at-muted hover:bg-transparent hover:text-at-acid"><span className="at-label">Campaign detail</span>{expanded ? <Minus className="size-4" /> : <Plus className="size-4" />}</Button>
        <div id={`account-details-${index}`} className="at-case-details grid grid-rows-[0fr] transition-[grid-template-rows] duration-500"><div className="overflow-hidden"><dl className="grid grid-cols-3 gap-3 py-5">{account.metrics.slice(3).map(metric => <div key={metric.label}><dt className="at-label text-at-muted">{metric.label}</dt><dd className="mt-2 text-xl">{metric.value}</dd></div>)}</dl></div></div>
      </div>
    </article>
  </SceneReveal>;
}

export function AtMarketingResults() {
  const reduced = useAtReducedMotion();
  const gallery = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; scroll: number } | null>(null);
  const moveGallery = (direction: number) => {
    const element = gallery.current;
    if (element) element.scrollBy({ left: direction * element.clientWidth * .75, behavior: reduced ? 'instant' : 'smooth' });
  };
  return <>
    <section id="marketing-numbers" className="at-scroll-section px-6 py-20 md:px-12 md:py-28">
      <span className="sr-only">{results.label}</span>
      <div className="grid grid-cols-2 gap-x-6 lg:grid-cols-4">{results.headlineStats.map(stat => <CountStat key={stat.label} stat={stat} />)}</div>
      <div className="at-results-bento mt-10 grid gap-3 md:grid-cols-4">{results.supporting.map((stat, index) => <Reveal key={stat.label} className={`at-result-tile flex min-w-0 flex-col justify-between p-6 ${stat.ring ? 'at-result-ring-tile md:col-span-2 md:row-span-2' : index === 3 ? 'md:col-span-2' : ''} ${[1, 4, 8, 11].includes(index) ? 'at-marketing-inverse' : 'bg-at-surface'}`}>
        {stat.ring ? <div className="relative mx-auto my-4 flex size-48 items-center justify-center"><svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90"><circle cx="50" cy="50" r="44" fill="none" className="stroke-at-line" strokeWidth="3" /><motion.circle cx="50" cy="50" r="44" fill="none" className="stroke-at-acid" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray="89.4 100" initial={false} whileInView={reduced ? {} : { pathLength: [0, 1] }} viewport={{ once: true }} transition={{ duration: 1.6 }} /></svg><span className="text-4xl font-medium">{stat.value}</span></div> : <span className="at-support-number font-medium">{stat.value}</span>}
        <span className="at-label mt-6 block text-at-muted">{stat.label}{stat.ring && <ArrowUpRight className="float-right size-5 text-at-acid" />}</span>
      </Reveal>)}</div>
      <p className="at-label mt-6 max-w-2xl text-at-muted">{results.footnote}</p>
    </section>
    <PullStat {...results.pullStat} />
    <section id="marketing-case-studies" className="at-scroll-section bg-at-surface px-6 py-20 md:px-12 md:py-28">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6"><MotionTitle lines={['Ideas in the wild.']} className="at-section-title" /><p className="at-label max-w-xs text-at-muted">{results.studiesNote}</p></div>
      <div className="grid gap-12 md:grid-cols-2">{results.accounts.map((account, index) => <CaseStudy key={account.name} account={account} index={index} />)}</div>
    </section>
    <AtClients theme="marketing" />
    <section id="marketing-audience" className="px-6 py-20 md:px-12 md:py-28">
      <MotionTitle lines={['The right people —', "most of whom didn’t", 'know you yet.']} className="at-section-title" />
      <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">{results.audience.map(item => <Reveal key={item.label} className="border-t border-at-line pt-6"><p className="text-2xl font-medium md:text-3xl">{item.value}</p><p className="at-label mt-2 text-at-muted">{item.label}</p>{item.segments.length > 0 && <div className="mt-5 flex h-2 overflow-hidden bg-at-line" aria-hidden="true">{item.segments.map((percentage, index) => <motion.span key={index} className={index === 0 ? 'bg-at-acid' : 'bg-at-paper'} style={{ width: `${percentage}%` }} initial={false} whileInView={reduced ? {} : { scaleX: [0, 1] }} viewport={{ once: true }} transition={{ duration: 1 }} />)}</div>}</Reveal>)}</div>
    </section>
    <section id="marketing-posters" className="overflow-hidden bg-at-surface py-20 md:py-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 px-6 md:px-12"><div><MotionTitle lines={['Built to stop', 'the scroll.']} className="at-section-title" /></div><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous posters" onClick={() => moveGallery(-1)} className="rounded-none"><ArrowLeft className="size-4" /></Button><Button variant="outline" size="icon" aria-label="Next posters" onClick={() => moveGallery(1)} className="rounded-none"><ArrowRight className="size-4" /></Button></div></div>
      <div ref={gallery} role="region" aria-label="Graphic posts and posters" tabIndex={0} className="at-poster-gallery flex gap-5 overflow-x-auto px-6 pb-6 md:px-12" onPointerDown={event => { if (event.pointerType !== 'mouse') return; drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={event => { if (drag.current) event.currentTarget.scrollLeft = drag.current.scroll - (event.clientX - drag.current.x); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        {results.posters.map((label, index) => <figure key={index} className="w-[78%] max-w-80 shrink-0 select-none md:w-[30%]"><div className={`relative flex aspect-[4/5] flex-col justify-between overflow-hidden p-7 ${index % 2 ? 'bg-at-ink' : 'at-marketing-inverse'}`} role="img" aria-label={`${label} — placeholder`}><span className="at-label text-at-acid">at. / Graphic design</span><Image className="size-12 self-center text-at-acid" strokeWidth={1} /><span className="text-3xl">{label}</span></div><figcaption className="at-label mt-4 text-at-muted">0{index + 1} / Artwork pending</figcaption></figure>)}
      </div>
    </section>
  </>;
}