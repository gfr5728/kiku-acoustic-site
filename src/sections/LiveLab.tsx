import { useEffect, useRef, useState } from 'react';
import { LAB_COPY } from '../content/catalog';
import { firstSample, phasePoints, phaseRms, preRinging, responses, startConstellation, startScope } from '../canvas/labModel';
import type { LabMode } from '../canvas/labModel';

const modes = ['conventional', 'kiku'] as const;

export function LiveLab() {
  const [mode, setMode] = useState<LabMode>('kiku');
  const [angle, setAngle] = useState(0);
  const scope = useRef<HTMLCanvasElement>(null);
  const constellation = useRef<HTMLCanvasElement>(null);
  const state = useRef({ mode, angle });
  const drawings = useRef<NonNullable<ReturnType<typeof startScope>>[]>([]);

  useEffect(() => {
    const read = () => state.current;
    const plots = [
      scope.current && startScope(scope.current, read),
      constellation.current && startConstellation(constellation.current, read),
    ];
    drawings.current = plots.filter(plot => plot != null);
    return () => drawings.current.forEach(plot => plot.dispose());
  }, []);

  useEffect(() => {
    state.current = { mode, angle };
    drawings.current.forEach(plot => plot.invalidate());
  }, [mode, angle]);

  return (
    <section className="section lab-section" id="lab" aria-labelledby="lab-title">
      <div className="shell">
        <header className="section-heading">
          <p className="eyebrow">{LAB_COPY.eyebrow}</p><h2 id="lab-title">{LAB_COPY.title}</h2>
        </header>
        <div className="lab-instrument prism-surface">
          <div className="lab-controls">
            <fieldset className="rocker">
              <legend className="sr-only">{LAB_COPY.mode}</legend>
              {modes.map(item => (
                <label key={item}><input type="radio" name="lab-mode" checked={mode === item} onChange={() => setMode(item)} />
                  <span>{LAB_COPY[item]}</span>
                </label>
              ))}
            </fieldset>
            <div className="angle-control">
              <label htmlFor="lab-angle">{LAB_COPY.angle}</label>
              <input id="lab-angle" type="range" min="-30" max="30" step="1" value={angle}
                aria-valuetext={`${angle}°`} onChange={event => setAngle(event.currentTarget.valueAsNumber)} />
              <output htmlFor="lab-angle">{angle > 0 ? '+' : ''}{angle}°</output>
            </div>
          </div>
          <div className="lab-plots">
            <figure className="plot">
              <figcaption><h3>{LAB_COPY.scope}</h3><span className="plot-badge">{LAB_COPY.schematic}</span></figcaption>
              <canvas ref={scope} role="img" aria-label={LAB_COPY.scope}>{LAB_COPY.fallback}</canvas>
              <svg className="canvas-fallback plot-fallback" viewBox="0 0 300 150" role="img" aria-label={LAB_COPY.fallback}>
                <path className="fallback-input" d="M0 130 H100 V20 H300" />
                {modes.map(item => <polyline key={item} data-mode={item} data-selected={mode === item}
                  points={responses[item].map((value, i) => `${i / 192 * 300},${(1.15 - value) / 1.3 * 150}`).join(' ')} />)}
                <path className="fallback-input" d={`M${-firstSample / 192 * 300} 0 V150`} />
              </svg>
            </figure>
            <figure className="plot">
              <figcaption><h3>{LAB_COPY.constellation}</h3><span className="plot-badge">{LAB_COPY.schematic}</span></figcaption>
              <canvas ref={constellation} role="img" aria-label={LAB_COPY.constellation}>{LAB_COPY.fallback}</canvas>
              <svg className="canvas-fallback plot-fallback" viewBox="0 0 300 150" role="img" aria-label={LAB_COPY.fallback}>
                {[16, 32, 48, 63].map(radius => <circle className="fallback-input" key={radius} cx="150" cy="75" r={radius} />)}
                {modes.map(item => {
                  const points = phasePoints(item, angle, 0);
                  const meanX = points.reduce((sum, point) => sum + point.x / 8, 0);
                  const meanY = points.reduce((sum, point) => sum + point.y / 8, 0);
                  return <g key={item} data-mode={item} data-selected={mode === item}>
                    <path d={`M150 75 L${150 + 63 * meanX} ${75 - 63 * meanY}`} />
                    {points.map((point, i) => {
                      const x = 150 + 63 * point.x;
                      const y = 75 - 63 * point.y;
                      return item === 'kiku'
                        ? <path key={i} d={`M${x} ${y - 3} l3 3 -3 3 -3 -3 Z`} />
                        : <circle key={i} cx={x} cy={y} r="2" />;
                    })}
                  </g>;
                })}
              </svg>
            </figure>
          </div>
          <div className="lab-legend">
            {modes.map(item => <span key={item} className="legend-mode" data-mode={item}>{LAB_COPY[item]}</span>)}
            <span className="legend-input">{LAB_COPY.input}</span>
          </div>
          <dl className="lab-metrics" aria-live="polite">
            <div><dt>{LAB_COPY.preRinging}</dt><dd>{(100 * preRinging[mode]).toFixed(2)}<small>%</small></dd></div>
            <div><dt>{LAB_COPY.phaseSpread}</dt><dd>{phaseRms[mode].toFixed(2)}<small>°</small></dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
