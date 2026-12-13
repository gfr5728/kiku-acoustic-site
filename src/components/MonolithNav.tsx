import { useEffect, useRef, useState } from 'react';
import { invalidatePalette } from '../canvas/frameClock';
import { SITE_COPY, THEME_MODES, type ThemeMode } from '../content/catalog';
import { chapters } from '../stage/cinemaState';

export function MonolithNav({ active, jump }: { active: number; jump: (index: number) => void }) {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  function select(mode: ThemeMode) {
    document.documentElement.dataset.theme = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'ivory' ? '#F5F2EB' : '#0B0B0E');
    try { localStorage.setItem('kiku-theme', mode); } catch { /* Session only. */ }
    setTheme(mode);
    invalidatePalette();
  }

  useEffect(() => {
    if (!open) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menu.current?.focus();
    }
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  return <header className="mast" data-open={open} ref={header}>
    <a className="signature" href="#origin" onClick={e => { e.preventDefault(); setOpen(false); jump(0); }}>
      <svg viewBox="-21 -21 42 42" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) =>
          <ellipse key={i} rx="3.1" ry="9.2" cy="-10.4" transform={`rotate(${i * 22.5})`} />)}
      </svg>
      {SITE_COPY.brand}
    </a>
    <div className="modes" role="group" aria-label={SITE_COPY.themeLabel}>
      {THEME_MODES.map(mode =>
        <button key={mode.id} aria-pressed={theme === mode.id} aria-label={mode.zhLabel}
          title={mode.zhLabel} onClick={() => select(mode.id)}>
          <i className={mode.id} aria-hidden="true" /><span>{mode.zhLabel}</span>
        </button>)}
    </div>
    <button ref={menu} className="menu" aria-label={open ? SITE_COPY.menuClose : SITE_COPY.menuOpen}
      aria-controls="chapters" aria-expanded={open} onClick={() => setOpen(!open)}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <path d={open ? 'M4 4 18 18 M4 18 18 4' : 'M1 8H21 M1 14H21'} stroke="currentColor" />
      </svg>
    </button>
    <nav id="chapters" aria-label={SITE_COPY.navLabel}>
      {chapters.map(({ id, label }, index) =>
        <a key={id} href={'#' + id} aria-current={active === index ? 'location' : undefined}
          onClick={e => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            if (open) menu.current?.focus();
            setOpen(false);
            jump(index);
          }}>{label}</a>)}
    </nav>
  </header>;
}
