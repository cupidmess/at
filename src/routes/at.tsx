import { colourThumbnails, imageColour } from '@/data/at-image-layout';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { atCovers, atGalleries, atOpeningAuthentiqStills, atOpeningPechuStill, atOpeningSaanjhStills, type AtStill } from '@/data/at-gallery';
import { atContent } from '@/data/at-content';
import { AtContactBook } from '@/components/at/AtContactBook';
import { AtCursor, Magnetic, SceneReveal, ClosingFrame, MotionTitle, ParallaxMedia, Reveal, ScrollProgress, Tilt, useAtReducedMotion } from '@/components/at/AtMotion';
import atLogo from '@/assets/at/at-logo.png';
import { AtOrb } from '@/components/at/AtOrb';
import { AtClients } from '@/components/at/AtClients';
import { AtHeroFlight } from '@/components/at/AtHeroFlight';
import { AtWorkGrid } from '@/components/at/AtWorkGrid';
import { AtOurWork } from '@/components/at/AtOurWork';
import { AtViewfinder } from '@/components/at/AtViewfinder';
import { AtRecognition } from '@/components/at/AtRecognition';
import { AtFaq } from '@/components/at/AtFaq';
import { faqStructuredData } from '@/data/faqs';

export const Route = createFileRoute('/at')({
  head: () => {
    const faqData = faqStructuredData();
    return {
    meta: [
      { title: 'at. — Independent creative production' },
      { name: 'description', content: 'An independent creative production company shaping stories through film, imagery and moving images. Independent by nature.' },
      { property: 'og:title', content: 'at. — We make things feel.' },
      { property: 'og:description', content: 'Film, imagery and visual storytelling. Explore the creative world of at.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'theme-color', content: '#000000' },
    ],
    links: [
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anton&family=Cormorant+Garamond:wght@300;400;500&family=Manrope:wght@400;500;600;700;800&family=Montserrat:wght@400;800;900&family=Kalam:wght@400;700&family=Gotu&family=Yatra+One&family=Rozha+One&family=IBM+Plex+Mono:wght@400;500&display=swap' },
      { rel: 'icon', href: '/at-favicon.png', type: 'image/png' },
    ],
    // FAQ data for search engines; empty until at least one answer is no longer a placeholder.
    scripts: faqData ? [{ type: 'application/ld+json', children: JSON.stringify(faqData) }] : [],
    };
  },
  component: AtPortfolioPage,
});

const navigation = ['Work', 'Credits', 'Gallery', 'Brands', 'Contact'];
// Opening slideshow: one wide still per look, chosen from the project galleries.
const heroSlides: AtStill[] = [atOpeningSaanjhStills[1], atOpeningAuthentiqStills[0], atOpeningPechuStill, atOpeningSaanjhStills[2], atOpeningAuthentiqStills[1]].filter((slide): slide is AtStill => Boolean(slide));

function AtPortfolioPage() {
  const reduced = useAtReducedMotion();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [project, setProject] = useState<number | null>(null);
  const [intro, setIntro] = useState(true);
  const [year, setYear] = useState(2026);
  const selected = project === null ? undefined : atContent.projects[project];
  const gallery = colourThumbnails(selected ? atGalleries[selected.title] ?? [] : []).map(entry => entry.item);
  const [still, setStill] = useState(0);
  useEffect(() => { setStill(0); }, [project]);
  const activeStill = gallery[still];

  useEffect(() => {
    setYear(new Date().getFullYear());
    const timer = setTimeout(() => setIntro(false), reduced ? 0 : 1050);
    const scroll = () => setScrolled(window.scrollY > 60);
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-20% 0px -60% 0px' });
    navigation.forEach(item => { const element = document.getElementById(item.toLowerCase()); if (element) observer.observe(element); });
    return () => { clearTimeout(timer); window.removeEventListener('scroll', scroll); observer.disconnect(); };
  }, [reduced]);

  function nextProject(direction: number) {
    setProject(previous => previous === null ? 0 : (previous + direction + atContent.projects.length) % atContent.projects.length);
  }

  return <main className="at-site overflow-x-clip" id="at-top">
    <ScrollProgress />
    <AtCursor />
    <AtOrb />
    <AnimatePresence>{intro && <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-at-ink" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: reduced ? 0 : .9, ease: [.22, 1, .36, 1] }}><motion.img src={atLogo} alt="at." className="h-[50px] w-auto md:h-[75px]" initial={{ scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reduced ? 0 : .65 }} /></motion.div>}</AnimatePresence>

    <header className={`fixed inset-x-0 top-0 z-40 flex h-24 items-center justify-between px-6 transition-colors duration-500 md:px-12 ${scrolled ? 'border-b border-at-line bg-at-ink' : 'text-at-paper'}`}>
      <a href="#at-top" aria-label="at. home"><img src={atLogo} alt="at." className="h-9 w-auto" /></a>
      <div className="flex items-center gap-1 md:gap-7"><nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">{navigation.map(item => <a key={item} href={`#${item.toLowerCase()}`} aria-current={active === item.toLowerCase() ? 'location' : undefined} className="at-label at-nav-link">{item}</a>)}<a href="#contact" aria-label="Start a project" className="ml-4 flex h-10 w-10 items-center justify-center rounded-full border border-at-line transition-colors hover:bg-at-acid hover:text-at-ink"><ArrowUpRight className="size-5" /></a></nav>
      <Button variant="ghost" size="icon" aria-label="Open navigation" className="md:hidden" onClick={() => setMenu(true)}><Menu /></Button></div>
    </header>

    <Dialog open={menu} onOpenChange={setMenu}><DialogContent className="at-dialog h-[100svh] max-w-none border-0 p-8"><DialogTitle><img src={atLogo} alt="at." className="h-12 w-auto" /></DialogTitle><DialogDescription className="sr-only">Main navigation</DialogDescription><nav className="flex flex-col justify-center gap-8" aria-label="Mobile navigation">{navigation.map(item => <a className="at-mobile-nav-link text-5xl uppercase hover:text-at-acid" href={`#${item.toLowerCase()}`} key={item} onClick={() => setMenu(false)}>{item}<ArrowUpRight className="ml-4 inline size-8" /></a>)}</nav><span className="at-label self-end text-at-muted">Independent by nature.</span></DialogContent></Dialog>

    <AtHeroFlight slides={heroSlides} />

    <AtOurWork />

    <AtRecognition />

    <AtViewfinder grid={<AtWorkGrid onWatch={setProject} />} brands={<AtClients theme="production" />} />

    <AtFaq />

    <AtContactBook />

    <footer className="flex flex-wrap items-center justify-between gap-8 border-t border-at-line px-6 py-8 md:px-12"><div className="flex items-center gap-8"><a href="#at-top" aria-label="at. back to top"><img src={atLogo} alt="at." className="h-9 w-auto" /></a><span className="at-label text-at-muted">Independent by nature.</span></div><span className="at-label text-at-muted">© {year} at.</span><a href="#at-top" className="at-label flex items-center gap-4">Back to top<ArrowUp className="size-4 text-at-acid" /></a></footer>

    <Dialog open={project !== null} onOpenChange={open => { if (!open) setProject(null); }}><DialogContent className="at-dialog max-h-[92svh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-none border-at-line p-0">{selected && <>{activeStill ? <button type="button" className="block w-full bg-at-ink" aria-label="Next project image" disabled={gallery.length < 2} onClick={() => setStill(i => (i + 1) % gallery.length)}><img key={activeStill.src} src={activeStill.src} srcSet={activeStill.srcSet} sizes="(min-width: 1024px) 1024px, 100vw" width={activeStill.width} height={activeStill.height} alt={activeStill.alt} loading="eager" fetchPriority="high" decoding="async" className="mx-auto block h-auto max-h-[70svh] w-full object-contain" /></button> : selected.image ? <img src={selected.image} alt={selected.title} width={1536} height={1024} className="max-h-[52svh] w-full object-contain" /> : <div className="at-label flex h-[40svh] items-center justify-center bg-at-surface text-at-muted">[Image to come]</div>}<div className="p-6 md:p-10"><DialogTitle className="text-3xl md:text-5xl">{selected.title}</DialogTitle><DialogDescription className="mt-5 max-w-xl text-base leading-relaxed text-at-muted">{selected.description}</DialogDescription><div className="at-label mt-8 flex flex-wrap gap-8 border-y border-at-line py-5"><span>{selected.category}</span><span>{selected.year}</span><span>{selected.format}</span></div>{gallery.length > 1 && <div className="mt-8 flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-5 md:overflow-visible" aria-label="Project stills">{gallery.map((item, i) => <button key={item.src} type="button" style={{ backgroundColor: imageColour(item).colour, ['--at-photo' as string]: `url("${item.src}")` }} onClick={() => setStill(i)} aria-label={`Show still ${i + 1}`} aria-pressed={still === i} className={`at-photo-box group relative aspect-video w-36 shrink-0 overflow-hidden border md:w-auto ${still === i ? 'border-at-acid' : 'border-at-line opacity-70 hover:opacity-100'}`}><img src={item.src} srcSet={item.srcSet} sizes="(min-width: 768px) 200px, 144px" alt={item.alt} loading="lazy" decoding="async" width={item.width} height={item.height} className="h-full w-full object-contain" /></button>)}</div>}<div className="mt-6 flex justify-between"><Magnetic><Button variant="ghost" onClick={() => nextProject(-1)}><ArrowLeft />Previous project</Button></Magnetic><Magnetic><Button variant="ghost" onClick={() => nextProject(1)}>Next project<ArrowRight /></Button></Magnetic></div></div></>}</DialogContent></Dialog>
  </main>;
}