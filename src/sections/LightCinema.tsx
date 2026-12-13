import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { clamp, observeFrame, reducedMotion } from '../canvas/frameClock';
import { HERO_COPY } from '../content/catalog';
import { actAt, chapters, loadPlates, sampleScene, smooth, stepSpring, type Renderer } from '../stage/cinemaState';
import { createWebGLStage } from '../stage/webglStage';
import { createFallback } from '../stage/fallback2d';

const stepped = window.matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)');
export interface CinemaHandle { seek: (index: number, instant?: boolean) => void }
interface Props {
  ref: Ref<CinemaHandle>;
  onChapter: (index: number) => void;
  jump: (index: number) => void;
}

export function LightCinema({ ref, onChapter, jump }: Props) {
  const track = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const seek = useRef<CinemaHandle['seek']>(() => {});
  const [act, setAct] = useState(0);
  useImperativeHandle(ref, () => ({ seek: (i, instant) => seek.current(i, instant) }), []);

  useLayoutEffect(() => {
    const root = track.current!, view = viewport.current!, host = screen.current!;
    const title = hero.current!, handle = lens.current!, slider = range.current!;
    const spring = { value: .575, velocity: 0 };
    let target = spring.value;
    let p = 0, w = 0, h = 0, page = 0, current = -1;
    let renderer: Renderer | undefined;
    let canvas: HTMLCanvasElement;
    let drag: { id: number; offset: number; x: number; time: number } | undefined;
    const photos = loadPlates(() => task.invalidate());

    function mount(fallback: boolean): void {
      renderer?.dispose();
      canvas = document.createElement('canvas');
      host.replaceChildren(canvas);
      if (!fallback) {
        try {
          renderer = createWebGLStage(canvas, () => { mount(true); task.invalidate(); });
          canvas.dataset.renderer = 'webgl2';
          return;
        } catch { return mount(true); }
      }
      canvas.dataset.renderer = '2d';
      renderer = createFallback(canvas);
    }

    function limit(x: number) {
      const inset = (.23 * Math.min(w, h) + 8) / w;
      return clamp(x, inset, 1 - inset);
    }
    const task = observeFrame(view, dt => {
      if (!w || !h) return;
      if (!renderer) mount(false);
      if (reducedMotion.matches) {
        spring.value = target;
        spring.velocity = 0;
      } else if (!drag) stepSpring(spring, target, dt, 21);
      const settling = !drag && (Math.abs(spring.value - target) > .00012 || Math.abs(spring.velocity) > .002);
      if (!drag && !settling) {
        spring.value = target;
        spring.velocity = 0;
      }
      task.setAnimated(settling);
      const paper = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--paper')) || 0;
      const plates = photos(p);
      // A fast chapter jump can outrun image decode. Hold at the preceding tangent.
      const visible = p > .762 && !plates.c ? (plates.b ? .73 : .676)
        : p > .676 && p < .837 && !plates.b ? .676 : p;
      const scene = sampleScene(w, h, visible, limit(spring.value), paper);
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w * h)));
      try {
        renderer!.draw(scene, plates, dpr);
      } catch (error) {
        if (canvas.dataset.renderer === '2d') throw error;
        mount(true);
        renderer!.draw(scene, plates, dpr);
      }

      const fade = smooth(.06, .148, p);
      title.style.opacity = String(1 - fade);
      title.style.transform = 'translate3d(0,' + (-fade * 9) + 'vh,0) scale(' + (1 + .075 * fade) + ')';
      title.inert = fade > .94;
      const enabled = actAt(p) === 1 && page !== 4;
      handle.hidden = !enabled;
      if (enabled) {
        const { x, y, r } = scene.lens;
        handle.style.width = 2 * r + 'px';
        handle.style.transform = 'translate3d(' + (x - r) + 'px,' + (y - r) + 'px,0)';
        handle.style.setProperty('--hint', String(1 - scene.push));
        slider.value = String(Math.round(target * 1000));
        slider.setAttribute('aria-valuetext', '镜心位于画面宽度的 ' + Math.round(target * 100) + '%');
      }
    });

    function readPosition() {
      const rect = root.getBoundingClientRect();
      if (!stepped.matches) p = clamp(-rect.top / Math.max(1, rect.height - h), 0, 1);
      const i = actAt(p);
      const next = rect.bottom < h * .68 ? 4 : i;
      if (i !== current || page !== next) {
        page = next;
        current = i;
        setAct(i);
        onChapter(page);
      }
      task.invalidate();
    }
    function resize() {
      w = view.clientWidth;
      h = view.clientHeight;
      if (!w || !h) return;
      slider.min = String(Math.ceil(limit(0) * 1000));
      slider.max = String(Math.floor(limit(1) * 1000));
      target = limit(target);
      readPosition();
    }
    seek.current = (i, instant = false) => {
      const rect = root.getBoundingClientRect();
      if (i < 4) p = chapters[i].p;
      const top = window.scrollY + rect.top + (i === 4 ? rect.height : stepped.matches ? 0 : (rect.height - h) * p);
      window.scrollTo({ top, behavior: instant || stepped.matches ? 'instant' : 'smooth' });
      readPosition();
    };
    function changeMode() {
      const i = page;
      resize();
      seek.current(i, true);
    }
    function grab(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      const rect = handle.getBoundingClientRect();
      if (Math.hypot(e.clientX - rect.left - rect.width / 2, e.clientY - rect.top - rect.height / 2) > rect.width / 2) return;
      handle.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, offset: e.clientX - spring.value * w, x: e.clientX, time: e.timeStamp };
      target = spring.value;
      spring.velocity = 0;
      handle.dataset.used = 'true';
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== drag?.id) return;
      const elapsed = Math.max(8, e.timeStamp - drag.time);
      spring.velocity = clamp((e.clientX - drag.x) * 1000 / (elapsed * w), -1.25, 1.25);
      drag.x = e.clientX;
      drag.time = e.timeStamp;
      target = spring.value = limit((e.clientX - drag.offset) / w);
      task.invalidate();
    }
    function release(e: PointerEvent) {
      if (e.pointerId !== drag?.id) return;
      if (e.timeStamp - drag.time > 80 || e.type === 'pointercancel') spring.velocity = 0;
      target = limit(spring.value + spring.velocity * .042);
      drag = undefined;
      task.invalidate();
    }
    function input() {
      target = limit(slider.valueAsNumber / 1000);
      handle.dataset.used = 'true';
      task.invalidate();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(view);
    resize();
    stepped.addEventListener('change', changeMode);
    window.addEventListener('scroll', readPosition, { passive: true });
    handle.addEventListener('pointerdown', grab);
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', release);
    handle.addEventListener('pointercancel', release);
    slider.addEventListener('input', input);
    return () => {
      observer.disconnect();
      stepped.removeEventListener('change', changeMode);
      window.removeEventListener('scroll', readPosition);
      handle.removeEventListener('pointerdown', grab);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('lostpointercapture', release);
      handle.removeEventListener('pointercancel', release);
      slider.removeEventListener('input', input);
      task.dispose();
      renderer?.dispose();
      host.replaceChildren();
    };
  }, [onChapter]);

  return <section className="cinema" ref={track} aria-label="声学剧场">
    <div className="viewport" ref={viewport}>
      <div className="screen" ref={screen} aria-hidden="true" />
      <div className="poem" ref={hero}>
        <h1>{HERO_COPY.headlineLines.map(line => <span key={line}>{line}</span>)}</h1>
        <button onClick={() => jump(1)}>{HERO_COPY.primaryCta}
          <svg width="54" height="14" viewBox="0 0 54 14" aria-hidden="true">
            <path d="M0 7H52L45 1M52 7 45 13" stroke="currentColor" fill="none" />
          </svg>
        </button>
        <i className="cue" aria-hidden="true" />
      </div>
      <div className="glass" ref={lens} hidden>
        <input ref={range} type="range" aria-label="左右移动石英透镜" defaultValue="575" min="0" max="1000" step="5" />
        <span aria-hidden="true">←　拖动透镜　→</span>
      </div>
      <div className="steps" aria-label="选择一幕" role="group">
        <button disabled={!act} onClick={() => jump(act - 1)} aria-label="上一幕">←</button>
        {chapters.slice(0, 4).map(({ label }, i) =>
          <button key={label} aria-label={label} aria-current={i === act ? 'step' : undefined}
            onClick={() => jump(i)}>{act === i ? label : <i />}</button>)}
        <button disabled={act === 3} onClick={() => jump(act + 1)} aria-label="下一幕">→</button>
      </div>
    </div>
  </section>;
}
