import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { clamp, finePointer, observeFrame, reducedMotion } from '../canvas/frameClock';
import { stepSpring } from '../canvas/cinemaEngine';
import { ATELIER_MATRIX_COPY, HARDWARE_PRODUCTS, MATERIAL_SWATCHES } from '../content/catalog';

const { pcbaStory, editorialEssay, attenuatorStory, minipolyStory, silenceStory } = ATELIER_MATRIX_COPY;
const boardPhoto = HARDWARE_PRODUCTS.find(product => product.id === 'dsd-studio')!.image!;
const anatomyImage = HARDWARE_PRODUCTS.find(product => product.id === 'dsd-minipoly')!.image!;
const lastStep = 127;
const initialStep = 126;
const angleAt = (step: number) => -135 + step * 270 / lastStep;
const decibelsAt = (step: number) => (step - lastStep) / 2;
const steps = Array.from({ length: lastStep + 1 }, (_, index) => index);
const dialTicks = Array.from({ length: 19 }, (_, index) => -135 + index * 15);

function Attenuator() {
  const [step, setStep] = useState(initialStep);
  const dial = useRef<HTMLDivElement>(null);
  const rotor = useRef<HTMLSpanElement>(null);
  const target = useRef(initialStep);
  const drag = useRef<{ id: number; x: number; y: number; step: number } | null>(null);
  const clock = useRef<ReturnType<typeof observeFrame> | null>(null);

  useLayoutEffect(() => {
    const face = rotor.current!;
    const spring = { value: angleAt(target.current), velocity: 0 };
    face.style.transform = `rotate(${spring.value}deg)`;
    const frames = observeFrame(dial.current!, dt => {
      const angle = angleAt(target.current);
      if (reducedMotion.matches || (Math.abs(spring.value - angle) < .02 && Math.abs(spring.velocity) < .1)) {
        spring.value = angle;
        spring.velocity = 0;
        frames.setAnimated(false);
      } else {
        stepSpring(spring, angle, dt, 24);
      }
      face.style.transform = `rotate(${clamp(spring.value, -135, 135)}deg)`;
    });
    clock.current = frames;
    return () => {
      clock.current = null;
      frames.dispose();
    };
  }, []);

  function select(value: number) {
    const next = clamp(Math.round(value), 0, lastStep);
    if (next === target.current) return;
    target.current = next;
    setStep(next);
    if (reducedMotion.matches && rotor.current) rotor.current.style.transform = `rotate(${angleAt(next)}deg)`;
    clock.current?.setAnimated(!reducedMotion.matches);
    clock.current?.invalidate();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowRight':
        select(target.current + 1);
        break;
      case 'ArrowDown':
      case 'ArrowLeft':
        select(target.current - 1);
        break;
      case 'Home':
        select(0);
        break;
      case 'End':
        select(lastStep);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, step: target.current };
  }

  const decibels = decibelsAt(step);
  return (
    <article className="atelier-tile attenuator-tile">
      <h3>{attenuatorStory.title}</h3>
      <div className="attenuator-instrument">
        <div className="attenuator-dial" ref={dial} role="slider" tabIndex={0} aria-label="继电器衰减"
          aria-describedby="attenuator-instructions"
          aria-valuemin={decibelsAt(0)} aria-valuemax={0} aria-valuenow={decibels}
          aria-valuetext={`${decibels.toFixed(1)} dB`} onKeyDown={onKeyDown}
          onPointerDown={startDrag}
          onPointerMove={event => {
            const origin = drag.current;
            if (origin?.id === event.pointerId) {
              select(origin.step + (event.clientX - origin.x + origin.y - event.clientY) * .7);
            }
          }}
          onLostPointerCapture={event => {
            if (drag.current?.id === event.pointerId) drag.current = null;
          }}>
          <svg className="dial-ticks" viewBox="0 0 120 120" aria-hidden="true">
            {dialTicks.map((angle, index) => (
              <path key={angle} d={index % 3 === 0 ? 'M60 4v6' : 'M60 5v3'}
                transform={`rotate(${angle} 60 60)`} />
            ))}
          </svg>
          <span className="dial-rotor" ref={rotor} aria-hidden="true" />
        </div>
        <div className="attenuator-controls">
          <button type="button" aria-label="减少电平 0.5 dB" disabled={step === 0}
            onClick={() => select(target.current - 1)}>−</button>
          <p className="db-readout"><span>{decibels.toFixed(1)}</span> <small>dB</small></p>
          <button type="button" aria-label="增加电平 0.5 dB" disabled={step === lastStep}
            onClick={() => select(target.current + 1)}>+</button>
          <div className="relay-meter" aria-hidden="true">
            <div className="relay-segments">
              {steps.map(index => <span key={index} data-active={index <= step} />)}
            </div>
            <div className="relay-level"><span style={{ width: `${100 * step / lastStep}%` }} /></div>
          </div>
        </div>
      </div>
      <p className="tile-note" id="attenuator-instructions">拖动旋钮或用方向键调节。每级 0.5 dB，逐级切换，无过冲。</p>
    </article>
  );
}

function followSpecular(event: PointerEvent<HTMLButtonElement>) {
  if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const sheen = event.currentTarget.querySelector<HTMLElement>('.material-sheen');
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  if (sheen) sheen.style.transform = `translate(${x * 30}px, ${y * 16}px) rotate(-21deg)`;
}

function Materials() {
  const [active, setActive] = useState(MATERIAL_SWATCHES[0]);
  return (
    <article className="atelier-tile material-tile">
      <h3>材料样本</h3>
      <div className="material-swatches" role="group" aria-label="选择工艺材料">
        {MATERIAL_SWATCHES.map(material => (
          <button key={material.id} type="button" aria-pressed={material === active}
            aria-controls="material-note" onClick={() => setActive(material)}
            onPointerMove={followSpecular}
            onPointerLeave={event => event.currentTarget.querySelector<HTMLElement>('.material-sheen')
              ?.style.removeProperty('transform')}>
            <span className={`material-chip material-chip--${material.finish}`} aria-hidden="true">
              <span className="material-sheen" />
            </span>
            <span>{material.name}</span>
          </button>
        ))}
      </div>
      <div className="material-note" id="material-note" aria-live="polite">
        <h4>{active.subtitle}</h4>
        <p className="tile-note">{active.description}</p>
      </div>
    </article>
  );
}

export function EditorialMatrix() {
  return (
    <section className="wave-section editorial-matrix" id="atelier" aria-labelledby="atelier-title">
      <div className="shell">
        <header className="wave-heading">
          <div>
            <p className="wave-chapter">{ATELIER_MATRIX_COPY.chapter}</p>
            <h2 id="atelier-title">{ATELIER_MATRIX_COPY.title}</h2>
          </div>
          <p className="wave-lead">{ATELIER_MATRIX_COPY.lead}</p>
        </header>
        <div className="atelier-grid">
          <figure className="atelier-tile board-tile">
            <img src={boardPhoto.src} alt={boardPhoto.alt} width="1280" height="1604" decoding="async" />
            <figcaption>
              <h3>{pcbaStory.title}</h3>
              <p>{pcbaStory.body}</p>
            </figcaption>
          </figure>
          <article className="atelier-tile essay-tile" aria-label={editorialEssay.label}>
            <blockquote>{editorialEssay.quote}</blockquote>
            <p>{editorialEssay.body}</p>
            <p className="essay-signature">{editorialEssay.signature}</p>
          </article>
          <Attenuator />
          <figure className="atelier-tile anatomy-tile">
            <img src={anatomyImage.src} alt={anatomyImage.alt} width="1840" height="1365" decoding="async" />
            <figcaption>
              <h3>{minipolyStory.title}</h3>
              <p>{minipolyStory.body}</p>
              <span className="anatomy-callout">全层物理隔离沟</span>
            </figcaption>
          </figure>
          <Materials />
          <article className="atelier-tile silence-tile">
            <h3>{silenceStory.title}</h3>
            <p className="tile-note">{silenceStory.body}</p>
            <dl className="silence-facts">
              {silenceStory.facts.map(fact => (
                <div key={fact.value}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
              ))}
            </dl>
          </article>
        </div>
      </div>
    </section>
  );
}
