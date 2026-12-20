import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Languages } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

/** Script switcher: shows the site's Devanagari words in another script (transliteration, not translation). */
export const SCRIPTS = [
  { id: 'devanagari', native: 'देवनागरी', label: 'Devanagari', tag: 'hi', font: 'Gotu', css: 'Gotu', weight: 400 },
  { id: 'gurmukhi', native: 'ਗੁਰਮੁਖੀ', label: 'Punjabi', tag: 'hi-Guru', font: 'Tiro Gurmukhi', css: 'Tiro+Gurmukhi', weight: 400 },
  { id: 'bengali', native: 'বাংলা', label: 'Bengali', tag: 'hi-Beng', font: 'Tiro Bangla', css: 'Tiro+Bangla', weight: 400 },
  { id: 'gujarati', native: 'ગુજરાતી', label: 'Gujarati', tag: 'hi-Gujr', font: 'Rasa', css: 'Rasa:wght@400;700', weight: 700 },
  { id: 'telugu', native: 'తెలుగు', label: 'Telugu', tag: 'hi-Telu', font: 'Tiro Telugu', css: 'Tiro+Telugu', weight: 400 },
  { id: 'kannada', native: 'ಕನ್ನಡ', label: 'Kannada', tag: 'hi-Knda', font: 'Tiro Kannada', css: 'Tiro+Kannada', weight: 400 },
  { id: 'malayalam', native: 'മലയാളം', label: 'Malayalam', tag: 'hi-Mlym', font: 'Noto Serif Malayalam', css: 'Noto+Serif+Malayalam:wght@400;800', weight: 800 },
  { id: 'tamil', native: 'தமிழ்', label: 'Tamil', tag: 'hi-Taml', font: 'Tiro Tamil', css: 'Tiro+Tamil', weight: 400 },
  { id: 'oriya', native: 'ଓଡ଼ିଆ', label: 'Odia', tag: 'hi-Orya', font: 'Noto Serif Oriya', css: 'Noto+Serif+Oriya:wght@400;700', weight: 700 },
  { id: 'iast', native: 'Latin', label: 'IAST', tag: 'hi-Latn', font: '', css: '', weight: 400 },
] as const;
export type ScriptId = (typeof SCRIPTS)[number]['id'];
type Convert = (text: string, to: ScriptId) => string;

const STORAGE_KEY = 'at-script';
const isScript = (v: unknown): v is ScriptId => SCRIPTS.some(s => s.id === v);
const fontHref = (css: string) => `https://fonts.googleapis.com/css2?family=${css}&display=swap`;

function loadStylesheet(id: string, href: string) {
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id; link.rel = 'stylesheet'; link.href = href;
  document.head.appendChild(link);
}

type Ctx = { script: ScriptId; shown: ScriptId; setScript: (s: ScriptId) => void; convert: Convert | null; changes: number };
const ScriptContext = createContext<Ctx>({ script: 'devanagari', shown: 'devanagari', setScript: () => {}, convert: null, changes: 0 });
export const useScript = () => useContext(ScriptContext);

export function ScriptProvider({ children }: { children: ReactNode }) {
  const [script, setScriptState] = useState<ScriptId>('devanagari');
  const [convert, setConvert] = useState<Convert | null>(null);
  const [changes, setChanges] = useState(0);

  // Stored choice is read after hydration so server and first client render match.
  useEffect(() => {
    try { const saved = window.localStorage.getItem(STORAGE_KEY); if (isScript(saved)) setScriptState(saved); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    if (script === 'devanagari') return;
    const meta = SCRIPTS.find(s => s.id === script);
    if (meta?.css) loadStylesheet(`at-script-font-${script}`, fontHref(meta.css));
    if (convert) return;
    let alive = true;
    // Loaded in the browser only, and only once a visitor leaves Devanagari.
    void import('@indic-transliteration/sanscript').then(mod => {
      if (!alive) return;
      const sanscript = mod.default;
      setConvert(() => (text: string, to: ScriptId) => sanscript.t(text, 'devanagari', to, { syncope: to === 'iast' }));
    });
    return () => { alive = false; };
  }, [script, convert]);

  const setScript = useCallback((next: ScriptId) => {
    setScriptState(next);
    setChanges(c => c + 1);
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch { /* storage unavailable */ }
  }, []);

  const shown: ScriptId = convert ? script : 'devanagari';
  const value = useMemo(() => ({ script, shown, setScript, convert, changes }), [script, shown, setScript, convert, changes]);
  return <ScriptContext.Provider value={value}>{children}</ScriptContext.Provider>;
}

/** Wrap every Devanagari string in this; it is the one place the script conversion happens. */
export function IndicText({ children, as: Tag = 'span', className = '' }: { children: string; as?: 'span' | 'tspan'; className?: string }) {
  const { shown, convert, changes } = useScript();
  const meta = SCRIPTS.find(s => s.id === shown) ?? SCRIPTS[0];
  const text = shown === 'devanagari' || !convert ? children : convert(children, shown);
  const style = meta.font && shown !== 'devanagari' ? { fontFamily: `'${meta.font}', serif`, fontWeight: meta.weight } : undefined;
  return <Tag key={shown} lang={meta.tag} data-script={shown} className={`indic-text ${changes ? 'indic-fade' : ''} ${className}`} {...(style ? { style } : {})}>{text}</Tag>;
}

export function ScriptSwitcher({ className = '' }: { className?: string }) {
  const { script, setScript } = useScript();
  const current = SCRIPTS.find(s => s.id === script) ?? SCRIPTS[0];
  const preloadNames = () => loadStylesheet('at-script-names', `https://fonts.googleapis.com/css2?${SCRIPTS.filter(s => s.font).map(s => `family=${s.font.replace(/ /g, '+')}`).join('&')}&display=swap&text=${encodeURIComponent(SCRIPTS.filter(s => s.font).map(s => s.native).join(''))}`);
  return <DropdownMenu modal={false} onOpenChange={open => { if (open) preloadNames(); }}>
    <DropdownMenuTrigger aria-label={`Script: ${current.label}. Change script`} className={`at-script-trigger at-label ${className}`}>
      <Languages className="size-5 md:size-4" aria-hidden="true" />
      <span className="hidden md:inline">Script</span>
      <ChevronDown className="hidden size-3 md:block" aria-hidden="true" />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" sideOffset={8} className="at-script-menu">
      <DropdownMenuRadioGroup value={script} onValueChange={v => { if (isScript(v)) setScript(v); }}>
        {SCRIPTS.map(s => <DropdownMenuRadioItem key={s.id} value={s.id} className="at-script-item">
          <span lang={s.tag} className="at-script-native" style={s.font ? { fontFamily: `'${s.font}', serif` } : undefined}>{s.native}</span>
          <span aria-hidden="true">–</span>
          <span>{s.label}</span>
        </DropdownMenuRadioItem>)}
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}
