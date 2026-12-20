import { useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Instagram, Linkedin, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BRANDS_VIDEO_SRC, brandsContent } from '@/data/at-brands';

const socials = [
  { name: 'Instagram', key: 'instagram', Icon: Instagram },
  { name: 'LinkedIn', key: 'linkedin', Icon: Linkedin },
  { name: 'YouTube', key: 'youtube', Icon: Youtube },
] as const;

export function BrandsSection({ theme }: { theme: 'production' | 'marketing' }) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const nearby = useInView(section, { margin: '250px 0px' });
  const reduced = useReducedMotion();
  const image = brandsContent.image;

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (nearby && reduced === false) void element.play().catch(() => {});
    else element.pause();
  }, [nearby, reduced]);

  return <section ref={section} id={theme === 'marketing' ? 'marketing-brands' : 'brands'} className="at-brands at-scroll-section" aria-labelledby={`${theme}-brands-title`}>
    <svg className="at-brands-tint" aria-hidden="true" focusable="false"><filter id="at-brands-tint" colorInterpolationFilters="sRGB"><feFlood /><feComposite in2="SourceAlpha" operator="in" /></filter></svg>
    <div className="at-brands-background" aria-hidden="true">
      <video ref={video} src={nearby && reduced === false ? BRANDS_VIDEO_SRC : undefined} poster={brandsContent.poster} muted loop playsInline preload="none" />
    </div>
    <motion.h2 id={`${theme}-brands-title`} className="at-brands-heading" initial={false} whileInView={reduced || theme === 'production' ? {} : { y: [24, 0], opacity: [.5, 1] }} viewport={{ once: true }} transition={{ duration: .8 }}><span className="at-brands-word">BRANDS</span> <span className="at-brands-x">×</span> <span className="at-brands-word">US</span></motion.h2>
    <div className="at-brands-panel">
      <div className="at-brands-picture">
        <img src={image.src} srcSet={image.srcSet} sizes="(max-width: 767px) 100vw, 80vw" width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />
      </div>
      <div className="at-brands-signature">
        <img src={brandsContent.logo} alt="at." loading="lazy" width={120} height={80} />
        <p>{brandsContent.tagline}</p>
      </div>
      <ul className="at-brands-grid" aria-label="Client logos">
        {brandsContent.clients.map((client, index) => <motion.li key={client.name} initial={false} whileInView={reduced || theme === 'production' ? {} : { opacity: [.25, 1], y: [14, 0] }} viewport={{ once: true, amount: .1 }} transition={{ duration: .5, delay: reduced ? 0 : index * .025 }}>
          {client.url ? <a className="at-brands-cell" {...(client.url.startsWith('#') ? { href: theme === 'marketing' ? `/at${client.url}` : client.url } : { href: client.url, target: '_blank', rel: 'noreferrer' })} aria-label={client.url.startsWith('#') ? `${client.name} — see awards` : client.name}>
            {client.src ? <><img src={client.src} alt={client.name} loading="lazy" decoding="async" />{client.color && <img className="at-brands-color" src={client.color} alt="" aria-hidden="true" loading="lazy" decoding="async" />}</> : <span>{client.name}</span>}
          </a> : <div className="at-brands-cell" data-placeholder={client.placeholder || undefined}>
            {client.src ? <><img src={client.src} alt={client.name} loading="lazy" decoding="async" />{client.color && <img className="at-brands-color" src={client.color} alt="" aria-hidden="true" loading="lazy" decoding="async" />}</> : <span>{client.placeholder && !client.name.startsWith('Client ') ? 'Your logo here' : client.name}</span>}
          </div>}
        </motion.li>)}
      </ul>
    </div>
    <nav className="at-brands-socials" aria-label="at. social profiles">
      {socials.map(({ name, key, Icon }) => brandsContent.socials[key]
        ? <Button asChild variant="ghost" size="icon" className="at-brands-social" key={key}><a href={brandsContent.socials[key]} aria-label={name} target="_blank" rel="noreferrer"><Icon className="size-5" /></a></Button>
        : <Button variant="ghost" size="icon" className="at-brands-social" disabled aria-label={`${name} — profile coming soon`} title={`${name} — profile coming soon`} key={key}><Icon className="size-5" /></Button>)}
    </nav>
  </section>;
}