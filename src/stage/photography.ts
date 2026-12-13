import { HARDWARE_PRODUCTS } from '../content/catalog';
import { mix, smooth, type Scene, type Plates } from './cinemaState';

export type Context = CanvasRenderingContext2D;
export function surface() {
  return document.createElement('canvas').getContext('2d')!;
}

export function resize(ctx: Context, s: Scene, dpr: number) {
  const width = Math.round(s.w * dpr), height = Math.round(s.h * dpr);
  if (ctx.canvas.width !== width || ctx.canvas.height !== height) {
    ctx.canvas.width = width;
    ctx.canvas.height = height;
  }
  ctx.setTransform(width / s.w, 0, 0, height / s.h, 0, 0);
}

export function color(a: number[], b: number[], t: number, alpha = 1) {
  return 'rgba(' + a.map((n, i) => Math.round(mix(n, b[i], t))).join(',') + ',' + alpha + ')';
}

export function gradient(g: CanvasGradient, colors: string[]) {
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

export function halo(ctx: Context, x: number, y: number, rx: number, ry: number, shade: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  ctx.fillStyle = gradient(ctx.createRadialGradient(0, 0, 0, 0, 0, 1), [shade, 'transparent']);
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

const units = [...HARDWARE_PRODUCTS].sort((a, b) => a.widthMm - b.widthMm);
const gap = 29;
const span = units.reduce((acc, unit) => acc + unit.widthMm + gap, -gap);

function lineup(ctx: Context, x: number, y: number, width: number, s: Scene) {
  const scale = width / span;
  const depth = mix(.14, .066, s.pull);
  for (const unit of units) {
    const w = unit.widthMm * scale, h = unit.heightMm * scale;
    const d = depth * w;
    if (x < s.w && x + w > 0) {
      ctx.save();
      ctx.translate(x, y);
      halo(ctx, w * .43, 0, w * .83, h * .37, '#000');
      ctx.fillStyle = 'rgba(0,0,0,.9)';
      ctx.fillRect(0, -h * .06, w, h * .09);
      // Only the envelope is specified by the catalogue. No invented controls.
      ctx.fillStyle = gradient(ctx.createLinearGradient(0, -h - d, 0, -h), ['#211f20', '#474443', '#69635d']);
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(d * .38, -h - d);
      ctx.lineTo(w - d * .38, -h - d);
      ctx.lineTo(w, -h);
      ctx.fill();
      ctx.fillStyle = gradient(ctx.createLinearGradient(0, 0, w, -h), ['#19181b', '#252425', '#333131', '#1d1b1d']);
      ctx.fillRect(0, -h, w, h);
      ctx.fillStyle = gradient(ctx.createLinearGradient(0, 0, w, 0), ['#58545b', '#b3a99b', '#f5d2a7']);
      ctx.fillRect(0, -h, w, Math.max(.74, h * .023));
      ctx.fillStyle = '#b7916d';
      ctx.fillRect(w - .7, -h, .7, h * .93);
      ctx.fillStyle = gradient(ctx.createLinearGradient(0, -h, 0, 0), ['#09070800', '#07060873']);
      ctx.fillRect(0, -h, w, h);
      ctx.restore();
    }
    x += (unit.widthMm + gap) * scale;
  }
}

function room(ctx: Context, s: Scene, plate: HTMLImageElement, dpr: number) {
  const { w, h, focus, pull, paper, portrait } = s;
  // The photographed lip is at 67.7%, door at 77.6%, and the leather at 67%, 79%.
  const full = portrait ? w * 1.36 : Math.max(w, h * 1.53);
  const width = full * (1 + 6.3 * (1 - pull) ** 2);
  const height = width * 9 / 16;
  const first = portrait ? .151 : .084;
  const x = mix(.36 * w - (first + .016) * width, .5 * (w - width), pull);
  const y = s.tangent + h * .042 * (1 - pull) - height * .677;
  const lip = y + height * .677;
  ctx.save();
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, w, h);
  // Depth of field changes with a fixed projection after the dolly stops.
  const blur = (1 - pull) * 4 + focus * 3.6;
  ctx.filter = blur > .1 ? 'blur(' + blur * dpr + 'px)' : 'none';
  // Bound the blur buffer to the visible crop, even in the close-up.
  const left = Math.max(x, -24), top = Math.max(y, -24);
  const dw = Math.min(x + width, w + 24) - left;
  const dh = Math.min(y + height, h + 24) - top;
  const sx = plate.naturalWidth / width, sy = plate.naturalHeight / height;
  ctx.drawImage(plate, (left-x)*sx, (top-y)*sy, dw*sx, dh*sy, left, top, dw, dh);
  ctx.filter = 'none';
  ctx.fillStyle = 'rgba(6,5,8,' + (.1 + .36 * focus) + ')';
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = (1 - .64 * focus) * smooth(.755, .804, s.p);
  if (focus > 0) ctx.filter = 'blur(' + focus * 3.5 * dpr + 'px)';
  lineup(ctx, x + width * first, lip, width * (.722 - first), s);
  ctx.globalAlpha = 1;
  ctx.filter = 'none';

  // Bring back the original, unsoftened chair and grade its existing highlights.
  if (pull > .72) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    ctx.beginPath();
    ctx.moveTo(.612, 1);
    ctx.lineTo(.612, .824);
    ctx.quadraticCurveTo(.612, .795, .636, .792);
    ctx.lineTo(.81, .747);
    ctx.lineTo(.83, .633);
    ctx.lineTo(1, .658);
    ctx.lineTo(1, 1);
    ctx.clip();
    ctx.globalAlpha = smooth(.72, 1, pull) * (.42 + .58 * focus);
    ctx.filter = 'brightness(' + (.76 + focus * .64) + ')';
    ctx.drawImage(plate, 0, 0, 1, 1);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = focus;
    ctx.translate(.681, .785);
    ctx.rotate(-.145);
    halo(ctx, 0, 0, .14, .042, '#ffb669a0');
    halo(ctx, 0, 0, .115, .007, '#ffdea3f0');
    ctx.restore();
  }
  ctx.fillStyle = gradient(ctx.createLinearGradient(0, y, 0, y + height), [
    '#09090b', 'transparent', 'transparent', 'transparent', 'transparent', 'transparent', '#09090b',
  ]);
  ctx.fillRect(0, y, w, height);
  if (paper) {
    const light = color([11, 11, 14], [245, 242, 235], paper);
    const edge = Math.max(h * .19, y + height * .16);
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, edge * .25, 0, edge), [light, 'transparent']);
    ctx.fillRect(0, 0, w, edge);
    const lower = Math.min(h * .92, y + height * .94);
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, lower - h * .05, 0, lower + h * .067), ['transparent', light]);
    ctx.fillRect(0, lower - h * .05, w, h);
  }
  ctx.restore();
}

export function closingShot(ctx: Context, s: Scene, photos: Plates, dpr: number) {
  const { w, h, paper, room: reveal, descend, dialSize, tangent } = s;
  const bg = color([11, 11, 14], [245, 242, 235], paper);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (photos.c && reveal > 0) room(ctx, s, photos.c, dpr);
  if (reveal >= 1 || !photos.b) return;

  const size = dialSize * (1 + 1.46 * descend);
  const x = w / 2;
  const r = size * .388;
  const y = mix(h / 2, tangent - r + h * .042, descend) - h * .71 * smooth(.804, .837, s.p);
  ctx.save();
  if (reveal > 0) {
    // Reveal the wood from the lower tangent, with the dial still occluding it.
    const boundary = mix(h * 1.2, -h * .36, reveal);
    ctx.beginPath();
    ctx.rect(0, 0, w, Math.max(0, boundary));
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.clip();
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(photos.b, x - size / 2, y - size / 2, size, size);
  const mask = ctx.createRadialGradient(x, y, r * .99, x, y, size * .5);
  mask.addColorStop(0, 'transparent');
  mask.addColorStop(1, bg);
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
