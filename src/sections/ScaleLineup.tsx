import { useState, useSyncExternalStore } from 'react';
import type { CSSProperties, MouseEvent } from 'react';
import { motion } from 'motion/react';
import { reducedMotion } from '../canvas/frameClock';
import { HARDWARE_COPY, HARDWARE_PRODUCTS } from '../content/catalog';
import type { HardwareCategory, HardwareProduct } from '../content/catalog';
import { HardwareSchematic } from '../components/HardwareSchematic';
import { InspectionDrawer } from '../components/InspectionDrawer';
import type { Inspection } from '../components/InspectionDrawer';

const lineup = [...HARDWARE_PRODUCTS].sort((a, b) => a.widthMm - b.widthMm);
const totalWidth = lineup.reduce((sum, product) => sum + product.widthMm, 0);
const rulerMarks = [0, 78, 240, 340];
const readReducedMotion = () => reducedMotion.matches;
const subscribeToReducedMotion = (change: () => void) => {
  reducedMotion.addEventListener('change', change);
  return () => reducedMotion.removeEventListener('change', change);
};

export function ScaleLineup() {
  const [category, setCategory] = useState<HardwareCategory>('all');
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const reduce = useSyncExternalStore(subscribeToReducedMotion, readReducedMotion, () => false);
  const products = lineup.filter(product => category === 'all' || category === product.category);

  function inspect(product: HardwareProduct, event: MouseEvent<HTMLButtonElement>) {
    setInspection({ product, trigger: event.currentTarget, keyboard: event.detail === 0 });
  }

  return (
    <section className="wave-section scale-lineup" id="family" aria-labelledby="family-title">
      <div className="shell">
        <header className="wave-heading">
          <div>
            <p className="wave-chapter">{HARDWARE_COPY.chapter}</p>
            <h2 id="family-title">从掌心到参考听音室</h2>
          </div>
          <p className="wave-lead">{HARDWARE_COPY.lead}</p>
        </header>
        <div className="wave-switcher family-switcher" role="group" aria-label={HARDWARE_COPY.filters}>
          {HARDWARE_COPY.categories.map(item => (
            <button key={item.id} type="button" aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}>
              {item.label}
              {category === item.id && (
                <motion.span className="switcher-line" aria-hidden="true"
                  layoutId={reduce ? undefined : 'family-filter'}
                  transition={{ duration: .3, ease: [0.23, 1, 0.32, 1] }} />
              )}
            </button>
          ))}
        </div>
        <div className="elevation-scroll" tabIndex={0} role="region" aria-label="器材等比例正视图">
          <div className="elevation-stage" style={{ '--lineup-width': totalWidth } as CSSProperties}>
            <div className="elevation-plates">
              {products.map(product => (
                <button className="elevation-trigger" key={product.id} type="button" aria-haspopup="dialog"
                  aria-label={`查看 ${product.name}，${product.widthMm} × ${product.heightMm} mm`}
                  onClick={event => inspect(product, event)}
                  style={{ '--plate-width': `calc(${product.widthMm} * var(--elevation-mm))` } as CSSProperties}>
                  <span className="elevation-face" style={{ height: `calc(${product.heightMm} * var(--elevation-mm))` }}>
                    <HardwareSchematic product={product} elevation />
                  </span>
                  <span className="elevation-name">{product.name.replace(/^(DSD Design|Kiku) /, '')}</span>
                </button>
              ))}
            </div>
            <div className="elevation-measure">
              <div className="elevation-ruler" aria-label="毫米比例尺">
                {rulerMarks.map(mark => (
                  <span key={mark} style={{ left: `calc(${mark} * var(--elevation-mm))` }}>
                    {mark === 0 ? '0' : `${mark} mm`}
                  </span>
                ))}
              </div>
              <p>同一比例正视图</p>
            </div>
          </div>
        </div>
        <ul className="hardware-index" aria-label="器物索引">
          {products.map(product => (
            <li key={product.id}>
              <button type="button" className="hardware-row" aria-haspopup="dialog"
                onClick={event => inspect(product, event)}>
                <span className="hardware-preview" aria-hidden="true">
                  {product.image
                    ? <img src={product.image.src} alt="" decoding="async" />
                    : <HardwareSchematic product={product} elevation />}
                </span>
                <span className="hardware-row-name">
                  <span className="hardware-series">{product.series}</span>
                  <strong>{product.name}</strong>
                </span>
                <span className="hardware-dimensions">{product.widthMm} × {product.heightMm} mm</span>
                <span className="hardware-signature">{product.signatureSpec}</span>
                <span className="hardware-status">{product.status}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {inspection && <InspectionDrawer inspection={inspection} onClose={() => setInspection(null)} />}
    </section>
  );
}
