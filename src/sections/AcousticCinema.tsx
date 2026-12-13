import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { clamp, mountCanvas, observeFrame, reducedMotion } from '../canvas/frameClock';
import { drawCinemaStage, stepSpring } from '../canvas/cinemaEngine';
import { CINEMA_ACTS } from '../content/catalog';

const pinnedMedia = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
const subscribe = (change: () => void) => {
  pinnedMedia.addEventListener('change', change);
  return () => pinnedMedia.removeEventListener('change', change);
};
const isPinned = () => pinnedMedia.matches;

const narrative = [
  '录音里的瞬态本该干净地抵达。传统线性相位滤波却可能在声音真正到来之前，留下一道细小的回声。',
  '让透镜扫过波形。全分立多角度解码遵循因果时序，阶跃到来之前，响应保持为零。',
  '四臂纯甲类放大沿中轴对称展开。双环形变压器各循独立的线性供电路径，电源内没有单片机时钟。',
  '从 78 毫米的掌心解码，到 240 毫米的桌面三体，再到 340 毫米的旗舰双器。六件器物沿同一把尺度展开。',
];

const legends = [
  ['原始瞬态', '传统芯片滤波'],
  ['传统单维前振铃', '全分立多角度零衰减还原'],
  ['双隔离线性供电', '四臂全平衡纯甲类'],
  ['六款机箱等比例正视图', ''],
] as const;

const captions = [
  '时域响应示意',
  CINEMA_ACTS[1].caption,
  '双环形变压器与四臂放大拓扑示意',
  'Mini-Poly、Studio 桌面三体与 Reference 旗舰双器',
];

const DEFAULT_LENS_X = .44;
const MIN_LENS = 15;
const MAX_LENS = 85;

function chapterOpacity(distance: number) {
  const fade = clamp((distance - .20) / .42, 0, 1);
  return 1 - fade * fade * (3 - 2 * fade);
}

export function AcousticCinema() {
  const pinned = useSyncExternalStore(subscribe, isPinned);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const actCopy = useRef<(HTMLElement | null)[]>([]);
  const actButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const frame = useRef<ReturnType<typeof mountCanvas>>(undefined);
  const progress = useRef(0);
  const lens = useRef({ value: DEFAULT_LENS_X, velocity: 0 });
  const lensTarget = useRef(DEFAULT_LENS_X);
  const activePointer = useRef<number | null>(null);
  const activeActRef = useRef(0);
  const [activeAct, setActiveAct] = useState(0);
  const [lensValue, setLensValue] = useState(DEFAULT_LENS_X * 100);
  const [lensVisible, setLensVisible] = useState(false);

  function updateProgress(value: number) {
    progress.current = value;
    const act = Math.round(value);
    if (activeActRef.current !== act) {
      activeActRef.current = act;
      setActiveAct(act);
    }
    setLensVisible(value >= .5 && value <= 1.6);
    actCopy.current.forEach((element, index) => {
      if (element) {
        element.style.opacity = String(chapterOpacity(Math.abs(value - index)));
        element.style.transform = `translateY(${clamp(index - value, -1, 1) * 8}px)`;
      }
      actButtons.current[index]?.style.setProperty('--chapter-fill', String(clamp(value - index + 1, 0, 1)));
    });
    frame.current?.invalidate();
  }

  useLayoutEffect(() => {
    const root = section.current!;
    const sticky = stage.current!;
    if (!pinned) {
      updateProgress(activeActRef.current);
      return;
    }
    const readScroll = () => {
      const distance = Math.max(1, root.offsetHeight - sticky.offsetHeight);
      const value = 3 * clamp(-root.getBoundingClientRect().top / distance, 0, 1);
      if (value !== progress.current) updateProgress(value);
    };
    const task = observeFrame(sticky, readScroll);
    const layout = new ResizeObserver(task.invalidate);
    layout.observe(root);
    layout.observe(sticky);
    window.addEventListener('scroll', task.invalidate, { passive: true });
    readScroll();
    return () => {
      layout.disconnect();
      window.removeEventListener('scroll', task.invalidate);
      task.dispose();
    };
  }, [pinned]);

  useLayoutEffect(() => {
    let time = 0;
    frame.current = mountCanvas(canvas.current!, ({ ctx, width, height, dt, colors }) => {
      time += dt;
      const still = reducedMotion.matches;
      const lensX = still ? lensTarget.current : stepSpring(lens.current, lensTarget.current, dt);
      if (still) {
        lens.current.value = lensX;
        lens.current.velocity = 0;
      }
      if (handle.current) handle.current.style.transform = `translateX(${width * lensX}px)`;
      drawCinemaStage(ctx, width, height, { progress: progress.current, lensX, time: still ? 0 : time, colors });
    });
    return () => frame.current?.dispose();
  }, []);

  function selectAct(index: number) {
    if (!pinned) {
      updateProgress(index);
      return;
    }

    const root = section.current!;
    const start = window.scrollY + root.getBoundingClientRect().top;
    const distance = root.offsetHeight - stage.current!.offsetHeight;
    window.scrollTo({ top: start + distance * index / 3, behavior: 'smooth' });
  }

  function handleRailKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = CINEMA_ACTS.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % CINEMA_ACTS.length; break;
      case 'ArrowLeft': next = (index + last) % CINEMA_ACTS.length; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    actButtons.current[next]?.focus({ preventScroll: true });
    selectAct(next);
  }

  function moveLens(percent: number) {
    const value = clamp(Math.round(percent), MIN_LENS, MAX_LENS);
    lensTarget.current = value / 100;
    setLensValue(value);
    frame.current?.invalidate();
  }

  function dragLens(event: PointerEvent<HTMLDivElement>) {
    const bounds = plot.current!.getBoundingClientRect();
    moveLens(100 * (event.clientX - bounds.left) / bounds.width);
  }

  const legend = legends[activeAct];
  return (
    <section id="cinema" className="cinema" ref={section} aria-label="声音剧场">
      <div className="cinema-stage shell" ref={stage}>
        <div className="cinema-narrative">
          {CINEMA_ACTS.map((act, index) => (
            <article className="cinema-act" key={act.id} aria-hidden={index !== activeAct}
              ref={node => { actCopy.current[index] = node; }}>
              <h2 id={`act-title-${act.id}`}>{act.title}</h2>
              <p>{narrative[index]}</p>
            </article>
          ))}
        </div>

        <div className="cinema-rail" role={pinned ? 'group' : 'tablist'} aria-label="剧场章节">
          {CINEMA_ACTS.map((act, index) => (
            <button type="button" key={act.id} id={`act-button-${act.id}`}
              ref={node => { actButtons.current[index] = node; }}
              role={pinned ? undefined : 'tab'} tabIndex={pinned || activeAct === index ? 0 : -1}
              aria-selected={pinned ? undefined : activeAct === index}
              aria-current={pinned && activeAct === index ? 'step' : undefined}
              aria-controls="acoustic-plate"
              onClick={() => selectAct(index)} onKeyDown={event => handleRailKeys(event, index)}>
              <span>{act.numeral}</span><span>{act.title}</span>
            </button>
          ))}
        </div>

        <figure id="acoustic-plate" className="cinema-figure" data-lens={lensVisible}
          role={pinned ? undefined : 'tabpanel'} aria-labelledby={`act-title-${CINEMA_ACTS[activeAct].id}`}>
          <div className="cinema-viewport" ref={plot}>
            <canvas className="cinema-canvas" ref={canvas} aria-hidden="true" />
            <div className="cinema-legend"><span>{legend[0]}</span><span>{legend[1]}</span></div>
            <div className="cinema-handle" ref={handle} aria-hidden="true"
              onPointerDown={event => {
                if (!lensVisible || !event.isPrimary || event.button !== 0) return;
                activePointer.current = event.pointerId;
                event.currentTarget.setPointerCapture(event.pointerId);
                event.currentTarget.dataset.dragging = 'true';
                dragLens(event);
              }}
              onPointerMove={event => {
                if (event.pointerId === activePointer.current) dragLens(event);
              }}
              onLostPointerCapture={event => {
                if (event.pointerId !== activePointer.current) return;
                activePointer.current = null;
                delete event.currentTarget.dataset.dragging;
              }} />
          </div>
          <figcaption className="cinema-caption">
            <p>{captions[activeAct]}</p>
            <div className="lens-control">
              <label htmlFor="purity-lens">光学透镜</label>
              <input id="purity-lens" type="range" min={MIN_LENS} max={MAX_LENS} step={1}
                disabled={!lensVisible} value={lensValue} aria-valuetext={`位置 ${lensValue}%`}
                onChange={event => moveLens(event.currentTarget.valueAsNumber)} />
              <output htmlFor="purity-lens" aria-hidden="true">{lensValue}%</output>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
