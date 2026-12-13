import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { NAV_ITEMS, SITE_COPY } from './content/catalog';
import { PrismNav } from './components/PrismNav';
import { Hero } from './sections/Hero';
import { SignalHighway } from './sections/SignalHighway';
import { LiveLab } from './sections/LiveLab';
import { HardwareMatrix } from './sections/HardwareMatrix';
import { RelayAttenuator } from './sections/RelayAttenuator';
import { CableGallery } from './sections/CableGallery';
import { Ecosystem } from './sections/Ecosystem';
import { Colophon } from './sections/Colophon';

export function App() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const sections = NAV_ITEMS.flatMap(item => {
      const element = document.getElementById(item.id);
      return element ? [element] : [];
    });
    let frame = 0;
    function update() {
      frame = 0;
      const activationLine = Math.min(180, window.innerHeight * .28);
      let current = '';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= activationLine) current = section.id;
      }
      setActive(current);
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    const layout = new ResizeObserver(request);
    for (const section of sections) layout.observe(section);
    const fragment = window.location.hash.slice(1);
    const initialSection = fragment && document.getElementById(fragment);
    if (initialSection) initialSection.scrollIntoView({ behavior: 'instant' });
    update();
    return () => {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      layout.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">{SITE_COPY.skip}</a>
      <PrismNav active={active} />
      <main id="main" tabIndex={-1}>
        <Hero /><SignalHighway /><LiveLab /><HardwareMatrix /><RelayAttenuator /><CableGallery /><Ecosystem />
      </main>
      <Colophon />
    </MotionConfig>
  );
}
