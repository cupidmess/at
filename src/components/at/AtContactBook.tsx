import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, ArrowRight, Paperclip, Plus, Volume2, VolumeX, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAtReducedMotion } from '@/components/at/AtMotion';
import logo from '@/assets/at/at-logo.png';
import { atContactSchema, attachmentSchema, contactTypes, contactBudgets, contactMonths, referenceLimit, validReferenceBytes, type AtContactInput } from '@/data/at-contact';
import { sendAtContact } from '@/lib/api/at-contact.functions';

type Fields = Omit<AtContactInput, 'attachment' | 'trap' | 'company'>;
const initial: Fields = { name: '', projectType: 'Film', idea: '', budget: 'Not decided yet', month: 'Flexible', email: '', phone: '', details: '', referenceUrl: '' };

export function AtContactBook() {
  const reduced = useAtReducedMotion();
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(false);
  const [fields, setFields] = useState<Fields>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [more, setMore] = useState(false);
  const [references, setReferences] = useState(false);
  const [attachment, setAttachment] = useState<AtContactInput['attachment']>();
  const [fileError, setFileError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState('');
  const section = useRef<HTMLElement>(null);
  const firstInput = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const send = useServerFn(sendAtContact);

  function play(kind: 'paper' | 'clack') {
    if (!sound) return;
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      void context.resume();
      const length = kind === 'paper' ? .28 : .07;
      const buffer = context.createBuffer(1, context.sampleRate * length, context.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * (1 - i / channel.length);
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      filter.type = 'lowpass'; filter.frequency.value = kind === 'paper' ? 1400 : 3500;
      gain.gain.value = .09;
      source.buffer = buffer; source.connect(filter); filter.connect(gain); gain.connect(context.destination); source.start();
    } catch { /* Sound is optional and never blocks a conversation. */ }
  }
  useEffect(() => () => { void audio.current?.close(); }, []);
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => firstInput.current?.focus({ preventScroll: true }), reduced ? 400 : 1100);
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) close(); };
    window.addEventListener('keydown', escape);
    return () => { clearTimeout(timer); window.removeEventListener('keydown', escape); };
  }, [open, busy, reduced]);
  useEffect(() => { if (sent) confirmation.current?.focus({ preventScroll: true }); }, [sent]);

  function show() {
    setOpen(true); play('paper');
    section.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  }
  function close() {
    setOpen(false); setSent(false); setMessage(''); play('paper');
    setTimeout(() => section.current?.querySelector<HTMLElement>('[data-book-open]')?.focus({ preventScroll: true }), reduced ? 400 : 1100);
  }
  async function attach(file: File | undefined) {
    setFileError(''); setAttachment(undefined);
    if (!file) return;
    if (file.size > referenceLimit) { setFileError('Choose an image or PDF under 2 MB.'); return; }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!validReferenceBytes(bytes, file.type)) { setFileError('Choose a JPG, PNG, WebP image or PDF.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = typeof reader.result === 'string' ? reader.result.split(',')[1] : undefined;
      const parsed = attachmentSchema.safeParse({ name: file.name, type: file.type, base64 });
      if (parsed.success) setAttachment(parsed.data); else setFileError('Please check the file name and try again.');
    };
    reader.onerror = () => setFileError('That reference could not be opened. Please try again.');
    reader.readAsDataURL(file);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const trap = String(new FormData(event.currentTarget).get('website') || '');
    const parsed = atContactSchema.safeParse({ ...fields, ...(attachment ? { attachment } : {}), trap });
    if (!parsed.success) {
      const next: Partial<Record<keyof Fields, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Fields;
        if (key in fields && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const key = Object.keys(next)[0];
      if (key) section.current?.querySelector<HTMLElement>(`[name="${key}"]`)?.focus();
      return;
    }
    if (fileError) return;
    setErrors({}); setMessage(''); setBusy(true); play('clack');
    try {
      const result = await send({ data: parsed.data });
      if (result.ok) { setSent(true); setFields(initial); setAttachment(undefined); }
      else setMessage(result.message);
    } catch { setMessage('That take did not save. Please try again — your words are still here.'); }
    finally { setBusy(false); }
  }
  function blank(key: keyof Fields, label: string, options?: readonly string[], suffix = '') {
    const common = {
      id: `at-contact-${key}`, name: key, value: fields[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setFields(previous => ({ ...previous, [key]: event.target.value })); setErrors(previous => ({ ...previous, [key]: undefined })); },
      'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `at-error-${key}` : undefined,
    };
    return <span className={`at-book-blank${suffix ? ' at-book-blank--stop' : ''}`} style={{ '--blank-ch': Math.min(34, Math.max(label.length, fields[key].length + 1)) } as CSSProperties}>
      <label htmlFor={common.id} className="sr-only">{label}</label>
      {options ? <select {...common}>{options.map(value => <option key={value}>{value}</option>)}</select> : <input {...common} ref={key === 'name' ? firstInput : undefined} placeholder={label} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} maxLength={key === 'idea' ? 300 : key === 'email' ? 255 : key === 'phone' ? 30 : 100} autoComplete={key === 'name' ? 'name' : key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'off'} />}
      {suffix && <span className="at-book-punctuation">{suffix}</span>}
      {errors[key] && <span id={`at-error-${key}`} className="at-book-error" role="alert">{errors[key]}</span>}
    </span>;
  }
  function traceFront(event: React.PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType !== 'mouse') return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty('--book-mx', `${x * 100}%`);
    card.style.setProperty('--book-my', `${y * 100}%`);
  }
  const words = (text: string) => text.split(' ').map((word, index) => <motion.span key={`${word}-${index}`} variants={{ hidden: { opacity: 0, y: reduced ? 0 : 14 }, visible: { opacity: 1, y: 0, transition: { delay: reduced ? 0 : index * .12, duration: .4 } } }}>{word}{' '}</motion.span>);

  return <section ref={section} id="contact" className="at-book at-scroll-section" aria-label="Contact at. — The last page">
    <div className="at-book-tools"><Button variant="ghost" size="icon" aria-label={sound ? 'Mute page sounds' : 'Enable page sounds'} aria-pressed={sound} onClick={() => setSound(!sound)} title={sound ? 'Mute page sounds' : 'Enable page sounds'}>{sound ? <Volume2 /> : <VolumeX />}</Button></div>
    <AnimatePresence mode="wait" initial={false}>
      {!open ? <motion.div key="spread" className="at-book-spread" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, rotateY: reduced ? 0 : -75 }} transition={{ duration: reduced ? .15 : .45, ease: 'easeInOut' }}>
        <motion.article
          className="at-book-page at-book-front"
          data-book-open
          role="button"
          tabIndex={0}
          aria-label="Turn the page to start a project enquiry"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: .25 }}
          whileHover={reduced ? {} : { y: -4 }}
          onClick={show}
          onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(); } }}
          onPointerMove={traceFront}
        >
          <span className="at-book-light" aria-hidden="true" />
          <span className="at-book-side" aria-hidden="true">THE NEXT CHAPTER · UNWRITTEN</span>
          <div className="at-book-mast"><img src={logo} alt="at." /></div>
          <div className="at-book-copy"><h2>{words('THIS PAGE IS BLANK.')}</h2>
            <div className="at-book-hand"><svg viewBox="0 0 220 82" role="img" aria-label="For now."><motion.text x="4" y="60" initial={reduced ? false : { strokeDashoffset: 700, fillOpacity: 0 }} whileInView={{ strokeDashoffset: 0, fillOpacity: 1 }} viewport={{ once: true }} transition={{ duration: reduced ? 0 : 1.2, delay: reduced ? 0 : .65 }}>For now.</motion.text></svg></div>
            <p>Yours could be the next<br />story we tell.</p></div>
          <div className="at-book-action"><small><b className="at-book-tap">Tap</b> anywhere to start a conversation</small></div>
        </motion.article>
      </motion.div> : <motion.div key="script" onAnimationComplete={() => { if (!sent) firstInput.current?.focus({ preventScroll: true }); }} className="at-book-script" initial={{ opacity: 0, rotateY: reduced ? 0 : 75 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: reduced ? 0 : 75 }} transition={{ duration: reduced ? .2 : .45, ease: 'easeInOut' }}>
        <div className="at-book-script-top"><Button variant="ghost" className="at-book-back" onClick={close} disabled={busy}><ArrowLeft />Back to the story</Button></div>
        <AnimatePresence mode="wait">
          {sent ? <motion.div key="take" onAnimationComplete={() => confirmation.current?.focus({ preventScroll: true })} className="at-book-confirm" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="at-label">SCENE COMPLETE</p><h2 ref={confirmation} tabIndex={-1}>THAT’S A TAKE.</h2><p>Your story is with us.<br />We’ll call you back within 48 hours.</p><motion.span className="at-book-stamp" initial={reduced ? false : { rotate: -16, scale: 1.2, opacity: 0 }} animate={{ rotate: -5, scale: 1, opacity: 1 }}>THE END? NOT YET.</motion.span></motion.div> : <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <header className="at-book-scene"><h2>INT. A GOOD IDEA – DAY</h2><span className="at-book-note">Every good story starts somewhere.</span></header>
            <div className="at-book-script-layout"><form onSubmit={submit} noValidate aria-label="at. project enquiry">
              <div className="at-book-sentence">Hi, I’m {blank('name', 'your name', undefined, '.')} I’ve got a {blank('projectType', 'Project type', contactTypes)} in mind, and it’s roughly about {blank('idea', 'one line about the idea', undefined, '.')} The budget is around {blank('budget', 'Budget range', contactBudgets)} and I’d love it by {blank('month', 'Preferred month', contactMonths, '.')} You can reach me at {blank('email', 'email')} or {blank('phone', 'phone, optional', undefined, '.')}</div>
              <div className="at-book-options"><Button type="button" variant="ghost" aria-expanded={more} onClick={() => setMore(!more)}><Plus />{more ? 'Hide extra lines' : 'Add a few more lines'}</Button><Button type="button" variant="ghost" aria-expanded={references} onClick={() => setReferences(!references)}><Paperclip />Attach a reference</Button></div>
              {more && <label className="at-book-details">A little more of the story<textarea name="details" value={fields.details} onChange={event => setFields({ ...fields, details: event.target.value })} maxLength={4000} rows={5} placeholder="The mood, the people, the little details…" /></label>}
              {references && <div className="at-book-references"><label>Reference link<input name="referenceUrl" type="url" value={fields.referenceUrl} onChange={event => setFields({ ...fields, referenceUrl: event.target.value })} placeholder="https://" maxLength={2000} /></label>{errors.referenceUrl && <p role="alert" className="at-book-note">{errors.referenceUrl}</p>}<input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" tabIndex={-1} aria-label="Image or PDF reference" onChange={event => void attach(event.target.files?.[0])} /><Button variant="ghost" type="button" onClick={() => fileInput.current?.click()}><Paperclip />Choose image or PDF</Button><small>JPG, PNG, WebP or PDF · up to 2 MB · kept private</small>{attachment && <div className="at-book-attached"><span>{attachment.name}</span><Button type="button" variant="ghost" size="icon" aria-label="Remove reference" onClick={() => { setAttachment(undefined); if (fileInput.current) fileInput.current.value = ''; }}><X /></Button></div>}{fileError && <p role="alert" className="at-book-note">{fileError}</p>}</div>}
              <div className="at-book-trap" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <div className="at-book-submit"><Button type="submit" variant="ghost" className="at-book-send" disabled={busy}><span>{busy ? 'Rolling…' : 'Submit'}</span><ArrowRight /></Button>{message && <p role="alert" className="at-book-note">{message}</p>}</div>
            </form><aside className="at-book-cast"><h3 className="at-book-note">Have a preposition?{'\u00a0'}<br />We're listening.</h3>{['WhatsApp', 'Email', 'Instagram'].map((name, i) => <div key={name}><span>0{i + 1}.</span><span>{name}</span><small>Details to follow</small></div>)}</aside></div>
          </motion.div>}
        </AnimatePresence>
      </motion.div>}
    </AnimatePresence>
  </section>;
}
