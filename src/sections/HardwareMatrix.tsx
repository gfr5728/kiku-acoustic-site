import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { clamp, finePointer, observeFrame, reducedMotion } from '../canvas/frameClock';
import { HardwareSchematic } from '../components/HardwareSchematic';
import { InspectionDrawer } from '../components/InspectionDrawer';
import type { Inspection } from '../components/InspectionDrawer';
import { HARDWARE_COPY, HARDWARE_PRODUCTS, SITE_COPY } from '../content/catalog';
import type { HardwareCategory, HardwareProduct } from '../content/catalog';

function HardwareCard({ product, onInspect }: { product: HardwareProduct; onInspect: (value: Inspection) => void }) {
  const card = useRef<HTMLButtonElement>(null);
  const sheen = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = card.current;
    const sheenEl = sheen.current;
    if (!element) return;
    const target = { x: 0, y: 0 };
    const position = { x: 0, y: 0 };
    let pressed = false;
    const apply = (staticCard: boolean) => {
      if (staticCard || (position.x === 0 && position.y === 0 && !pressed)) {
        element.style.transform = '';
        if (sheenEl) sheenEl.style.transform = '';
        return;
      }
      const scale = pressed ? ' scale(0.97)' : '';
      element.style.transform = `perspective(900px) rotateX(${(-4 * position.y).toFixed(3)}deg) rotateY(${(5 * position.x).toFixed(3)}deg)${scale}`;
      if (sheenEl) {
        sheenEl.style.transform = `translate3d(${(14 * position.x).toFixed(2)}px, ${(10 * position.y).toFixed(2)}px, 0)`;
      }
    };
    const drawing = observeFrame(element, dt => {
      const staticCard = reducedMotion.matches || !finePointer.matches;
      const factor = 1 - Math.exp(-dt / .065);
      for (const axis of ['x', 'y'] as const) {
        position[axis] += (target[axis] - position[axis]) * factor;
        if (staticCard || Math.abs(target[axis] - position[axis]) < .002) position[axis] = staticCard ? 0 : target[axis];
      }
      apply(staticCard);
      drawing.setAnimated(!staticCard && (position.x !== target.x || position.y !== target.y));
    });

    function move(event: PointerEvent) {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
      const rect = element!.parentElement!.getBoundingClientRect();
      target.x = clamp(2 * (event.clientX - rect.left) / rect.width - 1, -1, 1);
      target.y = clamp(2 * (event.clientY - rect.top) / rect.height - 1, -1, 1);
      drawing.setAnimated(true);
    }
    function down(event: PointerEvent) {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
      pressed = true;
      apply(false);
    }
    function up() {
      if (!pressed) return;
      pressed = false;
      apply(reducedMotion.matches || !finePointer.matches);
    }
    function leave() {
      pressed = false;
      target.x = target.y = 0;
      drawing.setAnimated(true);
    }
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('pointerleave', leave);
    finePointer.addEventListener('change', leave);
    reducedMotion.addEventListener('change', leave);
    return () => {
      drawing.dispose();
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      element.removeEventListener('pointerleave', leave);
      finePointer.removeEventListener('change', leave);
      reducedMotion.removeEventListener('change', leave);
    };
  }, []);

  return (
    <article className="hardware-item">
      <button ref={card} type="button" className="hardware-card prism-surface" aria-haspopup="dialog"
        onClick={event => onInspect({ product, trigger: event.currentTarget, keyboard: event.detail === 0 })}>
        <span className="card-art" data-aspect={product.image?.aspect}>
          {product.image ? <img decoding="async" src={product.image.src} alt={product.image.alt} />
            : <><HardwareSchematic id={product.schematicId} /><span className="schematic-caption">{SITE_COPY.schematic}</span></>}
        </span>
        <span ref={sheen} className="specular-sheen" aria-hidden="true" />
        <span className="card-copy">
          <span className="card-meta-row">
            <span className="eyebrow">{product.tier}</span>
            <span className="status-chip">{product.status}</span>
          </span>
          <span className="card-name">{product.name}</span>
          <span className="card-spec">{product.signatureSpec}</span>
        </span>
        <span className="card-arrow"><ArrowUpRight size={19} aria-hidden="true" /></span>
      </button>
    </article>
  );
}

export function HardwareMatrix() {
  const [filter, setFilter] = useState<HardwareCategory>('all');
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const products = HARDWARE_PRODUCTS.filter(product => filter === 'all' || product.category === filter);
  return (
    <section className="section hardware-section" id="hardware" aria-labelledby="hardware-title">
      <div className="shell">
        <header className="section-heading section-with-control">
          <div><p className="eyebrow">{HARDWARE_COPY.eyebrow}</p><h2 id="hardware-title">{HARDWARE_COPY.title}</h2></div>
          <div className="filter-strip" role="group" aria-label={HARDWARE_COPY.filters}>
            {HARDWARE_COPY.categories.map(category => (
              <button key={category.id} type="button" aria-pressed={filter === category.id}
                aria-controls="hardware-grid" onClick={() => setFilter(category.id)}>
                {filter === category.id && <motion.span className="filter-indicator" layoutId="hardware-filter"
                  transition={{ duration: .22, ease: [.77, 0, .175, 1] }} />}
                <span>{category.label}</span>
              </button>
            ))}
          </div>
        </header>
        <div className="hardware-grid" id="hardware-grid">
          {products.map(product => <HardwareCard key={product.id} product={product} onInspect={setInspection} />)}
        </div>
      </div>
      {inspection && <InspectionDrawer inspection={inspection} onClose={() => setInspection(null)} />}
    </section>
  );
}
