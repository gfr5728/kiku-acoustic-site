import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Attenuator } from '../components/Attenuator';
import { MuseumSheet } from '../components/InspectionDrawer';
import { ATELIER_MATRIX_COPY, HARDWARE_PRODUCTS } from '../content/catalog';

const board = HARDWARE_PRODUCTS.find(p => p.schematicId === 'studio-dac')!.image!;
const assembly = HARDWARE_PRODUCTS.find(p => p.schematicId === 'mini-poly')!.image!;
const sizes = [0, .5, 1, 1.5, 2];
const original = 2;

function AssemblyImage() {
  return <img src={assembly.src} alt={assembly.alt} width="1840" height="1365" draggable={false} />;
}

function point(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return e.detail
    ? { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
    : { x: .5, y: .5 };
}

interface Enlargement {
  trigger: HTMLButtonElement;
  focus: { x: number; y: number };
}

function AssemblyViewer({ view, onClose }: { view: Enlargement; onClose: () => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(original);
  const focus = useRef(view.focus);
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const el = frame.current!;
    el.scrollLeft = el.scrollWidth * focus.current.x - el.clientWidth / 2;
    el.scrollTop = el.scrollHeight * focus.current.y - el.clientHeight / 2;
  }, [zoom]);

  function resize(next: number) {
    const el = frame.current!;
    focus.current = {
      x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
      y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
    };
    // Skip fixed magnifications smaller than the fitted image on wide displays.
    const fitWidth = Math.min(el.clientWidth, el.clientHeight * 1840 / 1365);
    if (next === 1 && fitWidth >= 1840 * sizes[1]) next = zoom === 0 ? original : 0;
    setZoom(next);
  }

  const tools = <div className="zoom-tools" role="group" aria-label="图版缩放">
    <button aria-label="缩小" disabled={!zoom} onClick={() => resize(zoom - 1)}>−</button>
    <button aria-pressed={!zoom} onClick={() => resize(0)}>适屏</button>
    <button aria-pressed={zoom === original} onClick={() => resize(original)}>原寸</button>
    <button aria-label="放大" disabled={zoom === sizes.length - 1} onClick={() => resize(zoom + 1)}>+</button>
  </div>;

  return <MuseumSheet wide title="Mini-Poly" trigger={view.trigger} tools={tools} onClose={onClose}>
    <div ref={frame} className="zoom-frame" tabIndex={0} role="region" aria-label="装配图，可拖动或用方向键平移"
      onPointerDown={e => {
        if (!zoom || e.pointerType !== 'mouse' || e.button !== 0) return;
        const el = e.currentTarget;
        if (e.target === el) return;
        el.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        e.currentTarget.scrollLeft = d.left + d.x - e.clientX;
        e.currentTarget.scrollTop = d.top + d.y - e.clientY;
      }}
      onLostPointerCapture={() => { drag.current = null; }}>
      <div className="zoom-paper" data-zoomed={zoom > 0} style={zoom ? { width: 1840 * sizes[zoom] } : undefined}
        onClick={e => {
          if (zoom) return;
          focus.current = point(e);
          setZoom(original);
        }}>
        <AssemblyImage />
      </div>
    </div>
  </MuseumSheet>;
}

export function CraftMonograph() {
  const [view, setView] = useState<Enlargement | null>(null);
  return <section className="folio" id="craft" aria-label="工艺画册">
    <figure className="board-spread">
      <img width="1280" height="1604" src={board.src} alt={board.alt} />
      <figcaption>
        <h2>六层沉金母板</h2>
        <p>DSD Design Studio</p>
        <p>光线掠过黑色阻焊层，焊盘上薄薄的一层金便显出轮廓。板内，差分走线成对延伸。</p>
        <p className="studio-note">工作室手记</p>
        <p>从板中央两排细长的留白往上看，焊盘渐渐密起来。合上铝盖，这一面就藏进了 240 mm 宽的机身。</p>
      </figcaption>
    </figure>
    <div className="touch-spread">
      <img className="touch" src="assets/studio/studio_d_touch.jpg" width="864" height="1152"
        alt="指腹轻触黑色铝制旋钮，微微压在车削边缘" />
      <Attenuator />
    </div>
    <blockquote>{ATELIER_MATRIX_COPY.editorialEssay.quote}</blockquote>
    <figure className="assembly">
      <figcaption className="folio-heading">
        <h2>Mini-Poly</h2>
        <p>78 mm 的掌心机身，逐层展开。</p>
      </figcaption>
      <button aria-label="放大 Mini-Poly 装配图" aria-haspopup="dialog"
        onClick={e => setView({ trigger: e.currentTarget, focus: point(e) })}>
        <AssemblyImage />
      </button>
      <button className="zoom-link" aria-haspopup="dialog" onClick={e =>
        setView({ trigger: e.currentTarget, focus: { x: .7, y: .5 } })}>
        查看原图
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M1 7V1H7 M11 1H17V7 M17 11V17H11 M7 17H1V11" fill="none" stroke="currentColor" />
        </svg>
      </button>
    </figure>
    {view && <AssemblyViewer view={view} onClose={() => setView(null)} />}
  </section>;
}
