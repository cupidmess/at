import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useAnimate } from 'framer-motion';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import type Matter from 'matter-js';
import { faqAskSchema, faqCopy, faqs, isDraftAnswer, type FaqColour } from '@/data/faqs';
import { sendFaqQuestion } from '@/lib/api/faq.functions';
import { useAtReducedMotion } from '@/components/at/AtMotion';

type Pill = { id: string; question: string; tone: FaqColour | 'ask' };
const ASK = 'ask';
const tilts = [-7, 5, -3, 8, -6, 4, -9, 6, -4, 7, -5, 3];
const ease = [.22, 1, .36, 1] as const;

// Where the open card has to start (or end) so that it sits exactly on its pill.
function overPill(card: HTMLElement, pill: HTMLElement) {
  const c = card.getBoundingClientRect();
  const p = pill.getBoundingClientRect();
  return {
    x: p.left + p.width / 2 - (c.left + c.width / 2),
    y: p.top + p.height / 2 - (c.top + c.height / 2),
    scaleX: pill.offsetWidth / card.offsetWidth,
    scaleY: pill.offsetHeight / card.offsetHeight,
    rotate: Number(pill.dataset['angle'] ?? pill.dataset['tilt'] ?? 0),
  };
}

export function AtFaq() {
  const reduced = useAtReducedMotion();
  const send = useServerFn(sendFaqQuestion);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const physics = useRef<{ sync: () => void } | null>(null);
  const seenRef = useRef(false);
  const visible = useRef(false);
  const paused = useRef(false);
  const moved = useRef(false);
  const closing = useRef(false);
  const previous = useRef<string | null>(null);
  const turn = useRef(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [card, animate] = useAnimate<HTMLDivElement>();
  const [hydrated, setHydrated] = useState(false);
  const [phone, setPhone] = useState(false);
  const [seen, setSeen] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [sentPills, setSentPills] = useState<Pill[]>([]);
  const [draft, setDraft] = useState('');
  const [trap, setTrap] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const touch = useRef<{ x: number; y: number } | null>(null);

  const pills: Pill[] = [...faqs.map(item => ({ id: item.id, question: item.question, tone: item.colour })), ...sentPills, { id: ASK, question: faqCopy.askPill, tone: ASK }];
  const current = pills.find(pill => pill.id === open);
  const faqIndex = faqs.findIndex(item => item.id === open);
  const answer = faqIndex >= 0 ? faqs[faqIndex]?.answer ?? '' : faqCopy.pending;
  const pillOf = (id: string) => stage.current?.querySelector<HTMLElement>(`[data-pill="${id}"]`) ?? null;
  const wantPhysics = hydrated && !phone && !reduced;

  useEffect(() => {
    setHydrated(true);
    const narrow = window.matchMedia('(max-width: 767px)');
    const pick = () => setPhone(narrow.matches);
    pick();
    narrow.addEventListener('change', pick);
    const node = section.current;
    const watcher = new IntersectionObserver(entries => {
      for (const entry of entries) {
        visible.current = entry.isIntersecting;
        if (entry.isIntersecting && entry.intersectionRatio >= .25 && !seenRef.current) { seenRef.current = true; setSeen(true); physics.current?.sync(); }
      }
    }, { threshold: [0, .25] });
    if (node) watcher.observe(node);
    return () => { narrow.removeEventListener('change', pick); watcher.disconnect(); };
  }, []);

  // Desktop only: the pills become physical bodies that drop, pile up and can be flicked around.
  useEffect(() => {
    const root = stage.current;
    if (!wantPhysics || !root) return;
    let dead = false;
    let undo = () => {};
    void (async () => {
      const mod = await import('matter-js');
      const M: typeof Matter = mod.default ?? mod;
      await document.fonts.ready;
      if (dead) return;
      root.dataset['mode'] = 'physics';
      const engine = M.Engine.create({ enableSleeping: true });
      engine.gravity.y = 1.15;
      const bodies = new Map<HTMLElement, { body: Matter.Body; w: number; h: number }>();
      const queued = new Set<HTMLElement>();
      const timers = new Set<ReturnType<typeof setTimeout>>();
      let walls: Matter.Body[] = [];
      const arena = () => {
        const w = root.clientWidth;
        const h = root.clientHeight;
        const span = Math.min(w, 900);
        return { w, h, left: (w - span) / 2, right: (w + span) / 2 };
      };
      const buildWalls = () => {
        if (walls.length) M.Composite.remove(engine.world, walls);
        const a = arena();
        const t = 240;
        const fixed = { isStatic: true };
        walls = [
          M.Bodies.rectangle(a.w / 2, a.h + t / 2 - 8, a.w * 3, t, fixed),
          M.Bodies.rectangle(a.left - t / 2, a.h / 2 - 500, t, a.h + 2000, fixed),
          M.Bodies.rectangle(a.right + t / 2, a.h / 2 - 500, t, a.h + 2000, fixed),
          M.Bodies.rectangle(a.w / 2, -1100, a.w * 3, t, fixed),
        ];
        M.Composite.add(engine.world, walls);
      };
      const drop = (el: HTMLElement) => {
        queued.delete(el);
        if (dead || bodies.has(el) || !el.isConnected) return;
        const a = arena();
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const room = Math.max(0, a.right - a.left - w);
        const body = M.Bodies.rectangle(a.left + w / 2 + Math.random() * room, -h - 60, w, h, {
          chamfer: { radius: h / 2 - 1 }, restitution: .34, friction: .8, frictionStatic: 1.2, frictionAir: .02,
          angle: (Math.random() * 50 - 25) * Math.PI / 180,
        });
        M.Body.setAngularVelocity(body, (Math.random() - .5) * .06);
        M.Composite.add(engine.world, body);
        bodies.set(el, { body, w, h });
        el.dataset['live'] = '';
      };
      const sync = () => {
        if (!seenRef.current) return;
        let order = 0;
        root.querySelectorAll<HTMLElement>('[data-pill]').forEach(el => {
          if (bodies.has(el) || queued.has(el)) return;
          queued.add(el);
          const timer = setTimeout(() => { timers.delete(timer); drop(el); }, order++ * 150);
          timers.add(timer);
        });
      };
      buildWalls();

      let raf = 0;
      let last = performance.now();
      let bank = 0;
      const step = 1000 / 60;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const gap = Math.min(now - last, 50);
        last = now;
        if (!visible.current || paused.current) return;
        bank += gap;
        while (bank >= step) { M.Engine.update(engine, step); bank -= step; }
        bodies.forEach(({ body, w, h }, el) => {
          // A capsule looks the same upside down, so keep its words the right way up.
          let deg = ((body.angle * 180 / Math.PI) % 360 + 540) % 360 - 180;
          if (deg > 90) deg -= 180; else if (deg < -90) deg += 180;
          el.style.transform = `translate3d(${body.position.x - w / 2}px, ${body.position.y - h / 2}px, 0) rotate(${deg}deg)`;
          el.style.setProperty('--a', `${deg}deg`);
          el.dataset['angle'] = deg.toFixed(2);
        });
      };
      raf = requestAnimationFrame(frame);

      let drag: { link: Matter.Constraint; x: number; y: number } | null = null;
      const point = (event: PointerEvent) => { const box = root.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
      const down = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || paused.current) return;
        const el = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-pill]');
        const held = el ? bodies.get(el) : undefined;
        if (!held) return;
        const at = point(event);
        const link = M.Constraint.create({ pointA: at, bodyB: held.body, pointB: { x: at.x - held.body.position.x, y: at.y - held.body.position.y }, length: 0, stiffness: .16, damping: .12 });
        M.Composite.add(engine.world, link);
        bodies.forEach(item => M.Sleeping.set(item.body, false));
        drag = { link, x: event.clientX, y: event.clientY };
        moved.current = false;
      };
      const move = (event: PointerEvent) => {
        if (!drag) return;
        drag.link.pointA = point(event);
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) { moved.current = true; root.dataset['dragging'] = ''; }
      };
      const up = () => {
        if (!drag) return;
        M.Composite.remove(engine.world, drag.link);
        drag = null;
        delete root.dataset['dragging'];
        setTimeout(() => { moved.current = false; }, 0);
      };
      root.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      const sizer = new ResizeObserver(() => {
        buildWalls();
        const a = arena();
        bodies.forEach(({ body, w }) => {
          M.Sleeping.set(body, false);
          const x = Math.min(Math.max(body.position.x, a.left + Math.min(w, a.right - a.left) / 2), a.right - Math.min(w, a.right - a.left) / 2);
          M.Body.setPosition(body, { x, y: Math.min(body.position.y, a.h - 40) });
        });
      });
      sizer.observe(root);
      physics.current = { sync };
      sync();
      undo = () => {
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
        sizer.disconnect();
        root.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        M.Engine.clear(engine);
        physics.current = null;
        delete root.dataset['mode'];
        delete root.dataset['dragging'];
        root.querySelectorAll<HTMLElement>('[data-pill]').forEach(el => { el.style.transform = ''; el.style.removeProperty('--a'); delete el.dataset['live']; delete el.dataset['angle']; });
      };
    })();
    return () => { dead = true; undo(); };
  }, [wantPhysics]);

  useEffect(() => { physics.current?.sync(); }, [sentPills.length]);
  useEffect(() => { paused.current = open !== null; }, [open]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4500); return () => clearTimeout(timer); }, [toast]);

  // The pill morphs into the card on opening; moving between questions flips the card instead.
  useLayoutEffect(() => {
    const was = previous.current;
    previous.current = open;
    const el = card.current;
    if (!open || !el) return;
    if (!reduced) {
      const pill = was === null ? pillOf(open) : null;
      if (pill) {
        const from = overPill(el, pill);
        void animate(el, { x: [from.x, 0], y: [from.y, 0], scaleX: [from.scaleX, 1], scaleY: [from.scaleY, 1], rotate: [from.rotate, 0] }, { type: 'spring', stiffness: 210, damping: 24 });
      } else if (was !== null) {
        void animate(el, { rotateY: [turn.current * 90, 0] }, { duration: .38, ease });
      }
    }
    (open === ASK ? input.current : heading.current)?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function close() {
    if (!open || closing.current) return;
    closing.current = true;
    const pill = pillOf(open);
    const el = card.current;
    setLeaving(true);
    if (el && pill && !reduced) await animate(el, overPill(el, pill), { duration: .32, ease });
    setOpen(null);
    setLeaving(false);
    setError('');
    closing.current = false;
    requestAnimationFrame(() => pill?.focus({ preventScroll: true }));
  }
  function go(direction: number) {
    if (faqIndex < 0) return;
    turn.current = direction;
    const next = faqs[(faqIndex + direction + faqs.length) % faqs.length];
    if (next) setOpen(next.id);
  }
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); void close(); }
      const typing = event.target instanceof HTMLTextAreaElement;
      if (!typing && event.key === 'ArrowRight') go(1);
      if (!typing && event.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reduced]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const parsed = faqAskSchema.safeParse({ question: draft, trap });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Type your question first.'); return; }
    setBusy(true);
    setError('');
    try {
      const result = await send({ data: parsed.data });
      if (!result.ok) { setError(result.message); return; }
      setSentPills(list => [...list, { id: `sent-${list.length + 1}`, question: parsed.data.question, tone: 'pink' }]);
      setDraft('');
      setToast(faqCopy.sent);
      await close();
    } catch {
      setError('That did not send. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const words = answer.split(' ');
  return <section ref={section} id="faq" className="at-faq at-scroll-section" aria-labelledby="faq-title" data-armed={hydrated ? '' : undefined} data-seen={seen ? '' : undefined}>
    <div ref={stage} className="at-faq-stage" data-open={open ? '' : undefined}>
      <div className="at-faq-head"><motion.h2 id="faq-title" className="at-faq-title" initial={false} animate={reduced || !hydrated ? {} : seen ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }} transition={{ duration: .9, ease }}>
        <span>{faqCopy.title[0]}</span><em>{faqCopy.title[1]}</em>
      </motion.h2></div>

      <ul className="at-faq-pile" aria-label="Questions">
        {pills.map((pill, index) => <li key={pill.id} className="at-faq-item" style={{ '--r': `${tilts[index % tilts.length] ?? 0}deg`, '--i': index } as React.CSSProperties}>
          <button type="button" className="at-faq-pill" data-pill={pill.id} data-tone={pill.tone} data-tilt={tilts[index % tilts.length] ?? 0} data-hidden={open === pill.id ? '' : undefined} tabIndex={open ? -1 : 0} aria-haspopup="dialog" onClick={() => { if (!moved.current && !open) setOpen(pill.id); }}>
            <span className="at-faq-pill-in">{pill.question}</span>
          </button>
        </li>)}
      </ul>

      {open && current && <div className="at-faq-answer" role="dialog" aria-label={current.id === ASK ? faqCopy.askPill : current.question} onClick={event => { if (event.target === event.currentTarget) void close(); }} onTouchStart={event => { const t = event.touches[0]; touch.current = t ? { x: t.clientX, y: t.clientY } : null; }} onTouchEnd={event => { const t = event.changedTouches[0]; const from = touch.current; touch.current = null; if (!t || !from) return; const dx = t.clientX - from.x; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(t.clientY - from.y) * 1.5) go(dx < 0 ? 1 : -1); }}>
        <motion.div className="at-faq-top" initial={{ opacity: 0 }} animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: .25 }}>
          <button type="button" className="at-faq-back" onClick={() => void close()}><ArrowLeft aria-hidden="true" />{faqCopy.back}</button>
        </motion.div>

        <div className="at-faq-card-wrap">
          <div ref={card} className="at-faq-card" data-tone={current.tone}>
            <motion.span className="at-faq-card-tint" aria-hidden="true" initial={{ opacity: reduced ? 0 : 1 }} animate={{ opacity: leaving && !reduced ? 1 : 0 }} transition={{ duration: .3 }} />
            <motion.div key={current.id} className="at-faq-card-in" initial={{ opacity: 0 }} animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: leaving ? .12 : .3, delay: leaving ? 0 : .12 }}>
              {current.id === ASK ? <form onSubmit={submit} noValidate>
                <label className="sr-only" htmlFor="faq-ask">Your question</label>
                <textarea ref={input} id="faq-ask" className="at-faq-input" rows={3} value={draft} onChange={event => { setDraft(event.target.value.replace(/\n/g, ' ')); setError(''); }} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder={faqCopy.askPlaceholder} maxLength={200} autoComplete="off" aria-invalid={Boolean(error)} aria-describedby={error ? 'faq-ask-error' : undefined} />
                <input className="at-faq-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={event => setTrap(event.target.value)} name="website" />
                {error && <p id="faq-ask-error" role="alert" className="at-faq-error">{error}</p>}
                <button type="submit" className="at-faq-reply" disabled={busy}><span>{busy ? 'Sending…' : faqCopy.reply}</span><ChevronRight aria-hidden="true" /></button>
              </form> : <>
                <h3 ref={heading} tabIndex={-1} className="at-faq-question">{current.question}</h3>
                <div className="at-faq-reply" aria-hidden="true"><span>{faqCopy.reply}</span><ChevronRight /></div>
              </>}
            </motion.div>
          </div>
        </div>

        {current.id !== ASK && <motion.div key={`a-${current.id}`} className="at-faq-body" initial={{ opacity: 0 }} animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: .2 }}>
          <motion.span className="at-faq-tag" initial={reduced ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 15, delay: reduced ? 0 : .28 }}>{faqCopy.answerTag}</motion.span>
          <p className="at-faq-text" data-draft={isDraftAnswer(answer) ? '' : undefined}>
            <span className="sr-only">{answer}</span>
            <span aria-hidden="true">{reduced ? <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .4 }}>{answer}</motion.span> : words.map((word, index) => <motion.span key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .05, delay: .5 + index * .025 }}>{word}{' '}</motion.span>)}</span>
          </p>
        </motion.div>}

        {faqIndex >= 0 && <motion.div className="at-faq-nav" initial={{ opacity: 0 }} animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: .25 }}>
          <button type="button" aria-label="Previous question" onClick={() => go(-1)}><ArrowLeft aria-hidden="true" /></button>
          <span className="at-faq-dots" role="img" aria-label={`Question ${faqIndex + 1} of ${faqs.length}`}>{faqs.map((item, index) => <i key={item.id} data-on={index === faqIndex ? '' : undefined} />)}</span>
          <button type="button" aria-label="Next question" onClick={() => go(1)}><ArrowRight aria-hidden="true" /></button>
        </motion.div>}
      </div>}
    </div>

    <AnimatePresence>{toast && <motion.p className="at-faq-toast" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}>{toast}</motion.p>}</AnimatePresence>

    <div className="sr-only">
      <h3>All questions and answers</h3>
      <dl>{faqs.map(item => <div key={item.id}><dt>{item.question}</dt><dd>{item.answer}</dd></div>)}</dl>
    </div>
  </section>;
}
