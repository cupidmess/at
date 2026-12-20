import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { filterProjects, isPlaceholder, nextStillIndex, projects, workCopy, workFilters, type WorkFilter, type WorkProject } from '@/data/projects';
import { useAtReducedMotion } from '@/components/at/AtMotion';
import { AtCreatorCollabs } from '@/components/at/AtCreatorCollabs';

import { colourThumbnails, imageColour } from '@/data/at-image-layout';

const ease = [0.22, 1, 0.36, 1] as const;
const SPANS = [7, 5, 5, 7, 6, 6] as const;
const pad = (n: number) => String(n).padStart(2, '0');
const timecode = (ms: number) => { const f = Math.floor((ms / 1000) * 24); return `00:00:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`; };
const Value = ({ children }: { children: string }) => <span className={isPlaceholder(children) ? 'is-tbc' : ''}>{children}</span>;

/** The solid heading drains to outline on scroll, without decorative triangles. */
function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useAtReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start -0.25'] });
  const fill = useTransform(scrollYProgress, [0.25, 0.85], [1, 0]);
  return <div ref={ref} className="at-ow-mark" aria-hidden="true">
    <div className="at-ow-mark-inner">
      <span className="at-ow-word at-ow-word--line">{workCopy.wordmark}<i>.</i></span>
      <motion.span className="at-ow-word at-ow-word--fill" style={{ opacity: reduced ? .16 : fill }}>{workCopy.wordmark}<i>.</i></motion.span>
    </div>
  </div>;
}

function Tile({ project, span, reduced, onOpen }: { project: WorkProject; span: number; reduced: boolean; onOpen: () => void }) {
  const [hot, setHot] = useState(false);
  const [frame, setFrame] = useState(0);
  const [clock, setClock] = useState(0);
  const cycles = !project.previewVideo && project.stills.length > 1;
  useEffect(() => {
    if (!hot || reduced) { setFrame(0); setClock(0); return; }
    const start = performance.now();
    const tick = window.setInterval(() => setClock(performance.now() - start), 84);
    const flip = cycles ? window.setInterval(() => setFrame(f => (f + 1) % project.stills.length), 1100) : 0;
    return () => { window.clearInterval(tick); if (flip) window.clearInterval(flip); };
  }, [hot, reduced, cycles, project.stills.length]);
  const thumb = project.thumbnail;
  const imageFit = project.id === 'sixteen-sixty-four' || project.id === 'authentiq' || project.id === 'loreal-paris' ? { objectFit: 'cover' as const, objectPosition: 'center' } : undefined;
  const previewFit = project.id === 'loreal-paris' ? { objectFit: 'contain' as const, objectPosition: 'center' } : imageFit;
  const still = hot && frame > 0 ? project.stills[frame] : undefined;
  const previewing = Boolean(still || (hot && !reduced && project.previewVideo));
  return <motion.li layout className="at-ow-tile" data-span={span} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .96 }} transition={{ duration: .55, ease }}>
    <button type="button" className="at-ow-open" data-ow-open={project.id} data-hot={hot} aria-label={`${project.title}. Open project`} onClick={onOpen} onPointerEnter={e => { if (e.pointerType === 'mouse') setHot(true); }} onPointerMove={e => { if (e.pointerType === 'mouse' && !hot) setHot(true); }} onPointerLeave={() => setHot(false)}>
      <span className="at-ow-frame">
        <motion.span layoutId={`ow-media-${project.id}`} className="at-ow-media" style={{ backgroundColor: 'var(--color-at-ink)' }} transition={{ duration: .6, ease }}>
          {thumb ? <img style={{ ...imageFit, filter: previewing ? 'blur(20px) brightness(.65)' : 'none', transition: 'filter .35s ease' }} src={thumb.src} srcSet={thumb.srcSet} sizes="(min-width: 768px) 58vw, 100vw" width={thumb.width} height={thumb.height} alt="" loading="lazy" decoding="async" /> : <span className="at-ow-empty at-label">[Image to come]</span>}
          {still && <img style={previewFit} key={still.src} className="at-ow-still" src={still.src} srcSet={still.srcSet} sizes="(min-width: 768px) 58vw, 100vw" width={still.width} height={still.height} alt="" decoding="async" />}
          {hot && !reduced && project.previewVideo && <video className="at-ow-still" src={project.previewVideo} muted loop playsInline autoPlay preload="none" />}
        </motion.span>
        <span className="at-ow-rec" aria-hidden="true"><i />REC <b>{timecode(clock)}</b></span>
        <span className="at-ow-corners" aria-hidden="true"><i /><i /><i /><i /></span>
      </span>
      <span className="at-ow-cap">
        <span className="at-ow-name">{project.title}</span>
      </span>
    </button>
  </motion.li>;
}

function IndexList({ list, onOpen }: { list: WorkProject[]; onOpen: (id: string) => void }) {
  const [peek, setPeek] = useState<WorkProject | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 26 });
  const sy = useSpring(y, { stiffness: 260, damping: 26 });
  const still = peek?.thumbnail;
  return <>
    <ul className="at-ow-index" onPointerMove={e => { if (e.pointerType !== 'mouse') return; x.set(e.clientX); y.set(e.clientY); }} onPointerLeave={() => setPeek(null)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {list.map(project => <motion.li layout key={project.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .45, ease }}>
          <button type="button" className="at-ow-row" data-ow-open={project.id} aria-label={`${project.title}. Open project`} onClick={() => onOpen(project.id)} onPointerEnter={e => { if (e.pointerType === 'mouse') { if (!peek) { sx.jump(e.clientX); sy.jump(e.clientY); } x.set(e.clientX); y.set(e.clientY); setPeek(project); } }}>
            <span className="at-ow-row-title">{project.title}</span>
            <ArrowRight className="at-ow-row-arrow size-5" aria-hidden="true" />
          </button>
        </motion.li>)}
      </AnimatePresence>
    </ul>
    <AnimatePresence>
      {still && <motion.div key="peek" className="at-ow-peek" aria-hidden="true" style={{ x: sx, y: sy }} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }} transition={{ duration: .25 }}>
        <img key={still.src} className="at-ow-still" src={still.src} srcSet={still.srcSet} sizes="320px" alt="" decoding="async" />
      </motion.div>}
    </AnimatePresence>
  </>;
}

function ProjectView({ project, shared, onClose, onNext }: { project: WorkProject; shared: boolean; onClose: () => void; onNext: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number; top: number } | null>(null);
  const [active, setActive] = useState(0);
  useEffect(() => { setActive(0); root.current?.scrollTo({ top: 0 }); }, [project.id]);
  useEffect(() => {
    close.current?.focus();
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    const key = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => { html.style.overflow = previous; window.removeEventListener('keydown', key); };
  }, [onClose]);
  const trap = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !root.current) return;
    const items = Array.from(root.current.querySelectorAll<HTMLElement>('button, video, a[href]'));
    const first = items[0]; const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  const start = (event: TouchEvent) => { const t = event.touches[0]; if (t) touch.current = { x: t.clientX, y: t.clientY, top: root.current?.scrollTop ?? 0 }; };
  const end = (event: TouchEvent) => {
    const from = touch.current; const t = event.changedTouches[0]; touch.current = null;
    if (from && t && from.top <= 0 && t.clientY - from.y > 110 && Math.abs(t.clientX - from.x) < 80) onClose();
  };
  const gallery = useMemo(() => colourThumbnails(project.stills), [project.stills]);
  const still = gallery[active]?.item ?? project.thumbnail;
  const ratio = still ? still.width / still.height : 16 / 9;
  const index = projects.findIndex(p => p.id === project.id);
  const next = projects[(index + 1) % projects.length];
  return <motion.div ref={root} className="at-ow-view" role="dialog" aria-modal="true" aria-labelledby="at-ow-view-title" exit={{ opacity: 0 }} transition={{ duration: .3 }} onKeyDown={trap} onTouchStart={start} onTouchEnd={end}>
    <motion.div className="at-ow-view-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .35 }} />
    <div className="at-ow-view-bar">
      <span className="at-label">{project.number} / {String(projects.length).padStart(3, '0')}</span>
      <button ref={close} type="button" className="at-ow-close" aria-label="Close project" onClick={onClose}><X className="size-5" aria-hidden="true" /></button>
    </div>
    <div className="at-ow-stage">
      <motion.div key={project.id} {...(shared ? { layoutId: `ow-media-${project.id}` } : {})} className="at-ow-stage-media" style={{ ['--ar' as string]: ratio, backgroundColor: still ? imageColour(still).colour : undefined }} initial={shared ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .6, ease }}>
        {project.fullVideo
          ? <video src={project.fullVideo} {...(project.thumbnail ? { poster: project.thumbnail.src } : {})} controls playsInline preload="metadata" />
          : still ? <button type="button" className="at-ow-stage-next" aria-label="Next project image" disabled={project.stills.length < 2} onClick={() => setActive(i => nextStillIndex(i, project.stills.length))}><img key={still.src} src={still.src} srcSet={still.srcSet} sizes="100vw" width={still.width} height={still.height} alt={still.alt} decoding="async" /></button>
          : <span className="at-ow-empty at-label">[Image to come]</span>}
      </motion.div>
      {!project.fullVideo && <p className="at-label at-ow-note"><i aria-hidden="true" />{project.standIn ? '[Film to come] · Stand-in pictures, real stills to come' : '[Film to come] · Stills from the project'}</p>}
    </div>
    {!project.fullVideo && project.stills.length > 1 && <div className="at-ow-thumbs" role="group" aria-label="Project stills">
      {gallery.map(({ item, index: i }) => <button key={item.src} type="button" className="at-ow-thumb at-photo-box" style={{ backgroundColor: imageColour(item).colour, ['--at-photo' as string]: `url("${item.src}")` }} aria-pressed={active === i} aria-label={`Show still ${i + 1}`} onClick={() => setActive(i)}><img src={item.src} srcSet={item.srcSet} sizes="120px" width={item.width} height={item.height} alt="" loading="lazy" decoding="async" /></button>)}
    </div>}
    <motion.div key={`info-${project.id}`} className="at-ow-info" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .15, ease }}>
      <div>
        <p className="at-label at-ow-view-cats">{project.categories.join(' / ')}</p>
        <h2 id="at-ow-view-title" className="at-ow-view-title">{project.title}</h2>
        <p className="at-ow-desc">{project.description}</p>
      </div>
      <div>
        <dl className="at-ow-facts">
          <div><dt className="at-label">Client</dt><dd><Value>{project.client}</Value></dd></div>
          <div><dt className="at-label">Role</dt><dd><Value>{project.role}</Value></dd></div>
          <div><dt className="at-label">Year</dt><dd><Value>{project.year}</Value></dd></div>
        </dl>
        <p className="at-label at-ow-credits-head">Credits</p>
        <ul className="at-ow-credits">{project.credits.map(credit => <li key={`${credit.role}-${credit.name}`}><span className="at-label">{credit.role}</span><Value>{credit.name}</Value></li>)}</ul>
      </div>
      {next && <button type="button" className="at-ow-next" onClick={onNext}><span><span className="at-label">Next project</span><span className="at-ow-next-name">{next.title}</span></span><ArrowRight className="size-8" aria-hidden="true" /></button>}
    </motion.div>
  </motion.div>;
}

export function AtOurWork() {
  const reduced = useAtReducedMotion();
  const [filter, setFilter] = useState<WorkFilter>('All');
  const [view, setView] = useState<'grid' | 'index'>('grid');
  const [open, setOpen] = useState<{ id: string; origin: string } | null>(null);
  const list = useMemo(() => filterProjects(projects, filter), [filter]);
  const current = open ? projects.find(p => p.id === open.id) : undefined;
  const origin = useRef('');
  const show = (id: string) => { origin.current = id; setOpen({ id, origin: id }); };
  const hide = useMemo(() => () => {
    setOpen(null);
    window.setTimeout(() => document.querySelector<HTMLElement>(`[data-ow-open="${origin.current}"]`)?.focus({ preventScroll: true }), 0);
  }, []);
  const next = () => setOpen(state => { if (!state) return state; const i = projects.findIndex(p => p.id === state.id); const to = projects[(i + 1) % projects.length]; return to ? { ...state, id: to.id } : state; });

  return <MotionConfig reducedMotion="user">
    <section id="work" className={`at-scroll-section at-ow${filter === 'Creator Collabs' ? ' at-ow--collabs' : ''}`} aria-labelledby="at-ow-title">
      {filter !== 'Creator Collabs' && <>
        <Wordmark />
      </>}
      <h2 id="at-ow-title" className="sr-only">Our work</h2>
      <div className="at-ow-body">
        <LayoutGroup id="at-ow">
          <div className="at-ow-bar">
            {filter !== 'Creator Collabs' && <div className="at-ow-group">
              <div className="at-ow-switch" role="group" aria-label="View">
                {(['grid', 'index'] as const).map(mode => <button key={mode} type="button" className="at-ow-chip" aria-pressed={view === mode} onClick={() => setView(mode)}>{view === mode && <motion.span layoutId="ow-view-on" className="at-ow-chip-on" transition={{ duration: .35, ease }} />}<span>{mode}</span></button>)}
              </div>
            </div>}
            <div className="at-ow-filters" role="group" aria-label="Filter projects">
              {workFilters.map(item => <button key={item} type="button" className="at-ow-chip" aria-pressed={filter === item} onClick={() => setFilter(item)}>{filter === item && <motion.span layoutId="ow-filter-on" className="at-ow-chip-on" transition={{ duration: .35, ease }} />}<span>{item}<sup>{filterProjects(projects, item).length}</sup></span></button>)}
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {filter !== 'Creator Collabs' && (view === 'grid'
              ? <motion.ul key="grid" className="at-ow-grid" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .35, ease }}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {list.map((project, i) => <Tile key={project.id} project={project} span={SPANS[i % SPANS.length] ?? 6} reduced={reduced} onOpen={() => show(project.id)} />)}
                </AnimatePresence>
              </motion.ul>
              : <motion.div key="index" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .35, ease }}><IndexList list={list} onOpen={show} /></motion.div>)}
          </AnimatePresence>
          <AnimatePresence>
            {current && open && <ProjectView key="view" project={current} shared={view === 'grid' && current.id === open.origin} onClose={hide} onNext={next} />}
          </AnimatePresence>
        </LayoutGroup>
      </div>
      {filter === 'Creator Collabs' && <AtCreatorCollabs />}
    </section>
  </MotionConfig>;
}
