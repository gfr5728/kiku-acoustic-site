import { useEffect, useRef } from 'react';
import { finePointer, mountCanvas, reducedMotion } from '../canvas/frameClock';
import { drawHeroRibbon, stepSpring } from '../canvas/cinemaEngine';
import { HERO_COPY } from '../content/catalog';

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = section.current!;
    const target = { x: 0, y: 0, strength: 0 };
    const x = { value: 0, velocity: 0 };
    const y = { value: 0, velocity: 0 };
    const strength = { value: 0, velocity: 0 };
    let time = 0;

    const field = mountCanvas(canvas.current!, ({ ctx, width, height, dt, colors }) => {
      time += dt;
      const still = reducedMotion.matches;
      drawHeroRibbon(ctx, width, height, {
        time: still ? 0 : time,
        pointerX: stepSpring(x, target.x, dt, 13),
        pointerY: stepSpring(y, target.y, dt, 13),
        pointerStrength: still ? 0 : stepSpring(strength, target.strength, dt, 9),
        colors,
      });
    });
    const move = (event: PointerEvent) => {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
      const bounds = host.getBoundingClientRect();
      target.x = event.clientX - bounds.left;
      target.y = event.clientY - bounds.top;
      if (target.strength === 0) {
        x.value = target.x;
        y.value = target.y;
      }
      target.strength = 1;
    };
    const leave = () => { target.strength = 0; };
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    finePointer.addEventListener('change', leave);
    reducedMotion.addEventListener('change', leave);
    return () => {
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      finePointer.removeEventListener('change', leave);
      reducedMotion.removeEventListener('change', leave);
      field?.dispose();
    };
  }, []);

  return (
    <section className="hero" id="top" ref={section} aria-labelledby="hero-title">
      <canvas className="hero-field" ref={canvas} aria-hidden="true" />
      <div className="shell">
        <div className="hero-editorial">
          <p className="hero-kicker">{HERO_COPY.kicker}</p>
          <h1 id="hero-title">{HERO_COPY.headlineLines.map(line => <span key={line}>{line}</span>)}</h1>
          <p className="hero-lead">不修饰，不衰减，不妥协。在数字与模拟之间，我们用全分立多角度架构，只做一件事——把录音现场最本真的那一刻，毫发无损地还给听者。</p>
          <div className="hero-actions">
            <a className="primary-action" href="#cinema">{HERO_COPY.primaryCta}</a>
            <a className="secondary-action" href="#family">{HERO_COPY.secondaryCta}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
