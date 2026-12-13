import { useLayoutEffect, useRef, useState } from 'react';
import { NAV_ITEMS, SITE_COPY, THEME_MODES } from '../content/catalog';
import type { ThemeMode } from '../content/catalog';
import { invalidatePalette } from '../canvas/frameClock';

const storageKey = 'kiku-v2-theme';

export function PrismNav({ active }: { active: string }) {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    document.documentElement.dataset.theme === 'ivory' ? 'ivory' : 'obsidian',
  );
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const brand = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'ivory' ? '#F7F5F0' : '#0D0D11');
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // Theme switching also works in sessions with storage disabled.
    }
    invalidatePalette();
  }, [theme]);

  return (
    <header className="site-header" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        setOpen(false);
        (toggle.current?.offsetWidth ? toggle.current : brand.current)?.focus();
      }
    }}>
      <div className="prism-nav shell">
        <a ref={brand} href="#top" className="nav-brand" onClick={() => setOpen(false)}>
          <span className="acoustic-mark" aria-hidden="true"><i /><i /><i /></span>
          {SITE_COPY.brand}
        </a>
        <button type="button" className="menu-toggle" ref={toggle} aria-expanded={open} aria-controls="nav-panel"
          onClick={() => setOpen(value => !value)}>
          <span className="menu-glyph" aria-hidden="true"><i /><i /></span>
          {open ? SITE_COPY.menuClose : SITE_COPY.menuOpen}
        </button>
        <div className="nav-panel" id="nav-panel" data-open={open}>
          <div className="nav-sheet">
            <nav className="chapter-nav" aria-label={SITE_COPY.navLabel}>
              {NAV_ITEMS.map(item => (
                <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}
                  onClick={() => setOpen(false)}>{item.label}</a>
              ))}
            </nav>
            <fieldset className="theme-tuner">
              <legend className="sr-only">{SITE_COPY.themeLabel}</legend>
              {THEME_MODES.map(item => (
                <label key={item.id}>
                  <input type="radio" name="acoustic-theme" checked={theme === item.id}
                    onChange={() => setTheme(item.id)} value={item.id} />
                  <span>{item.zhLabel}</span>
                </label>
              ))}
            </fieldset>
          </div>
        </div>
      </div>
    </header>
  );
}
