import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const KONAMI_SEQUENCE = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

/**
 * Listens globally for the Konami code (↑↑↓↓←→←→BA).
 * Records the timestamp of completion in `lastCompletedAtRef` so downstream key handlers
 * (e.g. synth pad 'A') know not to double-fire on the final 'A' keystroke.
 */
export function useKonamiCode(onUnlock: () => void): RefObject<number> {
  const indexRef = useRef(0);
  const lastCompletedAtRef = useRef(0);
  const callbackRef = useRef(onUnlock);

  useEffect(() => {
    callbackRef.current = onUnlock;
  }, [onUnlock]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const expected = KONAMI_SEQUENCE[indexRef.current];

      if (key === expected) {
        indexRef.current += 1;
        if (indexRef.current === KONAMI_SEQUENCE.length) {
          indexRef.current = 0;
          lastCompletedAtRef.current = performance.now();
          event.stopImmediatePropagation();
          callbackRef.current();
        }
      } else {
        indexRef.current = key === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
    };

    // Register in capture phase so completion prevents synth pad 'A' from double-firing
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);

  return lastCompletedAtRef;
}
