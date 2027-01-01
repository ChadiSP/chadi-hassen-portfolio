import { useEffect, useRef, useState } from 'react';

const GLYPHS = '01/_#<>[]+=-*X';

/**
 * Fast (~250ms) cyber-pixel character scramble with a brief 1-frame chromatic split.
 * Triggered whenever `triggerKey` increments (> 0).
 */
export function useScrambleText(
  text: string,
  triggerKey: number,
  durationMs = 250,
): { displayText: string; isChromatic: boolean } {
  const [scrambled, setScrambled] = useState<string | null>(null);
  const [isChromatic, setIsChromatic] = useState(false);
  const lastTriggerRef = useRef<number>(triggerKey);

  useEffect(() => {
    if (triggerKey === 0 || triggerKey === lastTriggerRef.current) {
      return;
    }

    lastTriggerRef.current = triggerKey;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const resolvedCount = Math.floor(progress * text.length);

      setIsChromatic(elapsed < 85);

      if (progress >= 1) {
        setScrambled(null);
        setIsChromatic(false);
        return;
      }

      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '/' || ch === '-') {
          out += ch;
        } else if (i < resolvedCount) {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setScrambled(out);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      setIsChromatic(false);
      setScrambled(null);
    };
  }, [text, triggerKey, durationMs]);

  return {
    displayText: scrambled ?? text,
    isChromatic,
  };
}
