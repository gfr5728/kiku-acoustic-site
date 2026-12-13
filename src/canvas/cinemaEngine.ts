import { clamp } from './frameClock';
import type { Palette } from './frameClock';
import { HARDWARE_PRODUCTS } from '../content/catalog';

type Point = readonly [number, number];
type Path = Point[];
type Context = CanvasRenderingContext2D;

export interface Spring {
  value: number;
  velocity: number;
}

export function stepSpring(spring: Spring, target: number, dt: number, stiffness = 17) {
  // Analytical critically damped spring. The response is independent of frame rate.
  const offset = spring.value - target;
  const decay = Math.exp(-stiffness * dt);
  const momentum = spring.velocity + stiffness * offset;
  spring.value = target + (offset + momentum * dt) * decay;
  spring.velocity = (spring.velocity - stiffness * momentum * dt) * decay;
  return spring.value;
}

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};
const bell = (x: number) => Math.exp(-x * x);

function stroke(ctx: Context, color: string | CanvasGradient, alpha: number, width = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function line(ctx: Context, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
}

interface RibbonState {
  time: number;
  pointerX: number;
  pointerY: number;
  pointerStrength: number;
  colors: Palette;
}

export function drawHeroRibbon(ctx: Context, width: number, height: number, state: RibbonState) {
  const { time, colors, pointerX, pointerY, pointerStrength } = state;
  const compact = width <= 820;
  const centerX = compact ? .63 : .79;
  const centerY = compact ? height - Math.min(130, height * .18) : height * .52;
  const amplitude = Math.min(height, width * (compact ? 1.4 : .72)) * (compact ? .19 : .33);
  const start = compact ? -.23 : .22;
  const end = 1.12;
  const phase = time * .30;
  const radius = Math.min(134, width * .24);
  const field = ctx.createRadialGradient(width * centerX, centerY, 0, width * centerX, centerY, amplitude * 2);
  field.addColorStop(0, colors.accent);
  field.addColorStop(.45, colors.primary);
  field.addColorStop(1, 'transparent');
  ctx.globalAlpha = .095;
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;

  const silk = ctx.createLinearGradient(width * start, 0, width * end, 0);
  silk.addColorStop(0, 'transparent');
  silk.addColorStop(compact ? .19 : .30, 'transparent');
  silk.addColorStop(.53, colors.accent);
  silk.addColorStop(.72, colors.soft);
  silk.addColorStop(.86, colors.accent);
  silk.addColorStop(1, 'transparent');
  const filament = ctx.createLinearGradient(width * start, 0, width * end, 0);
  filament.addColorStop(0, 'transparent');
  filament.addColorStop(.44, colors.accent);
  filament.addColorStop(.70, colors.highlight);
  filament.addColorStop(.83, colors.muted);
  filament.addColorStop(1, 'transparent');

  for (let strand = -12; strand <= 12; strand++) {
    const s = strand / 12;
    ctx.beginPath();
    for (let sample = 0; sample <= 100; sample++) {
      const u = mix(start, end, sample / 100);
      const x = u * width;
      const t = (u - centerX) * (compact ? 1.28 : 1.8);
      const fold = Math.sin(6.5 * t + s * .87 + phase) * bell(t * 1.24);
      const twist = Math.sin(13 * t - s * 1.60 - phase * .61) * .18 * bell((t + .06) * 2.5);
      const fan = s * (.17 + .25 * bell((t - .25) * 2));
      const y = centerY + amplitude * (.51 * fold + twist + fan - .26 * t);
      const falloff = bell((x - pointerX) / radius) * bell((y - pointerY) / (radius * .75));
      const separation = pointerStrength * falloff * (s * 18 + Math.tanh((y - pointerY) / 14) * 22);
      if (sample === 0) ctx.moveTo(x, y + separation);
      else ctx.lineTo(x, y + separation);
    }
    const seam = strand === -7 || strand === 0 || strand === 6;
    if (seam) stroke(ctx, filament, .09, 3.4);
    stroke(ctx, seam ? filament : silk, seam ? .68 : .12 + .18 * (1 - Math.abs(s)), seam ? 1.13 : .74);
  }
}

export interface CinemaState {
  progress: number;
  lensX: number;
  time: number;
  colors: Palette;
}

function measurePath(points: Path) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const total = lengths.at(-1)!;
  return lengths.map(length => length / total);
}

function samplePath(points: Path, offsets: number[], samples: number[]) {
  let segment = 1;
  return samples.map(t => {
    while (offsets[segment] < t) segment++;
    const amount = (t - offsets[segment - 1]) / (offsets[segment] - offsets[segment - 1]);
    const [x0, y0] = points[segment - 1];
    const [x1, y1] = points[segment];
    return [mix(x0, x1, amount), mix(y0, y1, amount)] as Point;
  });
}

function pairPaths(blueprint: Path, elevation: Path) {
  const a = measurePath(blueprint);
  const b = measurePath(elevation);
  // Use the same sample sites throughout the morph, including every vertex of both endpoints.
  const samples = [...new Set([...a, ...b, ...Array.from({ length: 47 }, (_, i) => i / 46)])].sort((x, y) => x - y);
  const from = samplePath(blueprint, a, samples);
  const to = samplePath(elevation, b, samples);
  return samples.map((t, index) => ({ t, from: from[index], to: to[index] }));
}

function ring(x: number, y: number, radius: number, angle = Math.PI * 2): Path {
  return Array.from({ length: 41 }, (_, i) => {
    const t = angle * i / 40;
    return [x + radius * Math.cos(t), y + radius * Math.sin(t)];
  });
}

function rectangle(x: number, y: number, w: number, h: number): Path {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
}

const powerPaths: Path[] = [
  ring(150, 90, 35), ring(150, 90, 22), ring(150, 90, 41, Math.PI * 1.77),
  ring(150, 210, 35), ring(150, 210, 22), ring(150, 210, 41, Math.PI * 1.77),
  [[185, 90], [228, 90], [250, 64], [388, 64], [424, 88], [481, 88]],
  [[185, 210], [228, 210], [250, 236], [388, 236], [424, 212], [481, 212]],
];

const armPaths: Path[] = [48, 112, 188, 252].flatMap(y => {
  const sign = y < 150 ? 1 : -1;
  return [
    [[454, y + sign * 14], [494, y + sign * 14], [527, y], [560, y], [590, y - sign * 14],
      [625, y - sign * 14], [655, y], [700, y], [730, y + sign * 18], [786, y + sign * 18]],
    [[524, y + sign * 12], [547, y + sign * 12], [565, y], [582, y]],
    [[620, y - sign * 14], [620, y + sign * 15], [646, y + sign * 15], [670, y]],
  ] as Path[];
});

const groupIds = [
  ['dsd-minipoly'],
  ['kiku-ref-lpsu', 'kiku-studio-amp', 'dsd-studio'],
  ['kiku-ref-amp', 'dsd-reference'],
];

const elevationGroups = groupIds.map((ids, group) => {
  let bottom = 236;
  const x = [29, 170, 473][group];
  return ids.map(id => {
    const { widthMm: width, heightMm: height, category } = HARDWARE_PRODUCTS.find(product => product.id === id)!;
    const y = bottom - height;
    bottom = y - 9;
    return { x, y, width, height, category };
  });
});

const elevations = elevationGroups.flat();
const formPaths: Path[] = elevations.flatMap(({ x, y, width, height, category }) => {
  const face = y + height * .51;
  const control = category === 'amp'
    ? ring(x + width - 26, face, height * .22)
    : rectangle(x + width - height * .65, face - 3, height * .30, 6);
  return [
    rectangle(x, y, width, height),
    [[x + 4, y + 5], [x + width - 4, y + 5], [x + width - 4, y + height - 5]],
    control,
  ];
});
formPaths.push([[29, 250], [813, 250]], [[29, 257], [813, 257]]);

const layoutWidth = 840;
const layoutHeight = 300;
const tracks = [...powerPaths, ...armPaths].map((path, index) => pairPaths(path, formPaths[index]));

function drawField(ctx: Context, width: number, height: number, blend: number, colors: Palette) {
  const left = width * .065;
  const right = width * .935;
  const top = height * .22;
  const bottom = height * .83;
  const count = width < 600 ? 12 : 24;
  ctx.beginPath();
  for (let i = 0; i <= count; i++) {
    const x = mix(left, right, i / count);
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
  }
  for (let i = 0; i <= 6; i++) {
    const y = mix(top, bottom, i / 6);
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
  }
  stroke(ctx, colors['trace-grid'], blend * .78, .75);
}

function drawWave(ctx: Context, width: number, height: number, state: CinemaState, plane: number, dissolve: number) {
  const { colors, lensX, time } = state;
  const visibility = 1 - dissolve;
  if (visibility <= 0) return;

  const zero = mix(.60, .525, plane);
  const baseline = height * .639;
  const amplitude = height * mix(.255, .342, plane);
  const lens = width * lensX;
  const compact = width < 620;
  const aperture = compact ? 10 : 17;
  const edge = lens - aperture;
  const start = width * .065;
  const end = width * .935;
  const dx = Math.max(1, width / 700);

  const drawResponse = (isPure: boolean, ghost: number) => {
    ctx.beginPath();
    for (let x = start; x < end + dx; x += dx) {
      // The pure trace is causal at the boundary, with n measured in visual samples.
      const n = (x / width - zero) * (compact ? 150 : 205);
      const arrival = n < 0 ? 0 : 1 - Math.exp(-(n + 1) / 3.5);
      const ringPhase = n + ghost * 1.4;
      const ringing = .50 * Math.sin(ringPhase * .73) * Math.exp(-Math.abs(ringPhase) / (n < 0 ? 10 : 7.6));
      const ghostJitter = ghost * .031 * Math.sin(n * .62 + time * .95) * bell((n - 3) / 20);
      const smearedStep = 1 / (1 + Math.exp(-n / 2.1)) * .76;
      const y = baseline - amplitude * (isPure ? arrival : smearedStep + ringing + ghostJitter);
      if (x === start) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };

  // At the opening the traveling transient and the chip response share one baseline.
  const pulse = .25 + .14 * Math.sin(time * .65);
  const signal = ctx.createLinearGradient(start, 0, end, 0);
  signal.addColorStop(0, 'transparent');
  signal.addColorStop(.17, colors.soft);
  signal.addColorStop(.55, colors.accent);
  signal.addColorStop(1, 'transparent');

  ctx.save();
  ctx.beginPath();
  const smearEnd = mix(end, edge, plane);
  ctx.rect(start, 0, Math.max(0, smearEnd - start), height);
  ctx.clip();

  for (let i = -2; i <= 2; i++) {
    drawResponse(false, i);
    if (i === 0) stroke(ctx, signal, .115 * visibility, 7);
    stroke(ctx, i === 0 ? signal : colors.accent, visibility * (i === 0 ? .82 : .16), i === 0 ? 1.35 : 1.2);
  }
  ctx.restore();

  if (plane < 1) {
    ctx.beginPath();
    for (let x = start; x <= width * zero; x += dx) {
      const t = (x / width - pulse) * 77;
      const y = baseline - amplitude * .85 * bell(t * .69) * (1 - .39 * t * t);
      if (x === start) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    stroke(ctx, colors.soft, .14 * visibility * (1 - plane), 5);
    stroke(ctx, colors.soft, .94 * visibility * (1 - plane), 1.5);
  }

  if (plane > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(edge, 0, Math.max(0, end - edge), height);
    ctx.clip();
    drawResponse(true, 0);
    stroke(ctx, colors.accent, .10 * plane * visibility, 5.3);
    stroke(ctx, colors.accent, .98 * plane * visibility, 1.65);
    ctx.restore();
  }

  const boundary = width * zero;
  if (plane < 1) {
    const gateWidth = Math.max(5, width * .009);
    const top = height * .26;
    const gateHeight = height * .53;
    ctx.fillStyle = colors.accent;
    ctx.globalAlpha = .10 * (1 - plane);
    ctx.fillRect(boundary - gateWidth / 2, top, gateWidth, gateHeight);
    ctx.globalAlpha = 1;
    line(ctx, boundary + gateWidth / 2, top, boundary + gateWidth / 2, top + gateHeight);
    stroke(ctx, colors.accent, .48 * (1 - plane), .8);
  }
  ctx.setLineDash([3, 5]);
  line(ctx, boundary, height * .24, boundary, height * .82);
  stroke(ctx, colors.muted, .42 * visibility, .8);
  ctx.setLineDash([]);
  ctx.font = '11px SFMono-Regular, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = colors.muted;
  ctx.globalAlpha = .88 * visibility;
  ctx.fillText('t = 0', boundary, height * .82 + 18);
  ctx.globalAlpha = 1;

  if (plane > 0) {
    const top = height * .23;
    const bottom = height * .79;
    const glass = ctx.createLinearGradient(edge, 0, lens + aperture, 0);
    glass.addColorStop(0, colors.accent);
    glass.addColorStop(.22, 'transparent');
    glass.addColorStop(.74, colors.highlight);
    glass.addColorStop(1, colors.accent);
    ctx.beginPath();
    ctx.roundRect(edge, top, aperture * 2, bottom - top, Math.min(aperture, 12));
    ctx.fillStyle = glass;
    ctx.globalAlpha = .22 * plane * visibility;
    ctx.fill();
    stroke(ctx, colors.accent, .64 * plane * visibility, 1);
    for (let i = 1; i < 10; i++) {
      const y = mix(top + 12, bottom - 12, i / 10);
      line(ctx, lens + aperture - 2, y, lens + aperture - (i % 3 ? 5 : 9), y);
      stroke(ctx, colors.accent, .56 * plane * visibility, .8);
    }
    ctx.beginPath();
    ctx.roundRect(lens - 12, bottom - 25, 24, 17, 4);
    ctx.fillStyle = colors.primary;
    ctx.globalAlpha = plane * visibility;
    ctx.fill();
    stroke(ctx, colors.accent, .80 * plane * visibility);
    for (const offset of [-2, 2]) {
      line(ctx, lens + offset, bottom - 21, lens + offset, bottom - 12);
      stroke(ctx, colors.accent, .92 * plane * visibility);
    }
  }
}

function drawArchitecture(ctx: Context, width: number, height: number, state: CinemaState, plane: number, fold: number, form: number) {
  if (plane <= 0) return;
  const { colors, lensX } = state;
  const scale = Math.min(width * .89 / layoutWidth, height * .81 / layoutHeight);
  const left = (width - layoutWidth * scale) / 2;
  const top = (height - layoutHeight * scale) * .53;
  const opacity = mix(.34 * plane, .84, fold);
  const originX = width * Math.max(lensX - .015, .35);
  const originY = height * .635;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (form > .6) {
    for (const { x, y, width: w, height: h } of elevations) {
      const depth = ctx.createLinearGradient(0, top + y * scale, 0, top + (y + h) * scale);
      depth.addColorStop(0, colors.primary);
      depth.addColorStop(1, colors.anchor);
      ctx.fillStyle = depth;
      ctx.globalAlpha = smooth(.60, 1, form);
      ctx.fillRect(left + x * scale, top + y * scale, w * scale, h * scale);
      ctx.globalAlpha = 1;
    }
  }

  for (const [i, points] of tracks.entries()) {
    const angle = i / (tracks.length - 1) - .5;
    const rayEnd = Math.max(0, width * (.94 - Math.abs(angle) * .09) - originX);
    ctx.beginPath();
    for (const { t, from, to } of points) {
      const xDrawing = left + mix(from[0], to[0], form) * scale;
      const yDrawing = top + mix(from[1], to[1], form) * scale;
      const xRay = originX + t * rayEnd;
      const yRay = originY + height * t * (angle * .63 - .20);
      const x = mix(xRay, xDrawing, fold);
      const y = mix(yRay, yDrawing, fold);
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const blueprintDetail = i < 6 ? i % 3 > 0 : i > 7 && (i - 8) % 3 > 0;
    const elevationDetail = i < 18 && i % 3 > 0;
    const detail = mix(Number(blueprintDetail), Number(elevationDetail), form);
    if (detail > 0) stroke(ctx, colors.soft, opacity * detail * .57, .8);
    if (detail < 1) stroke(ctx, colors.accent, opacity * (1 - detail), 1.15);
  }

  const rippleStrength = smooth(.10, .48, fold) * (1 - smooth(.56, 1, fold));
  if (rippleStrength > 0) {
    for (const radius of [49, 60, 72]) {
      for (const y of [90, 210]) {
        ctx.beginPath();
        ctx.ellipse(left + 150 * scale, top + y * scale, radius * scale, radius * scale, 0, 0, Math.PI * 2);
        stroke(ctx, colors.soft, rippleStrength * .21, .75);
      }
    }
  }

  const stillness = smooth(.5, 1, fold) * (1 - form);
  if (stillness > 0) {
    const y = top + 274 * scale;
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const x = 75 + i * 10;
      const ripple = (1 - fold) * 18 * Math.sin(i * 1.1) * bell((i - 9) / 10);
      if (i === 0) ctx.moveTo(left + x * scale, y);
      else ctx.lineTo(left + x * scale, y + ripple * scale);
    }
    stroke(ctx, colors.soft, stillness * .52, .8);
  }

  const ruler = smooth(.76, 1, form);
  if (ruler > 0) {
    ctx.font = '11px SFMono-Regular, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.muted;
    elevationGroups.forEach(([item]) => {
      for (let i = 0; i <= Math.floor(item.width / 10); i++) {
        const x = left + (item.x + i * 10) * scale;
        const y = top + 250 * scale;
        line(ctx, x, y, x, y + (i % 5 === 0 ? 6 : 3));
        stroke(ctx, colors.muted, .45 * ruler, .75);
      }
      ctx.globalAlpha = ruler;
      ctx.fillText(item.width + ' mm', left + (item.x + item.width / 2) * scale, top + 257 * scale + 17);
      ctx.globalAlpha = 1;
    });
  }
}

export function drawCinemaStage(ctx: Context, width: number, height: number, state: CinemaState) {
  const progress = clamp(state.progress, 0, 3);
  const plane = smooth(0, 1, progress);
  const fold = smooth(1, 2, progress);
  const form = smooth(2, 3, progress);
  drawField(ctx, width, height, mix(.34, .92, plane) * (1 - .60 * form), state.colors);
  drawArchitecture(ctx, width, height, state, plane, fold, form);
  drawWave(ctx, width, height, state, plane, fold);
}
