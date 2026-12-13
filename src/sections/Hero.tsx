import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { HERO_COPY } from '../content/catalog';
import { startHeroField } from '../canvas/heroField';

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current && section.current) return startHeroField(canvas.current, section.current);
  }, []);

  return (
    <section className="hero" id="top" ref={section} aria-labelledby="hero-title">
      <div className="hero-field" aria-hidden="true">
        <canvas ref={canvas} />
        <svg className="canvas-fallback" viewBox="0 0 900 420" preserveAspectRatio="none">
          {Array.from({ length: 17 }, (_, i) => (
            <path key={i} d={`M0 ${70 + i * 17} Q225 ${i * 17 - 55} 450 ${80 + i * 17} T900 ${70 + i * 17}`} />
          ))}
        </svg>
      </div>
      <div className="shell hero-inner">
        <div className="hero-editorial">
          <p className="eyebrow">{HERO_COPY.eyebrow}</p>
          <h1 id="hero-title">
            {HERO_COPY.headlineLines.map((line, index) => (
              <span style={{ '--reveal-delay': `${index * 55}ms` } as CSSProperties} key={line}>{line}</span>
            ))}
          </h1>
          <p className="hero-lead">{HERO_COPY.subtitle}</p>
          <a className="primary-button" href="#lab">{HERO_COPY.primaryCta}<ArrowDownRight size={18} aria-hidden="true" /></a>
        </div>
        <dl className="hero-telemetry">
          {HERO_COPY.secondaryMeta.map(spec => (
            <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>
          ))}
        </dl>
      </div>
      <span className="hero-beam" aria-hidden="true" />
    </section>
  );
}
