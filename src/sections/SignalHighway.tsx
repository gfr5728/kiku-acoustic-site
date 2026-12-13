import { useRef, useState } from 'react';
import { AudioLines, Cable, Cpu, AudioWaveform, Zap } from 'lucide-react';
import { PHILOSOPHY_COPY, SIGNAL_HIGHWAY } from '../content/catalog';
import { useScrollProgress } from '../components/ScrollProgress';

const icons = [AudioLines, Cable, Cpu, AudioWaveform, Zap];

function Trace({ mobile = false }: { mobile?: boolean }) {
  const main = mobile ? 'M22 30 V318' : 'M125 41 H875';
  const branch = mobile ? 'M22 414 H7 V222 H22 M7 318 H22' : 'M750 164 V126 H625 V41 M750 126 H875 V41';
  return (
    <svg className={`signal-trace ${mobile ? 'signal-trace-mobile' : 'signal-trace-desktop'}`}
      viewBox={mobile ? '0 0 44 450' : '0 0 1000 190'} preserveAspectRatio="none" aria-hidden="true">
      <path d={main} vectorEffect="non-scaling-stroke" />
      <path d={branch} vectorEffect="non-scaling-stroke" />
      <path className="trace-lit trace-main" d={main} pathLength="1" vectorEffect="non-scaling-stroke" />
      <path className="trace-lit trace-power" d={branch} pathLength="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function SignalHighway() {
  const [selected, setSelected] = useState(0);
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, '--signal-progress');
  const stage = SIGNAL_HIGHWAY[selected];
  return (
    <section id="philosophy" className="section philosophy" ref={ref} aria-labelledby="philosophy-title">
      <div className="shell">
        <header className="section-heading two-column-heading">
          <div><p className="eyebrow">{PHILOSOPHY_COPY.eyebrow}</p><h2 id="philosophy-title">{PHILOSOPHY_COPY.title}</h2></div>
          <p className="lead">{PHILOSOPHY_COPY.lead}</p>
        </header>
        <div className="manifesto-grid">
          {PHILOSOPHY_COPY.pillars.map(pillar => (
            <article key={pillar.title} className="manifesto-item">
              <span className="eyebrow">{pillar.index}</span><h3>{pillar.title}</h3><p>{pillar.detail}</p>
            </article>
          ))}
        </div>
        <div className="signal-instrument prism-surface">
          <div className="signal-map">
            <Trace /><Trace mobile />
            {SIGNAL_HIGHWAY.map((node, index) => {
              const Icon = icons[index];
              return (
                <button key={node.id} className={`signal-node ${node.branch === 'power' ? 'power-node' : ''}`}
                  type="button" aria-pressed={index === selected} aria-controls="stage-inspection" onClick={() => setSelected(index)}>
                  <span className="node-icon"><Icon size={18} aria-hidden="true" /></span>
                  <span>{node.enTitle}</span>
                </button>
              );
            })}
          </div>
          <div className="stage-inspection" id="stage-inspection" aria-live="polite">
            <div><p className="eyebrow">{stage.index} / {stage.role}</p><h3>{stage.title}</h3></div>
            <div><p>{stage.summary}</p><ul>{stage.pillars.map(pillar => <li key={pillar}>{pillar}</li>)}</ul></div>
          </div>
        </div>
      </div>
    </section>
  );
}
