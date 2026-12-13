export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

const paletteKeys = ['anchor', 'primary', 'accent', 'soft', 'highlight', 'trace-grid', 'muted'] as const;
export type Palette = Record<(typeof paletteKeys)[number], string>;

let palette: Palette;
let paletteUntil = 0;
let paletteDirty = true;
let frame = 0;
let previous: number | undefined;

interface Task {
  active: boolean;
  dirty: boolean;
  animated: boolean;
  draw: (dt: number, colors: Palette) => void;
}

const tasks = new Set<Task>();

function needsFrame(task: Task) {
  return task.active && (task.dirty || (task.animated && !reducedMotion.matches));
}

function schedule() {
  if (!frame && document.visibilityState === 'visible' && [...tasks].some(needsFrame)) {
    frame = requestAnimationFrame(tick);
  }
}

function tick(now: number) {
  frame = 0;
  if (document.visibilityState !== 'visible') return;
  if (previous !== undefined && now - previous < 1000 / 60 - 0.5) {
    schedule();
    return;
  }
  const dt = previous === undefined ? 0 : clamp((now - previous) / 1000, 0, .033);
  previous = now;
  if (paletteUntil || paletteDirty) {
    const style = getComputedStyle(document.documentElement);
    palette = Object.fromEntries(paletteKeys.map(key => [key, style.getPropertyValue('--' + key).trim()])) as Palette;
    paletteDirty = false;
    if (now >= paletteUntil) paletteUntil = 0;
  }
  for (const task of tasks) {
    if (needsFrame(task) || (task.active && paletteUntil)) {
      task.dirty = false;
      task.draw(reducedMotion.matches ? 0 : dt, palette);
      if (task.active && paletteUntil) task.dirty = true;
    }
  }
  schedule();
  if (!frame) previous = undefined;
}

function redraw() {
  for (const task of tasks) task.dirty = true;
  schedule();
}

export function invalidatePalette() {
  paletteDirty = true;
  paletteUntil = reducedMotion.matches ? 0 : performance.now() + 280;
  redraw();
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = undefined;
  } else redraw();
});
reducedMotion.addEventListener('change', invalidatePalette);

function register(element: HTMLElement, draw: Task['draw'], animated: boolean) {
  const task = { draw, active: !('IntersectionObserver' in window), dirty: true, animated };
  tasks.add(task);
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    task.active = entry.isIntersecting;
    task.dirty = true;
    schedule();
  }) : undefined;
  observer?.observe(element);
  schedule();
  return {
    invalidate() {
      task.dirty = true;
      schedule();
    },
    setAnimated(value: boolean) {
      if (task.animated === value) return;
      task.animated = value;
      if (value) this.invalidate();
    },
    dispose() {
      observer?.disconnect();
      tasks.delete(task);
    },
  };
}

export function observeFrame(element: HTMLElement, draw: (dt: number) => void) {
  return register(element, draw, false);
}

type CanvasDraw = (frame: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dt: number;
  colors: Palette;
}) => void;

export function mountCanvas(canvas: HTMLCanvasElement, draw: CanvasDraw) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.dataset.unavailable = 'true';
    return;
  }
  let width = 0;
  let height = 0;
  const task = register(canvas, (dt, colors) => {
    if (!width || !height) return;
    const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    draw({ ctx, width, height, dt, colors });
  }, true);
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    task.invalidate();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('resize', resize);
  resize();
  return {
    invalidate: task.invalidate,
    dispose() {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      task.dispose();
    },
  };
}
