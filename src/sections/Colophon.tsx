import { NAV_ITEMS, SITE_COPY } from '../content/catalog';

export function Colophon() {
  return (
    <footer className="colophon">
      <div className="shell">
        <div className="colophon-contents">
          <p className="colophon-brands"><span>{SITE_COPY.brand}</span><span>{SITE_COPY.secondaryBrand}</span></p>
          <nav aria-label="展馆章节">
            {NAV_ITEMS.map(item => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}
          </nav>
          <a className="colophon-top" href="#top">{SITE_COPY.backToTop}</a>
        </div>
        <p className="colophon-copyright">© {new Date().getFullYear()} {SITE_COPY.brand} × {SITE_COPY.secondaryBrand}</p>
      </div>
    </footer>
  );
}
