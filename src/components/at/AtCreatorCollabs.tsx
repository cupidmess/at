import { useState } from 'react';
import { creatorCollabGallery } from '@/data/projects';

/** Portrait cards widen on hover or focus; taps toggle the same expansion on touch screens. */
export function AtCreatorCollabs() {
  const [active, setActive] = useState<string | null>(null);

  return <div className="at-ow-collabs" role="region" aria-labelledby="at-ow-collabs-title">
    <div className="at-ow-collabs-head">
      <h3 id="at-ow-collabs-title" className="at-ow-collabs-title">{creatorCollabGallery.title}</h3>
    </div>
    <ul className="at-ow-collabs-list" aria-label="Creator collab portraits" onPointerLeave={event => { if (event.pointerType === 'mouse') setActive(null); }}>
      {creatorCollabGallery.items.map(item => {
        const expanded = active === item.name;
        return <li key={item.name} className="at-ow-collab" data-active={expanded}>
          <h4 className="at-ow-collab-name">{item.name}</h4>
          <button
            type="button"
            className="at-ow-collab-button"
            aria-pressed={expanded}
            aria-label={`${expanded ? 'Collapse' : 'Expand'} ${item.name} image`}
            onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setActive(item.name); }}
            onBlur={() => setActive(current => current === item.name ? null : current)}
            onClick={() => setActive(current => current === item.name ? null : item.name)}
          >
            <img
              src={item.still.src}
              srcSet={item.still.srcSet}
              sizes="(min-width: 1024px) 60vw, (min-width: 768px) 360px, 84vw"
              width={item.still.width}
              height={item.still.height}
              alt={item.still.alt}
              loading="lazy"
              decoding="async"
            />
          </button>
        </li>;
      })}
    </ul>
    <p className="at-label px-6 pt-5 text-at-muted md:px-12">{creatorCollabGallery.note}</p>
  </div>;
}
