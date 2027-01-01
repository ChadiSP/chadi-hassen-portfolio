import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { ParallaxPointerState } from '../hooks/useParallax';

interface VoidGridCanvasProps {
  pointerRef: RefObject<ParallaxPointerState>;
  overclock: boolean;
}

/**
 * Cursor-reactive 30° isometric dot/line grid in the obsidian void.
 * Completely invisible by default; illuminates strictly inside a soft radial spotlight
 * following the cursor, with subtle Layer 0 parallax depth.
 */
export function VoidGridCanvas({ pointerRef, overclock }: VoidGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overclockRef = useRef(overclock);

  useEffect(() => {
    overclockRef.current = overclock;
  }, [overclock]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Isometric basis aligned with tokens.css (2x scale: dx=52, dy=30)
    const DX = 52;
    const DY = 30;
    const SPOT_RADIUS = 260;

    let rafId = 0;

    const draw = () => {
      const p = pointerRef.current;
      ctx.clearRect(0, 0, width, height);

      if (p && p.spotlightAlpha > 0.008) {
        const cx = p.smoothX;
        const cy = p.smoothY;
        const alpha = p.spotlightAlpha;
        const isOverclock = overclockRef.current;

        // Layer 0 deep background parallax shift (subtle opposite drift)
        const offsetX = -p.nx * 10;
        const offsetY = -p.ny * 6;

        ctx.save();

        // Soft radial ambient glow under cursor
        const radial = ctx.createRadialGradient(cx, cy, 0, cx, cy, SPOT_RADIUS);
        if (isOverclock) {
          radial.addColorStop(0, `rgba(255, 23, 85, ${0.12 * alpha})`);
          radial.addColorStop(0.55, `rgba(255, 23, 85, ${0.035 * alpha})`);
          radial.addColorStop(1, 'rgba(255, 23, 85, 0)');
        } else {
          radial.addColorStop(0, `rgba(243, 239, 230, ${0.045 * alpha})`);
          radial.addColorStop(0.5, `rgba(255, 23, 85, ${0.02 * alpha})`);
          radial.addColorStop(1, 'rgba(9, 9, 11, 0)');
        }
        ctx.fillStyle = radial;
        ctx.fillRect(
          cx - SPOT_RADIUS,
          cy - SPOT_RADIUS,
          SPOT_RADIUS * 2,
          SPOT_RADIUS * 2,
        );

        // Compute integer isometric lattice bounds covering only the spotlight circle
        const relX = cx - offsetX;
        const relY = cy - offsetY;
        // Inverse of: x = (u - v) * DX, y = (u + v) * DY
        const uCenter = (relY / DY + relX / DX) * 0.5;
        const vCenter = (relY / DY - relX / DX) * 0.5;
        const span = Math.ceil(SPOT_RADIUS / DY) + 2;

        const uMin = Math.floor(uCenter - span);
        const uMax = Math.ceil(uCenter + span);
        const vMin = Math.floor(vCenter - span);
        const vMax = Math.ceil(vCenter + span);

        ctx.lineWidth = 1;

        // Draw isometric cell edges & vertex dots inside spotlight radius
        for (let u = uMin; u <= uMax; u++) {
          for (let v = vMin; v <= vMax; v++) {
            const x = (u - v) * DX + offsetX;
            const y = (u + v) * DY + offsetY;
            const dist = Math.hypot(x - cx, y - cy);

            if (dist > SPOT_RADIUS) continue;

            const falloff = Math.pow(1 - dist / SPOT_RADIUS, 1.75) * alpha;
            const lineOpacity = falloff * (isOverclock ? 0.22 : 0.14);

            // Edge along +u (+30° right-down)
            const xU = x + DX;
            const yU = y + DY;
            // Edge along +v (+150° left-down)
            const xV = x - DX;
            const yV = y + DY;

            ctx.strokeStyle = isOverclock
              ? `rgba(255, 23, 85, ${lineOpacity})`
              : `rgba(243, 239, 230, ${lineOpacity})`;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(xU, yU);
            ctx.moveTo(x, y);
            ctx.lineTo(xV, yV);
            ctx.stroke();

            // Crisp pixel dot at isometric vertex
            const isCrimsonNode = ((u * 7 + v * 13) & 7) === 0;
            const dotOpacity = falloff * (isCrimsonNode ? 0.72 : 0.36);
            ctx.fillStyle =
              isCrimsonNode || isOverclock
                ? `rgba(255, 23, 85, ${dotOpacity})`
                : `rgba(243, 239, 230, ${dotOpacity})`;
            ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
          }
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  );
}
