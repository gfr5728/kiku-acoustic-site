import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { clamp, observeFrame, reducedMotion } from '../canvas/frameClock';
import { RELAY_COPY } from '../content/catalog';

const lastStep = 127;
const initialStep = 88;
const decibels = (step: number) => -.5 * (lastStep - step);
const rotation = (step: number) => -135 + 270 * step / lastStep;
const level = (step: number) => 10 ** (decibels(step) / 20);
const ticks = Array.from({ length: 37 }, (_, i) => -135 + i * 7.5);
const cells = Array.from({ length: 128 }, (_, i) => i);

export function RelayAttenuator() {
  const [step, setStep] = useState(initialStep);
  const instrument = useRef<HTMLDivElement>(null);
  const rotor = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const target = useRef({ angle: rotation(step), level: level(step) });
  const wake = useRef<() => void>(() => {});
  const drag = useRef<{ id: number; lastAngle: number; travel: number } | null>(null);

  useEffect(() => {
    const element = instrument.current;
    const knob = rotor.current;
    const levelBar = meter.current;
    if (!element || !knob || !levelBar) return;
    let angle = target.current.angle;
    let amplitude = target.current.level;
    let velocity = 0;
    const task = observeFrame(element, dt => {
      const desired = target.current;
      if (reducedMotion.matches) {
        angle = desired.angle;
        amplitude = desired.level;
        velocity = 0;
      } else {
        // Two bounded semi-implicit substeps keep the rotor stable at the frame cap.
        const h = dt / 2;
        for (let i = 0; i < 2; i++) {
          velocity += h * (220 * (desired.angle - angle) - 30 * velocity);
          angle += h * velocity;
        }
        amplitude += (desired.level - amplitude) * (1 - Math.exp(-dt / .045));
      }
      if (Math.abs(desired.angle - angle) < .01 && Math.abs(velocity) < .08) {
        angle = desired.angle;
        velocity = 0;
      }
      if (Math.abs(desired.level - amplitude) < .001) amplitude = desired.level;
      knob.style.transform = `rotate(${angle}deg)`;
      levelBar.style.transform = `scaleX(${amplitude})`;
      task.setAnimated(angle !== desired.angle || amplitude !== desired.level);
    });
    wake.current = () => {
      task.setAnimated(true);
      task.invalidate();
    };
    return () => {
      wake.current = () => {};
      task.dispose();
    };
  }, []);

  function commit(next: number) {
    const value = clamp(Math.round(next), 0, lastStep);
    target.current = { angle: rotation(value), level: level(value) };
    if (reducedMotion.matches) {
      if (rotor.current) rotor.current.style.transform = `rotate(${target.current.angle}deg)`;
      if (meter.current) meter.current.style.transform = `scaleX(${target.current.level})`;
    }
    setStep(value);
    wake.current();
  }

  function pointerAngle(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return Math.atan2(event.clientX - rect.left - rect.width / 2, rect.top + rect.height / 2 - event.clientY) * 180 / Math.PI;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId === drag.current?.id) drag.current = null;
  }

  return (
    <section id="attenuator" className="section relay-section" aria-labelledby="relay-title">
      <div className="shell">
        <header className="section-heading"><p className="eyebrow">{RELAY_COPY.eyebrow}</p><h2 id="relay-title">{RELAY_COPY.title}</h2></header>
        <div className="relay-instrument prism-surface" ref={instrument}>
          <div className="relay-mechanism">
            <p className="eyebrow">{RELAY_COPY.instrument}</p>
            <div className="dial-area">
              <svg viewBox="0 0 240 240" className="dial-ticks" aria-hidden="true">
                {ticks.map((angle, i) => <line key={angle} x1="120" x2="120" y1="12"
                  y2={i % 6 === 0 ? 24 : 18} transform={`rotate(${angle} 120 120)`} className={i % 6 === 0 ? 'major' : undefined} />)}
              </svg>
              <div className="dial-control" tabIndex={0} role="slider" aria-label={RELAY_COPY.step}
                aria-valuemin={0} aria-valuemax={127} aria-valuenow={step} aria-valuetext={`${decibels(step).toFixed(1)} dB`}
                onKeyDown={event => {
                  const values: Record<string, number> = { ArrowRight: step + 1, ArrowUp: step + 1,
                    ArrowLeft: step - 1, ArrowDown: step - 1, Home: 0, End: lastStep };
                  if (!Object.hasOwn(values, event.key)) return;
                  event.preventDefault();
                  commit(values[event.key]);
                }}
                onPointerDown={event => {
                  if (drag.current || !event.isPrimary || event.button !== 0) return;
                  const angle = pointerAngle(event);
                  drag.current = { id: event.pointerId, lastAngle: angle, travel: angle };
                  event.currentTarget.setPointerCapture(event.pointerId);
                  commit((angle + 135) / 270 * lastStep);
                }}
                onPointerMove={event => {
                  const active = drag.current;
                  if (active?.id !== event.pointerId) return;
                  const angle = pointerAngle(event);
                  active.travel = clamp(active.travel + (angle - active.lastAngle + 540) % 360 - 180, -180, 180);
                  active.lastAngle = angle;
                  commit((active.travel + 135) / 270 * lastStep);
                }}
                onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
                <span className="dial-rotor" ref={rotor} style={{ transform: `rotate(${rotation(initialStep)}deg)` }}><span /></span>
              </div>
              <span className="dial-min" aria-hidden="true">0</span><span className="dial-max" aria-hidden="true">127</span>
            </div>
            <div className="relay-buttons">
              <button type="button" className="icon-button" aria-label={RELAY_COPY.minus} disabled={step === 0}
                onClick={() => commit(step - 1)}><Minus size={18} aria-hidden="true" /></button>
              <span className="step-count">{String(step).padStart(3, '0')} / 127</span>
              <button type="button" className="icon-button" aria-label={RELAY_COPY.plus} disabled={step === lastStep}
                onClick={() => commit(step + 1)}><Plus size={18} aria-hidden="true" /></button>
            </div>
          </div>
          <div className="relay-display">
            <div className="relay-display-head">
              <output className="db-readout">{decibels(step).toFixed(1)} <small>dB</small></output>
              <span className="plot-badge">{RELAY_COPY.schematic}</span>
            </div>
            <div className="led-matrix" aria-hidden="true">
              {cells.map(i => <span key={i} data-current={i === step} />)}
            </div>
            <div className="meter-label"><span>{RELAY_COPY.level}</span><span>{(level(step) * 100).toFixed(1)}%</span></div>
            <div className="level-track" aria-hidden="true"><span ref={meter} style={{ transform: `scaleX(${level(initialStep)})` }} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
