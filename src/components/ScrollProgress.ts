import { useEffect } from 'react';
import type { RefObject } from 'react';
import { clamp, observeFrame, reducedMotion } from '../canvas/frameClock';

export function useScrollProgress(ref: RefObject<HTMLElement | null>, property: string) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const task = observeFrame(element, () => {
      const rect = element.getBoundingClientRect();
      const height = window.innerHeight;
      const progress = reducedMotion.matches ? 1 : clamp((height - rect.top) / (rect.height + .65 * height), 0, 1);
      element.style.setProperty(property, String(progress));
    });
    window.addEventListener('scroll', task.invalidate, { passive: true });
    window.addEventListener('resize', task.invalidate);
    return () => {
      task.dispose();
      window.removeEventListener('scroll', task.invalidate);
      window.removeEventListener('resize', task.invalidate);
    };
  }, [ref, property]);
}
