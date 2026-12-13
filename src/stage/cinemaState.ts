import { clamp } from '../canvas/frameClock';

export const chapters = [
  { id: 'origin', label: '原初之光', p: 0 },
  { id: 'lens', label: '折射透镜', p: .33 },
  { id: 'silence', label: '寂静骨架', p: .597 },
  { id: 'room', label: '听音空间', p: .94 },
  { id: 'gallery', label: '器物画册', p: 1 },
] as const;

export const actAt = (p: number) => p < .22 ? 0 : p < .46 ? 1 : p < .73 ? 2 : 3;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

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

export type Plates = Partial<Record<'a' | 'b' | 'c', HTMLImageElement>>;
const sources = { a: 'studio_a_bevel', b: 'studio_b_dial', c: 'studio_c_room' };
export function loadPlates(invalidate: () => void) {
  const plates: Plates = {};
  const requested = new Set<keyof Plates>();
  const load = (key: keyof Plates) => {
    if (requested.has(key)) return;
    requested.add(key);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      plates[key] = image;
      invalidate();
    };
    image.src = 'assets/studio/' + sources[key] + '.jpg';
  };
  return (p: number) => {
    if (p < .69) load('a');
    if (p > .38) load('b');
    if (p > .57) load('c');
    return plates;
  };
}

// All positions are CSS pixels, including the two shared points of tangency.
// The projected circle is identical on either side of each material cut.
export function sampleScene(w: number, h: number, p: number, lensX: number, paper: number) {
  const short = Math.min(w, h);
  const portrait = h > w;
  const opening = smooth(.01, .235, p);
  const grow = smooth(.174, .245, p);
  const push = smooth(.409, .463, p);
  const radius = short * .23;
  const x = lensX * w;
  const y = .519 * h;
  const r = mix(radius * (.32 + .68 * grow), short * .669, push);
  // Keep the bright two o'clock reflection in frame for off-centre grabs.
  const cx = mix(x, clamp(x - r * .33, .045 * w, w - r * .91), push);
  const cy = y + r * push * .16;
  const zoom = 1 + .17 * opening + .53 * push;
  const aw = Math.max(w * 1.085, h * (portrait ? 1.07 : 16 / 9)) * zoom;
  const ah = aw * 9 / 16;
  const bx = mix(w * (portrait ? .59 : .69), w * .565, opening);
  const by = mix(h * (portrait ? .664 : .513), y, opening);
  const bevelX = mix(bx, cx + (bx - x) * 1.45, push);
  const bevelY = mix(by, cy + (by - y) * 1.45, push);
  const plate = [bevelX - aw * .65, bevelY - ah * .491, aw, ah];
  const metal = smooth(.46, .507, p);
  const glide = smooth(.485, .596, p);
  const rise = smooth(.625, .699, p);
  const dip = smooth(.486, .537, p);
  const tilt = 1 - .69 * dip + .35 * smooth(.537, .596, p) + .34 * rise;
  const dialSize = short * 1.006;
  const rad = mix(mix(r, Math.min(w * .2, h * .258), glide), dialSize * .388, rise);
  const tx = mix(mix(cx, w * .5 - rad * 1.115, glide), w * .5, rise);
  const ty = mix(mix(cy, h * .397, glide), h * .5, rise);
  const depth = rad * .45 * Math.sqrt(Math.max(0, 1 - tilt * tilt));
  const tangent = mix(.62, .594, portrait ? 1 : 0) * h;
  const dial = smooth(.676, .73, p);
  const descend = smooth(.731, .804, p);
  const room = smooth(.762, .837, p);
  const pull = smooth(.818, .94, p);
  const focus = smooth(.94, 1, p);
  return {
    w, h, short, portrait, p, paper, plate, bevelX, bevelY, opening, grow, push,
    lens: { x: cx, y: cy, r }, metal, glide, rise, tilt, depth, tx, ty, rad,
    dial, dialSize, tangent, descend, room, pull, focus,
  };
}

export type Scene = ReturnType<typeof sampleScene>;
export interface Renderer {
  draw: (s: Scene, plates: Plates, dpr: number) => void;
  dispose: () => void;
}
