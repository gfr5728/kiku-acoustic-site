import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { clamp, observeFrame, reducedMotion } from '../canvas/frameClock';
import { stepSpring } from '../stage/cinemaState';

const last = 127;
const sweep = 270;
const initial = 79;
const plate = 'assets/studio/studio_b_dial.jpg';

interface Grab {
  id: number;
  cx: number;
  cy: number;
  size: number;
  angle: number;
  x: number;
  y: number;
  linear: boolean;
  position: number;
}

export function Attenuator() {
  const [step, setStep] = useState(initial);
  const dial = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const rotor = useRef<HTMLDivElement>(null);
  const level = useRef<HTMLSpanElement>(null);
  const grab = useRef<Grab | null>(null);
  const target = useRef(initial);
  const invalidate = useRef(() => {});
  const db = ((step - last) / 2).toFixed(1);

  useLayoutEffect(() => {
    const spring = { value: initial, velocity: 0 };
    function paint() {
      const fraction = spring.value / last;
      rotor.current!.style.transform = `rotate(${(fraction - .5) * sweep}deg)`;
      level.current!.style.transform = `translateX(${(fraction - 1) * 100}%)`;
    }
    paint();
    const task = observeFrame(dial.current!, dt => {
      const delta = target.current - spring.value;
      const k = grab.current ? 52 : 30;
      // Constrain momentum on reversal so the analytical spring cannot cross its new target.
      spring.velocity = clamp(spring.velocity, Math.min(0, k * delta), Math.max(0, k * delta));
      const settled = reducedMotion.matches || Math.abs(delta) < .004;
      if (settled) {
        spring.value = target.current;
        spring.velocity = 0;
      } else {
        stepSpring(spring, target.current, dt, k);
      }
      paint();
      task.setAnimated(!settled);
    });
    invalidate.current = task.invalidate;
    return task.dispose;
  }, []);

  useLayoutEffect(() => {
    target.current = step;
    invalidate.current();
  }, [step]);

  function start(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    const { left, top, width } = e.currentTarget.getBoundingClientRect();
    const cx = left + width / 2, cy = top + width / 2;
    const x = e.clientX - cx, y = e.clientY - cy;
    if (Math.hypot(x, y) > width / 2) return;
    e.preventDefault();
    range.current?.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = {
      id: e.pointerId, cx, cy, size: width, x, y, position: step,
      angle: Math.atan2(y, x), linear: Math.hypot(x, y) < width * .24,
    };
  }

  function turn(e: PointerEvent<HTMLDivElement>) {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    const x = e.clientX - g.cx, y = e.clientY - g.cy;
    if (g.linear) {
      g.position += (x - g.x - (y - g.y)) / g.size * last;
    } else {
      if (Math.hypot(x, y) < g.size * .08) return;
      const angle = Math.atan2(y, x);
      const delta = angle - g.angle;
      g.position += Math.atan2(Math.sin(delta), Math.cos(delta)) * 180 / Math.PI * last / sweep;
      g.angle = angle;
    }
    g.x = x;
    g.y = y;
    g.position = clamp(g.position, 0, last);
    setStep(Math.round(g.position));
  }

  return <div className="attenuator">
    <h3 id="dial-title">128 级继电器衰减器</h3>
    <div className="dial" ref={dial} onPointerDown={start} onPointerMove={turn}
      onLostPointerCapture={e => { if (e.pointerId === grab.current?.id) grab.current = null; }}>
      {/* Keep the bevel's reflection fixed in the room light as the photographed face turns. */}
      <img src={plate} alt="" width="1024" height="1024" draggable={false} />
      <div className="rotor" ref={rotor} aria-hidden="true">
        <img src={plate} alt="" width="1024" height="1024" draggable={false} />
      </div>
      <input type="range" min={0} max={last} step={1} value={step}
        aria-labelledby="dial-title" aria-valuetext={db + ' dB'} ref={range}
        onChange={e => setStep(e.currentTarget.valueAsNumber)} />
    </div>
    <div className="attenuation">
      <button aria-label="减小 0.5 dB" disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}>−</button>
      <output>{db} <span>dB</span></output>
      <button aria-label="增大 0.5 dB" disabled={step === last} onClick={() => setStep(s => Math.min(last, s + 1))}>+</button>
    </div>
    <div className="level" aria-hidden="true"><span ref={level} /></div>
  </div>;
}
