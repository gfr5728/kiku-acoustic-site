import { Layers3, MonitorSmartphone, Radio } from 'lucide-react';
import { ECOSYSTEM_COPY } from '../content/catalog';

const icons = [MonitorSmartphone, Radio, Layers3];

export function Ecosystem() {
  const { horizon } = ECOSYSTEM_COPY;
  return (
    <section id="ecosystem" className="section ecosystem-section" aria-labelledby="ecosystem-title">
      <div className="shell">
        <header className="section-heading">
          <p className="eyebrow">{ECOSYSTEM_COPY.eyebrow}</p><h2 id="ecosystem-title">{ECOSYSTEM_COPY.title}</h2>
        </header>
        <div className="software-grid">
          {ECOSYSTEM_COPY.softwarePillars.map((pillar, index) => {
            const Icon = icons[index];
            return <article className="software-card prism-surface" key={pillar.title}>
              <Icon size={25} strokeWidth={1.3} aria-hidden="true" />
              <p className="eyebrow">{pillar.badge}</p><h3>{pillar.title}</h3><p>{pillar.detail}</p>
            </article>;
          })}
        </div>
        <article className="horizon prism-surface">
          <div className="horizon-light" aria-hidden="true" />
          <div className="horizon-copy">
            <p className="eyebrow">{horizon.badge}</p><h3>{horizon.title}</h3><p className="lead">{horizon.summary}</p>
          </div>
          <dl className="horizon-meta">
            {horizon.commitments.map(commitment => <div key={commitment.label}><dt>{commitment.label}</dt><dd>{commitment.value}</dd></div>)}
          </dl>
        </article>
      </div>
    </section>
  );
}
