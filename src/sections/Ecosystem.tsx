import { ECOSYSTEM_COPY } from '../content/catalog';

export function Ecosystem() {
  const { chapter, softwarePillars, horizon } = ECOSYSTEM_COPY;
  return (
    <section className="wave-section ecosystem" id="horizon" aria-labelledby="horizon-title">
      <div className="shell">
        <header className="wave-heading">
          <div>
            <p className="wave-chapter">{chapter}</p>
            <h2 id="horizon-title">器物之外</h2>
          </div>
          <p className="wave-lead">{ECOSYSTEM_COPY.title}</p>
        </header>
        <div className="software-exhibits">
          {softwarePillars.map(pillar => (
            <article key={pillar.label}>
              <h3>{pillar.title}</h3>
              <p>{pillar.detail}</p>
            </article>
          ))}
        </div>
        <article className="horizon-panel">
          <p className="wave-chapter">{horizon.label}</p>
          <h3>把每一次物理进步，留给成熟的那一刻。</h3>
          <p>六款核心器物已完成研发定型。接下来，我们会继续探索多角度声学重构、跨设备协同声场和下一代参考级分立拓扑。每一步都以成熟度为准。</p>
        </article>
      </div>
    </section>
  );
}
