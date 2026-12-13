import { mountCanvas } from './frameClock';

export type LabMode = 'conventional' | 'kiku';
export const firstSample = -64;
export const sampleCount = 193;
const tau = 2 * Math.PI;
const taps = Array.from({ length: 65 }, (_, i) => {
  const k = i - 32;
  const x = .23 * k;
  const sinc = x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
  return .23 * sinc * (.5 + .5 * Math.cos(Math.PI * k / 32));
});
const gain = taps.reduce((sum, tap) => sum + tap, 0);

export const responses = {
  conventional: Array.from({ length: sampleCount }, (_, i) =>
    taps.reduce((sum, tap, j) => j - 32 <= i + firstSample ? sum + tap / gain : sum, 0)),
  kiku: Array.from({ length: sampleCount }, (_, i) => {
    const n = i + firstSample;
    return n < 0 ? 0 : 1 - Math.exp(-(n + 1) / 3.5);
  }),
};

export const preRinging = {
  conventional: Math.max(...responses.conventional.slice(0, -firstSample).map(Math.abs)),
  kiku: 0,
};

export function phasePoints(mode: LabMode, angle: number, time: number) {
  const alpha = angle * Math.PI / 180;
  const beta = tau * (time / 4 % 1);
  return Array.from({ length: 8 }, (_, j) => {
    const phi = j * Math.PI / 4;
    const isKiku = mode === 'kiku';
    const amplitude = isKiku ? .72 + .02 * Math.cos(phi) : .70 + .09 * Math.cos(phi);
    const error = (isKiku ? .045 : .42) * Math.sin(phi + alpha) +
      (isKiku ? .012 : .16) * Math.sin(2 * phi + beta);
    return { x: amplitude * Math.cos(alpha + error), y: amplitude * Math.sin(alpha + error), error };
  });
}

// The eight evenly spaced phases make the RMS invariant with angle and time.
export const phaseRms = {
  conventional: Math.hypot(.42, .16) / Math.SQRT2 * 180 / Math.PI,
  kiku: Math.hypot(.045, .012) / Math.SQRT2 * 180 / Math.PI,
};

type LabState = { mode: LabMode; angle: number };
const modes = ['conventional', 'kiku'] as const;

export function startScope(canvas: HTMLCanvasElement, state: () => LabState) {
  let time = 0;
  return mountCanvas(canvas, ({ ctx, width, height, dt, colors }) => {
    time += dt;
    const { mode } = state();
    const left = 33;
    const right = width - 19;
    const top = 21;
    const bottom = height - 29;
    const x = (n: number) => left + (n - firstSample) / (sampleCount - 1) * (right - left);
    const y = (a: number) => bottom - (a + .15) / 1.30 * (bottom - top);

    function line(x1: number, y1: number, x2: number, y2: number) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.soft;
    ctx.strokeStyle = colors['trace-grid'];
    for (const n of [-64, -32, 0, 32, 64, 96, 128]) {
      line(x(n), top, x(n), bottom);
      ctx.fillText(String(n), x(n), bottom + 17);
    }
    ctx.textAlign = 'right';
    for (const amplitude of [0, .25, .5, .75, 1]) {
      line(left, y(amplitude), right, y(amplitude));
      ctx.fillText(String(amplitude), left - 5, y(amplitude) + 3);
    }

    ctx.strokeStyle = colors.accent;
    ctx.globalAlpha = .43;
    line(x(0), top, x(0), bottom);
    ctx.beginPath();
    ctx.moveTo(left, y(0));
    ctx.lineTo(x(0), y(0));
    ctx.lineTo(x(0), y(1));
    ctx.lineTo(right, y(1));
    ctx.stroke();

    for (const trace of [...modes.filter(item => item !== mode), mode]) {
      ctx.globalAlpha = trace === mode ? 1 : .32;
      ctx.strokeStyle = trace === 'kiku' ? colors.highlight : colors.soft;
      ctx.lineWidth = trace === mode ? 2 : 1;
      ctx.setLineDash(trace === 'conventional' ? [4, 3] : []);
      ctx.beginPath();
      responses[trace].forEach((amplitude, i) => {
        if (i === 0) ctx.moveTo(x(firstSample), y(amplitude));
        else ctx.lineTo(x(i + firstSample), y(amplitude));
      });
      ctx.stroke();
    }

    ctx.setLineDash([]);
    const cursor = Math.floor(sampleCount * (time / 4 % 1));
    const cursorX = x(cursor + firstSample);
    ctx.globalAlpha = .45;
    ctx.strokeStyle = colors.highlight;
    ctx.lineWidth = 1;
    line(cursorX, top, cursorX, bottom);
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.highlight;
    ctx.beginPath();
    ctx.arc(cursorX, y(responses[mode][cursor]), 2.7, 0, tau);
    ctx.fill();
  });
}

export function startConstellation(canvas: HTMLCanvasElement, state: () => LabState) {
  let time = 0;
  return mountCanvas(canvas, ({ ctx, width, height, dt, colors }) => {
    time += dt;
    const { mode, angle } = state();
    const cx = width / 2;
    const cy = height / 2;
    const radius = .42 * Math.min(width, height);
    ctx.strokeStyle = colors['trace-grid'];
    for (const ring of [.25, .5, .75, 1]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * ring, 0, tau);
      ctx.stroke();
    }
    for (let j = 0; j < 8; j++) {
      const theta = j * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius * Math.cos(theta), cy - radius * Math.sin(theta));
      ctx.stroke();
    }
    const alpha = angle * Math.PI / 180;
    ctx.strokeStyle = colors.accent;
    ctx.globalAlpha = .4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + radius * Math.cos(alpha), cy - radius * Math.sin(alpha));
    ctx.stroke();

    for (const trace of [...modes.filter(item => item !== mode), mode]) {
      const points = phasePoints(trace, angle, time);
      const mean = points.reduce((sum, point) => ({ x: sum.x + point.x / 8, y: sum.y + point.y / 8 }), { x: 0, y: 0 });
      const isKiku = trace === 'kiku';
      ctx.strokeStyle = ctx.fillStyle = isKiku ? colors.highlight : colors.soft;
      ctx.globalAlpha = trace === mode ? 1 : .42;
      ctx.lineWidth = trace === mode ? 1.7 : 1;
      ctx.setLineDash(isKiku ? [] : [4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius * mean.x, cy - radius * mean.y);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const point of points) {
        const x = cx + radius * point.x;
        const y = cy - radius * point.y;
        ctx.beginPath();
        if (isKiku) {
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x + 4, y);
          ctx.lineTo(x, y + 4);
          ctx.lineTo(x - 4, y);
          ctx.closePath();
          ctx.stroke();
        } else {
          ctx.arc(x, y, 2.7, 0, tau);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
  });
}
