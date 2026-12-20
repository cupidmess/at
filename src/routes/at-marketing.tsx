import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AtCursor, MotionTitle, Reveal, ScrollLogo, ScrollProgress, useAtReducedMotion } from '@/components/at/AtMotion';
import { AtOrb } from '@/components/at/AtOrb';
import { ScriptProvider, ScriptSwitcher } from '@/components/at/AtScript';
import { AtEnquiry } from '@/components/at/AtEnquiry';
import { AtProductPlayground } from '@/components/at/AtProductPlayground';
import { AtWebsiteSolutions } from '@/components/at/AtWebsiteSolutions';
import { AtMarketingResults } from '@/components/at/AtMarketingResults';
import { atMarketingContent as content } from '@/data/at-marketing-content';
import logo from '@/assets/at/marketing-logo.png';

export const Route = createFileRoute('/at-marketing')({
  head: () => ({
    meta: [
      { title: 'at. — Marketing & brand storytelling' },
      { name: 'description', content: 'The marketing side of at. Connecting brand stories, creative content and marketing solutions.' },
      { property: 'og:title', content: 'at. — Marketing & brand storytelling' },
      { property: 'og:description', content: 'Discover the other side of at.: marketing solutions with creative production at their heart.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'icon', href: '/at-marketing-favicon.png', type: 'image/png' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&family=Mukta:wght@700&display=swap' },
    ],
  }),
  component: MarketingPage,
});

function MarketingPage() {
  return <ScriptProvider><MarketingPageContent /></ScriptProvider>;
}

function MarketingPageContent() {
  const reduced = useAtReducedMotion();
  const [service, setService] = useState<number | null>(0);
  return <main className="at-site at-marketing overflow-x-clip" id="marketing-top">
    <ScrollProgress /><AtCursor /><AtOrb marketing />
    <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] bg-at-acid" initial={{ clipPath: 'circle(150% at 95% 25%)' }} animate={{ clipPath: 'circle(0% at 95% 25%)' }} transition={{ duration: reduced ? 0 : .85, ease: [.22, 1, .36, 1] }} />
    <header className="absolute inset-x-0 top-0 z-40 flex h-24 items-center justify-between border-b border-at-line px-6 md:px-12">
      <Link to="/at" className="at-label inline-flex items-center gap-3" aria-label="Back to at. production"><span className="size-2 rounded-full bg-at-acid" />at. / Production</Link>
      <div className="flex items-center gap-2 md:gap-7"><ScriptSwitcher /><a href="#marketing-contact" className="at-label inline-flex items-center gap-2">Let’s talk<ArrowUpRight className="size-4" /></a></div>
    </header>
    <section className="at-marketing-hero relative flex flex-col justify-end px-6 pb-9 pt-28 md:px-12">
      <ScrollLogo src={logo} alt="at. — white lettering and raspberry dot on blush pink" />
      <div className="relative">
        <MotionTitle as="h1" lines={['Marketing.']} className="at-marketing-heading" />
        <div className="mt-7 flex flex-wrap items-end justify-between gap-6 border-t border-at-line pt-5">
          <p className="max-w-md text-base leading-relaxed">{content.introduction}</p>
          <a href="#marketing-thinking" className="at-label flex items-center gap-3">Beyond the frame<ArrowDown className="size-4" /></a>
        </div>
      </div>
    </section>
    <section id="marketing-thinking" className="at-scroll-section bg-at-surface px-6 py-20 md:px-12 md:py-28">
      <MotionTitle lines={['Made to be seen.', 'Built to connect.']} className="at-section-title" />
      <Reveal className="mt-10 max-w-xl md:ml-auto"><p className="text-xl leading-relaxed">{content.about}</p></Reveal>
    </section>
    <AtMarketingResults />
    <AtProductPlayground />
    <section className="px-6 py-20 md:px-12 md:py-28">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6"><MotionTitle lines={['A brand.', 'A bigger picture.']} className="at-section-title" /><p className="at-label text-at-muted">Draft service areas<br />Details to be confirmed</p></div>
      {content.services.map((item, index) => <Reveal key={item.name}>
        <div className="border-t border-at-line">
          <Button variant="ghost" onClick={() => setService(service === index ? null : index)} aria-expanded={service === index} aria-controls={`marketing-service-${index}`} className="flex h-auto w-full justify-between gap-4 whitespace-normal rounded-none px-0 py-7 text-left hover:bg-transparent hover:text-at-acid">
            <span className="at-label text-at-muted">0{index + 1}</span><span className="flex-1 text-2xl font-normal md:text-4xl">{item.name}</span>{service === index ? <Minus className="size-5 shrink-0" /> : <Plus className="size-5 shrink-0" />}
          </Button>
          <AnimatePresence initial={false}>{service === index && <motion.div id={`marketing-service-${index}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : .4 }} className="overflow-hidden"><div className="grid gap-6 pb-8 pl-7 md:grid-cols-2 md:pl-9"><p className="max-w-lg text-lg leading-relaxed">{item.description}</p><ul className="at-label space-y-3 text-at-muted">{item.deliverables.map(line => <li key={line} className="flex items-center gap-3"><ArrowUpRight className="size-4 text-at-acid" />{line}</li>)}</ul></div></motion.div>}</AnimatePresence>
        </div>
      </Reveal>)}
    </section>
    <AtWebsiteSolutions />
    <section id="marketing-contact" className="at-marketing-inverse at-scroll-section px-6 py-20 md:px-12 md:py-28">
<MotionTitle lines={['Let’s make', 'your brand matter.']} className="at-section-title" />
      <div className="mt-12 grid gap-10 md:grid-cols-2"><p className="max-w-sm text-xl leading-relaxed">A new direction. A new audience. A story worth sharing.<br /><span className="text-at-muted">Start with what you have in mind.</span></p><AtEnquiry projectTypes={content.projectTypes} /></div>
    </section>
    <footer className="flex flex-wrap items-center justify-between gap-6 border-t border-at-line px-6 py-7 md:px-12"><span className="at-label">at. / Marketing</span><Link to="/at" className="at-label inline-flex items-center gap-3">Back to production<ArrowUpRight className="size-4" /></Link></footer>
  </main>;
}