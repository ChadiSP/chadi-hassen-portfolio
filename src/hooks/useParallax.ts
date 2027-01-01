import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export interface ParallaxPointerState {
  /** Target cursor viewport coords */
  targetX: number;
  targetY: number;
  /** Smoothed cursor viewport coords */
  smoothX: number;
  smoothY: number;
  /** Smoothed normalized coordinates [-1, 1] */
  nx: number;
  ny: number;
  /** Spotlight opacity [0, 1] — starts invisible (0) until cursor enters */
  spotlightAlpha: number;
  targetSpotlight: number;
}

/**
 * Smooth 60fps cursor tracking driving:
 * 1) CSS variables (--px, --py) on the stage root for zero-rerender 3-layer 2.5D parallax
 * 2) Shared ref state read by VoidGridCanvas for the cursor-reactive radial spotlight
 */
export function useParallax(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
): RefObject<ParallaxPointerState> {
  const stateRef = useRef<ParallaxPointerState>({
    targetX: 0,
    targetY: 0,
    smoothX: 0,
    smoothY: 0,
    nx: 0,
    ny: 0,
    spotlightAlpha: 0,
    targetSpotlight: 0,
  });

  useEffect(() => {
    const s = stateRef.current;
    if (!enabled) {
      s.targetSpotlight = 0;
      s.nx = 0;
      s.ny = 0;
      if (rootRef.current) {
        rootRef.current.style.setProperty('--px', '0');
        rootRef.current.style.setProperty('--py', '0');
      }
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (s.targetSpotlight === 0) {
        s.smoothX = e.clientX;
        s.smoothY = e.clientY;
      }
      s.targetX = e.clientX;
      s.targetY = e.clientY;
      s.targetSpotlight = 1;
    };

    const handlePointerLeave = () => {
      s.targetSpotlight = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let rafId = 0;

    const update = () => {
      const w = window.innerWidth || 1440;
      const h = window.innerHeight || 900;

      // Smooth cursor interpolation
      s.smoothX += (s.targetX - s.smoothX) * 0.14;
      s.smoothY += (s.targetY - s.smoothY) * 0.14;
      s.spotlightAlpha += (s.targetSpotlight - s.spotlightAlpha) * 0.08;

      const targetNx = s.targetSpotlight > 0 ? (s.smoothX / w) * 2 - 1 : 0;
      const targetNy = s.targetSpotlight > 0 ? (s.smoothY / h) * 2 - 1 : 0;

      const lerpFactor = reducedMotion ? 0 : 0.075;
      s.nx += (targetNx - s.nx) * lerpFactor;
      s.ny += (targetNy - s.ny) * lerpFactor;

      if (rootRef.current) {
        rootRef.current.style.setProperty('--px', s.nx.toFixed(4));
        rootRef.current.style.setProperty('--py', s.ny.toFixed(4));
      }

      rafId = window.requestAnimationFrame(update);
    };

    rafId = window.requestAnimationFrame(update);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, rootRef]);

  return stateRef;
}
