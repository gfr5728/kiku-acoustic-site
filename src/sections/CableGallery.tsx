import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { CABLE_COPY, CABLE_GALLERY } from '../content/catalog';

const reticles: Record<string, readonly [number, number, number]> = {
  firework: [72, 43, 28],
  'ultimate-ii': [69, 48, 84],
  'penta-shield': [82, 51, 22],
};

export function CableGallery() {
  const [active, setActive] = useState(0);
  const [layer, setLayer] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cable = CABLE_GALLERY[active];
  const callout = cable.callouts[layer];

  function selectCable(index: number) {
    if (index === active) return;
    setActive(index);
    setLayer(0);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = CABLE_GALLERY.length;
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % count; break;
      case 'ArrowLeft': next = (index + count - 1) % count; break;
      case 'Home': next = 0; break;
      case 'End': next = count - 1; break;
      default: return;
    }
    event.preventDefault();
    selectCable(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="wave-section cable-gallery" id="cables" aria-labelledby="cables-title">
      <div className="shell">
        <header className="wave-heading">
          <div>
            <p className="wave-chapter">{CABLE_COPY.chapter}</p>
            <h2 id="cables-title">线材的科学</h2>
          </div>
          <p className="wave-lead">{CABLE_COPY.lead}</p>
        </header>
        <div className="wave-switcher cable-switcher" role="tablist" aria-label="Ultimate Design 线材展品">
          {CABLE_GALLERY.map((item, index) => (
            <button key={item.id} type="button" id={`cable-tab-${item.id}`} role="tab"
              aria-controls="cable-exhibit" aria-selected={index === active}
              tabIndex={index === active ? 0 : -1} ref={element => { tabs.current[index] = element; }}
              onClick={() => selectCable(index)} onKeyDown={event => navigate(event, index)}>{item.name}</button>
          ))}
        </div>
        <div id="cable-exhibit" role="tabpanel" aria-labelledby={`cable-tab-${cable.id}`}>
          <div className="cable-plate">
            {CABLE_GALLERY.map((item, index) => (
              <figure key={item.id} className="cable-render" aria-hidden={index !== active} data-active={index === active}>
                <img src={item.image} alt={item.alt} decoding="async" />
              </figure>
            ))}
            <div className="cable-reticle" aria-hidden="true" style={{ left: `${reticles[cable.id][callout.depthIndex]}%` }} />
          </div>
          <div className="cable-annotation">
            <div className="cable-intro">
              <p className="wave-chapter">{cable.zhCategory}</p>
              <h3>{cable.headline}</h3>
              <p>{cable.summary}</p>
            </div>
            <div className="cable-layers">
              <div className="wave-switcher" role="group" aria-label="结构剖面">
                {cable.callouts.map((item, index) => (
                  <button key={item.layer} type="button" aria-pressed={layer === index}
                    aria-controls="cable-detail" onClick={() => setLayer(index)}>{item.layer}</button>
                ))}
              </div>
              <div id="cable-detail" aria-live="polite">
                <h4>{callout.title}</h4>
                <p>{callout.detail}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
