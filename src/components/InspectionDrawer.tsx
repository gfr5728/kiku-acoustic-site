import { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { clamp, reducedMotion } from '../canvas/frameClock';
import { SITE_COPY } from '../content/catalog';
import type { HardwareProduct } from '../content/catalog';
import { HardwareSchematic } from './HardwareSchematic';

export type Inspection = { product: HardwareProduct; trigger: HTMLButtonElement; keyboard: boolean };

export function InspectionDrawer({ inspection, onClose }: { inspection: Inspection; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const animation = useRef<Animation | null>(null);
  const pressedBackdrop = useRef(false);
  const { product, trigger, keyboard } = inspection;
  function animationOptions(surface: HTMLElement) {
    return { duration: 280, easing: getComputedStyle(surface).getPropertyValue('--ease-drawer').trim() };
  }

  useLayoutEffect(() => {
    const modal = dialog.current;
    const surface = panel.current;
    if (!modal || !surface) return;
    modal.showModal();
    const rect = modal.getBoundingClientRect();
    const origin = trigger.getBoundingClientRect();
    const x = clamp(origin.left + origin.width / 2 - rect.left, 0, rect.width);
    const y = clamp(origin.top + origin.height / 2 - rect.top, 0, rect.height);
    surface.style.transformOrigin = `${x}px ${y}px`;
    closeButton.current?.focus({ preventScroll: true });
    if (!keyboard && !reducedMotion.matches) {
      animation.current = surface.animate(
        [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1)' }], animationOptions(surface),
      );
    }
    return () => {
      animation.current?.cancel();
      if (modal.open) modal.close();
      trigger.focus({ preventScroll: true });
    };
  }, [keyboard, trigger]);

  function close(immediate: boolean) {
    const modal = dialog.current;
    const surface = panel.current;
    if (!modal?.open || !surface) return;
    if (immediate || keyboard || reducedMotion.matches) {
      animation.current?.cancel();
      modal.close();
      onClose();
      return;
    }
    const current = getComputedStyle(surface);
    const from = { opacity: current.opacity, transform: current.transform };
    animation.current?.cancel();
    animation.current = surface.animate([from, { opacity: 0, transform: 'scale(.95)' }], { ...animationOptions(surface), fill: 'forwards' });
    animation.current.onfinish = () => {
      modal.close();
      onClose();
    };
  }

  return (
    <dialog ref={dialog} className="inspection-dialog" aria-labelledby="inspection-title"
      onCancel={event => { event.preventDefault(); close(true); }}
      onPointerDown={event => { pressedBackdrop.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (event.target === event.currentTarget && pressedBackdrop.current) close(false);
        pressedBackdrop.current = false;
      }}>
      <div ref={panel} className="inspection-panel floating-glass">
        <div className="inspection-top">
          <p className="eyebrow">{product.tier}</p>
          <button ref={closeButton} type="button" className="icon-button" aria-label={SITE_COPY.closeInspection}
            onClick={event => close(event.detail === 0)}><X size={22} aria-hidden="true" /></button>
        </div>
        <h2 id="inspection-title">{product.name}</h2>
        <p className="inspection-subtitle">{product.zhName}</p>
        <p className="inspection-status">{product.status}</p>
        <figure className="inspection-image">
          {product.image ? <img src={product.image.src} alt={product.image.alt} /> : <HardwareSchematic id={product.schematicId} />}
          <figcaption>{product.image?.caption ?? SITE_COPY.schematic}</figcaption>
        </figure>
        <p className="lead">{product.description}</p>
        <dl className="inspection-metrics">
          {product.architectureMetrics.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}
        </dl>
        <ul className="inspection-highlights">{product.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
      </div>
    </dialog>
  );
}
