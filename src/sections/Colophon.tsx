import { ArrowUp, AudioLines } from 'lucide-react';
import { NAV_ITEMS, SITE_COPY } from '../content/catalog';

export function Colophon() {
  return (
    <footer className="colophon">
      <div className="shell">
        <div className="footer-main">
          <div className="footer-brand">
            <AudioLines size={27} strokeWidth={1.35} aria-hidden="true" />
            <span>{SITE_COPY.kiku} <span className="brand-cross">×</span> {SITE_COPY.ultimate}</span>
          </div>
          <a className="to-top" href="#top">{SITE_COPY.backToTop}<ArrowUp size={17} aria-hidden="true" /></a>
        </div>
        <div className="footer-meta">
          <nav aria-label={SITE_COPY.navigation}>{NAV_ITEMS.map(item => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}</nav>
          <small>{SITE_COPY.copyright}</small>
        </div>
      </div>
    </footer>
  );
}
