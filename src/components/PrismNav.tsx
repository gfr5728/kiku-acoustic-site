import { useEffect, useRef, useState } from 'react';
import { AudioLines, Menu, X } from 'lucide-react';
import { NAV_ITEMS, SITE_COPY, THEME_MODES } from '../content/catalog';
import type { ThemeMode } from '../content/catalog';
import { invalidatePalette } from '../canvas/frameClock';

const storageKey = 'kiku-acoustic-theme';

function initialTheme(): ThemeMode {
  try {
    return THEME_MODES.find(theme => theme.id === localStorage.getItem(storageKey))?.id ?? 'gold';
  } catch {
    return 'gold';
  }
}

export function PrismNav({ active }: { active: string }) {
  const [theme, setTheme] = useState(initialTheme);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    invalidatePalette();
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // The current session can still change theme with storage disabled.
    }
  }, [theme]);

  return (
    <header className="nav-position" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="prism-nav floating-glass">
        <a href="#top" className="nav-brand" onClick={() => setOpen(false)}>
          <AudioLines size={23} strokeWidth={1.35} aria-hidden="true" /><span>{SITE_COPY.kiku}</span>
        </a>
        <button type="button" className="menu-toggle" ref={toggle} aria-expanded={open} aria-controls="nav-panel"
          onClick={() => setOpen(!open)}>{open ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
          {open ? SITE_COPY.closeMenu : SITE_COPY.openMenu}
        </button>
        <div className="nav-panel" id="nav-panel" data-open={open}>
          <nav aria-label={SITE_COPY.navigation}>
            {NAV_ITEMS.map(item => (
              <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}
                onClick={() => setOpen(false)}>{item.label}</a>
            ))}
          </nav>
          <fieldset className="theme-tuner">
            <legend className="sr-only">{SITE_COPY.tuner}</legend>
            {THEME_MODES.map(item => (
              <label key={item.id} title={item.subtitle}>
                <input type="radio" name="acoustic-theme" checked={theme === item.id} onChange={() => setTheme(item.id)} value={item.id} />
                <span className="theme-swatch" style={{ backgroundColor: item.swatch }} aria-hidden="true" />
                <span>{item.label.split(' ').at(-1)}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>
    </header>
  );
}
