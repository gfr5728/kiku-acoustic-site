import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { clamp, reducedMotion } from '../canvas/frameClock';
import { SITE_COPY } from '../content/catalog';
import type { HardwareProduct } from '../content/catalog';
import { HardwareSchematic } from './HardwareSchematic';

export type Inspection = { product: HardwareProduct; trigger: HTMLButtonElement; keyboard: boolean };

export function InspectionDrawer({ inspection, onClose }: { inspection: Inspection; onClose: () => void }) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const animation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const pressedBackdrop = useRef(false);
  const { product, trigger, keyboard } = inspection;

  function animate(surface: HTMLElement, frames: Keyframe[]) {
    const style = getComputedStyle(surface);
    return surface.animate(frames, {
      duration: 280,
      easing: style.getPropertyValue('--ease-drawer').trim(),
      fill: 'both',
    });
  }

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const surface = panel.current!;
    modal.showModal();
    closeButton.current?.focus({ preventScroll: true });

    const rect = surface.getBoundingClientRect();
    const source = trigger.getBoundingClientRect();
    const x = clamp(source.left + source.width / 2 - rect.left, 0, rect.width);
    const y = clamp(source.top + source.height / 2 - rect.top, 0, rect.height);
    surface.style.transformOrigin = `${x}px ${y}px`;
    if (!keyboard && !reducedMotion.matches) {
      const offset = getComputedStyle(surface).getPropertyValue('--drawer-offset').trim();
      animation.current = animate(surface, [
        { opacity: 0, transform: offset },
        { opacity: 1, transform: 'none' },
      ]);
    }
    function finishForReducedMotion() {
      if (reducedMotion.matches) animation.current?.finish();
    }
    reducedMotion.addEventListener('change', finishForReducedMotion);
    return () => {
      reducedMotion.removeEventListener('change', finishForReducedMotion);
      animation.current?.cancel();
      if (modal.open) modal.close();
      trigger.focus({ preventScroll: true });
    };
  }, [keyboard, trigger]);

  function close(immediate: boolean) {
    const modal = dialog.current;
    const surface = panel.current;
    if (!modal?.open || !surface) return;
    function finish() {
      modal?.close();
      onClose();
    }
    if (immediate || reducedMotion.matches) {
      animation.current?.cancel();
      finish();
      return;
    }
    if (closing.current) return;
    closing.current = true;
    const current = getComputedStyle(surface);
    const from = { opacity: current.opacity, transform: current.transform };
    const offset = current.getPropertyValue('--drawer-offset').trim();
    animation.current?.cancel();
    animation.current = animate(surface, [from, { opacity: 0, transform: offset }]);
    animation.current.onfinish = finish;
  }

  return (
    <dialog ref={dialog} className="inspection-dialog" aria-labelledby={title}
      onCancel={event => { event.preventDefault(); close(true); }}
      onPointerDown={event => { pressedBackdrop.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (event.target === event.currentTarget && pressedBackdrop.current) close(false);
        pressedBackdrop.current = false;
      }}>
      <div ref={panel} className="inspection-panel">
        <div className="inspection-top">
          <p className="inspection-tier">{product.series}</p>
          <button ref={closeButton} type="button" className="inspection-close" aria-label={SITE_COPY.closeDrawer}
            onClick={event => close(event.detail === 0)}><X size={20} aria-hidden="true" /></button>
        </div>
        <h2 id={title}>{product.name}</h2>
        <p className="inspection-subtitle">{product.zhName}</p>
        <div className="inspection-meta">
          <span>{product.widthMm} × {product.heightMm} mm</span>
          <span className="inspection-status">{product.status}</span>
        </div>
        <figure className="inspection-image">
          {product.image
            ? <img src={product.image.src} alt={product.image.alt} decoding="async" />
            : <HardwareSchematic product={product} />}
          <figcaption>{product.image?.caption ?? SITE_COPY.schematicCaption}</figcaption>
        </figure>
        <p className="inspection-description">{product.description}</p>
        <dl className="inspection-metrics">
          {product.architectureMetrics.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}
        </dl>
        <ul className="inspection-highlights">{product.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
      </div>
    </dialog>
  );
}
