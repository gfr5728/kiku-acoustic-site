import { useLayoutEffect, useRef, useState } from 'react';
import { reducedMotion } from '../canvas/frameClock';
import { HardwareSchematic } from '../components/HardwareSchematic';
import { InspectionDrawer, type Inspection } from '../components/InspectionDrawer';
import { HARDWARE_COPY, HARDWARE_PRODUCTS, type HardwareCategory, type HardwareSchematicId } from '../content/catalog';

const names: Record<HardwareSchematicId, string> = {
  'mini-poly': 'Mini-Poly',
  'studio-dac': 'Studio DAC',
  'studio-amp': 'Studio Amp',
  'reference-lpsu': 'Reference LPSU',
  'flagship-dac': 'Reference DAC',
  'flagship-amp': 'Reference Amp',
};

// Match the stable width order and physical spacing in Plate C, even after filtering.
const family = [...HARDWARE_PRODUCTS].sort((a, b) => a.widthMm - b.widthMm)
  .map((product, i) => ({ product, name: names[product.schematicId], number: String(i + 1).padStart(2, '0') }));
const gap = 29;
const span = family.reduce((sum, { product }) => sum + product.widthMm + gap, -gap);

export function FamilyMonograph() {
  const [category, setCategory] = useState<HardwareCategory>('all');
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const shown = family.filter(({ product }) => category === 'all' || category === product.category);

  useLayoutEffect(() => {
    const el = rail.current!;
    function measure() {
      const left = el.scrollLeft > 1;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setEdges(old => old.left === left && old.right === right ? old : { left, right });
    }
    el.scrollLeft = 0;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    el.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', measure);
    };
  }, [category]);

  function pan(direction: number) {
    const el = rail.current!;
    el.scrollBy({ left: direction * el.clientWidth * .78, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  function inspect(product: Inspection['product'], trigger: HTMLButtonElement) {
    setInspection({ product, trigger });
  }

  return <section id="gallery" className="folio" aria-labelledby="gallery-title">
    <div className="family-intro">
      <div className="folio-heading">
        <h2 id="gallery-title">器物画册</h2>
        <div className="choices" role="group" aria-label={HARDWARE_COPY.filters}>
          {HARDWARE_COPY.categories.map(({ id, label }) =>
            <button key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}
        </div>
      </div>
      <div className="rail" ref={rail} role="group" aria-label="同一比例的正立面">
        <div className="elevations" style={{ gap: `calc(var(--mm) * ${gap})`,
          '--mm': `clamp(.8px, (100vw - 2 * var(--edge)) / ${span}, 1.6px)` } as React.CSSProperties}>
          {shown.map(({ product, name }) =>
            <button key={product.id} className="elevation" aria-haspopup="dialog"
              aria-label={`${name} 正立面，宽 ${product.widthMm} mm`}
              style={{ width: `calc(var(--mm) * ${product.widthMm})` }}
              onClick={e => inspect(product, e.currentTarget)}>
              <HardwareSchematic product={product} />
              <span>{product.widthMm} mm</span>
            </button>)}
        </div>
      </div>
    </div>
    <div className="register">
      <div className="register-heading">
        <span>{family[0].product.status}</span>
        {(edges.left || edges.right) && <div>
          <button aria-label="向左查看立面" disabled={!edges.left} onClick={() => pan(-1)}>←</button>
          <button aria-label="向右查看立面" disabled={!edges.right} onClick={() => pan(1)}>→</button>
        </div>}
      </div>
      <ol aria-label="器物目录">
        {shown.map(({ product, number, name }) =>
          <li key={product.id}>
            <button className="entry" aria-haspopup="dialog" onClick={e => inspect(product, e.currentTarget)}>
              <span className="ordinal" aria-hidden="true">{number}</span>
              <span className="item-name">{name}</span>
              <span className="item-type">{product.zhName}</span>
              <span className="dimensions">{product.widthMm} × {product.heightMm} mm</span>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
                <path d="M1 9H17 M9 1V17" stroke="currentColor" />
              </svg>
            </button>
          </li>)}
      </ol>
    </div>
    {inspection && <InspectionDrawer inspection={inspection} onClose={() => setInspection(null)} />}
  </section>;
}
