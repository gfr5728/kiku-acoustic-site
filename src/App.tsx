import { useEffect, useState } from 'react';
import { NAV_ITEMS } from './content/catalog';
import { PrismNav } from './components/PrismNav';
import { Hero } from './sections/Hero';
import { AcousticCinema } from './sections/AcousticCinema';

import { ScaleLineup } from './sections/ScaleLineup';
import { EditorialMatrix } from './sections/EditorialMatrix';
import { CableGallery } from './sections/CableGallery';
import { Ecosystem } from './sections/Ecosystem';
import { Colophon } from './sections/Colophon';

export function App() {
  const [active, setActive] = useState('');

  useEffect(() => {
    const sections = NAV_ITEMS.map(item => document.getElementById(item.id)!);
    let frame = 0;
    function update() {
      frame = 0;
      const activationLine = Math.min(150, window.innerHeight * .25);
      let current: HTMLElement | undefined;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= activationLine) current = section;
      }
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
      setActive(atEnd ? sections[sections.length - 1].id : current?.id ?? '');
    }
    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    const layout = new ResizeObserver(requestUpdate);
    layout.observe(document.getElementById('main')!);
    const fragment = document.getElementById(window.location.hash.slice(1));
    fragment?.scrollIntoView({ behavior: 'instant' });
    update();
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      layout.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">跳到主要内容</a>
      <PrismNav active={active} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <AcousticCinema />
        <ScaleLineup />
        <EditorialMatrix />
        <CableGallery />
        <Ecosystem />
      </main>
      <Colophon />
    </>
  );
}
