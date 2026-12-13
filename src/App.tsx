import { useCallback, useEffect, useRef, useState } from 'react';
import { MonolithNav } from './components/MonolithNav';
import { LightCinema, type CinemaHandle } from './sections/LightCinema';
import { FamilyMonograph } from './sections/FamilyMonograph';
import { CraftMonograph } from './sections/CraftMonograph';
import { CableMonograph } from './sections/CableMonograph';
import { Colophon, HorizonMonograph } from './sections/HorizonMonograph';
import { chapters } from './stage/cinemaState';

export function App() {
  const [active, setActive] = useState(0);
  const cinema = useRef<CinemaHandle>(null);
  const jump = useCallback((index: number) => {
    const hash = '#' + chapters[index].id;
    if (location.hash !== hash) history.pushState(null, '', hash);
    cinema.current?.seek(index);
  }, []);

  useEffect(() => {
    function follow() {
      const i = chapters.findIndex(chapter => '#' + chapter.id === location.hash);
      if (i >= 0) cinema.current?.seek(i, true);
      else if (!location.hash) cinema.current?.seek(0, true);
      else if (['#craft', '#cables', '#horizon'].includes(location.hash)) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      }
    }
    if (location.hash) follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  return <>
    <MonolithNav active={active} jump={jump} />
    <main>
      <LightCinema ref={cinema} onChapter={setActive} jump={jump} />
      <FamilyMonograph />
      <CraftMonograph />
      <CableMonograph />
      <HorizonMonograph />
    </main>
    <Colophon jump={jump} />
  </>;
}
