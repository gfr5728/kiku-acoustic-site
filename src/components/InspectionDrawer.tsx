import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { clamp, reducedMotion } from '../canvas/frameClock';
import { SITE_COPY, type HardwareProduct } from '../content/catalog';
import { HardwareSchematic } from './HardwareSchematic';

export type Inspection = { product: HardwareProduct; trigger: HTMLButtonElement };

interface SheetProps {
  title: string;
  trigger: HTMLButtonElement;
  onClose: () => void;
  children: ReactNode;
  tools?: ReactNode;
  wide?: boolean;
}

export function MuseumSheet({ title, trigger, onClose, children, tools, wide }: SheetProps) {
  const label = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const backdrop = useRef(false);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const sheet = panel.current!;
    modal.showModal();
    closeButton.current?.focus({ preventScroll: true });
    const rect = sheet.getBoundingClientRect();
    const source = trigger.getBoundingClientRect();
    const x = clamp(source.left + source.width / 2 - rect.left, 0, rect.width);
    const y = clamp(source.top + source.height / 2 - rect.top, 0, rect.height);
    sheet.style.transformOrigin = `${x}px ${y}px`;
    const entrance = reducedMotion.matches ? null : sheet.animate([
      { opacity: .25, transform: wide ? 'scale(.975)' : 'translateX(4%) scale(.96)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 260, easing: getComputedStyle(sheet).getPropertyValue('--curve').trim() });
    function settle() { entrance?.finish(); }
    reducedMotion.addEventListener('change', settle);
    return () => {
      reducedMotion.removeEventListener('change', settle);
      entrance?.cancel();
      modal.close();
      trigger.focus({ preventScroll: true });
    };
  }, [trigger, wide]);

  return <dialog ref={dialog} className="museum-dialog" aria-labelledby={label}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onPointerDown={e => { backdrop.current = e.target === e.currentTarget; }}
    onClick={e => {
      if (backdrop.current && e.target === e.currentTarget) onClose();
      backdrop.current = false;
    }}>
    <div ref={panel} className={wide ? 'sheet enlargement' : 'sheet inspection'}>
      <div className="sheet-head">
        <h2 id={label}>{title}</h2>
        {tools}
        <button className="sheet-close" ref={closeButton} aria-label={wide ? '关闭大图' : SITE_COPY.closeDrawer}
          onClick={onClose}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <path d="M3 3 17 17 M17 3 3 17" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        </button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function InspectionDrawer({ inspection, onClose }: { inspection: Inspection; onClose: () => void }) {
  const { product, trigger } = inspection;
  return <MuseumSheet title={product.name} trigger={trigger} onClose={onClose}>
    <div className="inspection-content">
      <p className="inspection-type">{product.zhName}</p>
      <figure>
        {product.image
          ? <img src={product.image.src} alt={product.image.alt} />
          : <HardwareSchematic product={product} />}
        <figcaption>{product.image?.caption ?? '正立面比例示意'}</figcaption>
      </figure>
      <dl>
        <div><dt>面板尺寸</dt><dd>{product.widthMm} × {product.heightMm} mm</dd></div>
        {product.architectureMetrics.map(({ label, value }) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <ul>{product.highlights.map(point => <li key={point}>{point}</li>)}</ul>
    </div>
  </MuseumSheet>;
}
