import { Fragment } from 'react';
import { motion } from 'framer-motion';
import { atGalleries, type AtStill } from '@/data/at-gallery';
import filmStill from '@/assets/at/opening-film-poster.webp';
import originality400 from '@/assets/at/kahani/originality-400.webp';
import originality800 from '@/assets/at/kahani/originality-800.webp';
import { useAtReducedMotion } from '@/components/at/AtMotion';

export type KahaniVariant = 'green' | 'pink' | 'black' | 'white' | 'mustard';

// Tokens: plain strings are Latin words; '@word' is an exact Devanagari word (trailing punctuation stays outside its span); '#word' takes the highlight colour. A leading '<' shows a word on tablet/desktop only and '>' on phones only, so phones can group “और थोड़ी” on one row.
type Token = string | { img: number };
type QuoteLine = { tokens: Token[]; className: string };
const lines: QuoteLine[] = [
  { tokens: ['@थोड़ा', { img: 0 }, 'Fiction,'], className: '' },
  { tokens: ['Thodi', 'Reality', { img: 1 }, '<@और'], className: 'at-kahani-line--in2' },
  { tokens: ['>@और', '@थोड़ी', { img: 2 }, 'Originality.'], className: 'at-kahani-line--in1' },
  { tokens: ['Because', { img: 3 }, '#Predictability'], className: '' },
  { tokens: ['was', 'never', { img: 4 }, 'the', '@प्लॉट.'], className: 'at-kahani-line--in3' },
];

// Inline pictures are all landscape; the first is one still frame from the opening film (the film itself lands there on desktop).
const stills: { still?: AtStill | undefined }[] = [
  { still: { src: filmStill, srcSet: `${filmStill} 1280w`, width: 1280, height: 720, alt: 'Still from the at. opening film' } },
  { still: atGalleries['Saanjh']?.[1] },
  { still: { src: originality800, srcSet: `${originality400} 400w, ${originality800} 800w`, width: 800, height: 450, alt: 'authentiQ drink held against golden light' } },
  { still: atGalleries['Pechu']?.[2] },
  { still: atGalleries['Offbeat Bhatak']?.[1] },
];

const quote = lines.map(line => line.tokens.filter((token): token is string => typeof token === 'string' && !token.startsWith('>')).map(token => token.replace(/^<?[@#]?/, '')).join(' ')).join('\n');
const disclaimer = 'We take storytelling very seriously. Everything here is made with intention, imagination and an unreasonable amount of passion.';


export function AtKahani({ variant = 'green', animateEntrance = true }: { variant?: KahaniVariant; animateEntrance?: boolean }) {
  const reducedMotion = useAtReducedMotion();
  const reduced = reducedMotion || !animateEntrance;
  let word = 0;
  return <section className={`at-kahani at-kahani--${variant} relative flex min-h-screen flex-col py-16 md:py-20`} aria-labelledby="kahani-title">

    <h2 id="kahani-title" className="at-kahani-title mt-12 flex-1 md:mt-16" aria-label={quote}>
      {lines.map((line, li) => <span key={li} aria-hidden="true" className={`at-kahani-line block ${line.className}`}>
        {line.tokens.map((raw, ti) => {
          const only = typeof raw === 'string' && raw.startsWith('<') ? ' at-kahani-only-wide' : typeof raw === 'string' && raw.startsWith('>') ? ' at-kahani-only-phone' : '';
          const token = typeof raw === 'string' && only ? raw.slice(1) : raw;
          const delay = reduced ? 0 : (word++) * 0.06;
          if (typeof token !== 'string') {
            const slot = token.img === 0;
            const item = stills[token.img];
            return <motion.span key={ti} className="at-kahani-img" data-flight-slot={slot ? '' : undefined} initial={false} whileInView={reduced ? {} : { opacity: [0, 1], scale: [.8, 1] }} viewport={{ once: true, amount: .2 }} transition={{ duration: .5, delay, ease: [.22, 1, .36, 1] }}>
              {item?.still ? <img src={item.still.src} srcSet={item.still.srcSet} sizes="(max-width: 767px) 20vw, 15vw" alt="" loading="lazy" width={item.still.width} height={item.still.height} /> : <span className="at-kahani-placeholder">Image {token.img + 1}</span>}
            </motion.span>;
          }
          const deva = token.startsWith('@');
          const hi = token.startsWith('#');
          const [, text = hi ? token.slice(1) : token, tail = ''] = deva ? /^@(.*?)([.,!]*)$/.exec(token) ?? [] : [];
          return <motion.span
            key={ti}
            className={`at-kahani-word${hi ? ' at-kahani-hi' : ''}${only}`}
            initial={false}
            whileInView={reduced ? {} : { opacity: [0, 1], y: ['0.4em', '0em'] }}
            viewport={{ once: true, amount: .2 }}
            transition={{ duration: .6, delay, ease: [.22, 1, .36, 1] }}
          >{deva ? <><span lang="hi" className="devanagari">{text}</span>{tail}</> : text}</motion.span>;
        }).map((element, i) => <Fragment key={i}>{i > 0 && ' '}{element}</Fragment>)}
      </span>)}
    </h2>

    <div className="at-kahani-ticker at-label mt-10 text-[12px]" aria-label={disclaimer}>
      <div className="at-kahani-ticker-track" aria-hidden="true">{[0, 1].map(k => <span key={k}>{`${disclaimer} ✦ `}</span>)}</div>
    </div>
  </section>;
}
