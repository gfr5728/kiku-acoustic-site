import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Layers3 } from 'lucide-react';
import { CABLE_COPY, CABLE_GALLERY } from '../content/catalog';
import type { CableShowcaseItem } from '../content/catalog';
import { useScrollProgress } from '../components/ScrollProgress';

function CableExhibit({ cable }: { cable: CableShowcaseItem }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useScrollProgress(ref, '--peel-progress');
  return (
    <article className="cable-exhibit" ref={ref} aria-labelledby={`cable-${cable.id}`}>
      <figure className="cable-figure" data-active-layer={active}>
        <img
          className="cable-image"
          src={cable.image}
          alt={cable.alt}
          decoding="async"
          width={cable.id === 'firework' ? 2400 : 2250}
          height={cable.id === 'firework' ? 1245 : 1140}
        />
        <div className="peel-reticles" aria-hidden="true">
          {cable.callouts.map(callout => (
            <span
              key={callout.depthIndex}
              className="peel-zone"
              data-depth={callout.depthIndex}
              data-active={active === callout.depthIndex}
            />
          ))}
        </div>
      </figure>
      <div className="cable-detail">
        <p className="eyebrow">{cable.zhCategory}</p>
        <h3 id={`cable-${cable.id}`}>{cable.name}</h3>
        <p className="cable-headline">{cable.headline}</p>
        <p>{cable.summary}</p>
        <div className="cable-layers" role="group" aria-label={CABLE_COPY.layers}>
          {cable.callouts.map(callout => (
            <button type="button" key={callout.layer} aria-pressed={active === callout.depthIndex}
              aria-controls={`layer-${cable.id}`} onClick={() => setActive(callout.depthIndex)}>
              <Layers3 size={15} aria-hidden="true" />{callout.layer}
            </button>
          ))}
        </div>
        <div className="cable-callout" id={`layer-${cable.id}`} aria-live="polite"
          style={{ '--layer-shift': `${12 * active}px` } as CSSProperties}>
          <h4>{cable.callouts[active].title}</h4>
          <p>{cable.callouts[active].detail}</p>
        </div>
      </div>
    </article>
  );
}

export function CableGallery() {
  return (
    <section id="cables" className="section cable-section" aria-labelledby="cables-title">
      <div className="shell">
        <header className="section-heading"><p className="eyebrow">{CABLE_COPY.eyebrow}</p><h2 id="cables-title">{CABLE_COPY.title}</h2></header>
        <div className="cable-gallery">{CABLE_GALLERY.map(cable => <CableExhibit key={cable.id} cable={cable} />)}</div>
      </div>
    </section>
  );
}
