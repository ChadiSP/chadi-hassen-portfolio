import { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENTS } from '../data/portfolio';
import type { AchievementDef, AchievementId } from '../data/portfolio';

interface AchievementToastProps {
  activeToast: AchievementDef | null;
  unlockedIds: AchievementId[];
  placement?: 'bottom-right' | 'top-right';
}

const TOTAL_ACHIEVEMENTS = Object.keys(ACHIEVEMENTS).length;

/**
 * Minimal corner pixel notification toast for micro-achievements.
 * Completely invisible at first load until a visitor discovers a feature.
 * Tray dismisses cleanly on outside click or Escape key.
 */
export function AchievementToast({
  activeToast,
  unlockedIds,
  placement = 'bottom-right',
}: AchievementToastProps) {
  const [trayOpen, setTrayOpen] = useState(false);
  const trayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!trayOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (trayRef.current && !trayRef.current.contains(e.target as Node)) {
        setTrayOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTrayOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [trayOpen]);

  const containerPos =
    placement === 'top-right'
      ? 'right-4 top-[82px] sm:right-6'
      : 'right-4 bottom-4 sm:right-5 sm:bottom-5';

  return (
    <div
      className={`pointer-events-none fixed z-40 flex flex-col items-end gap-2.5 ${containerPos}`}
    >
      {/* Live Toast Notification */}
      {activeToast && (
        <div
          key={activeToast.id}
          role="status"
          aria-live="polite"
          data-achievement-toast={activeToast.id}
          className="animate-toast-enter pointer-events-none w-[244px] border border-[#28262E] border-l-2 border-l-[#FF1755] bg-[#0E0D11]/95 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[9px] font-semibold tracking-[0.24em] text-[#FF1755]">
              ◆ {activeToast.code}
            </span>
            <span className="font-mono-tech text-[9px] tracking-[0.18em] text-[#F3EFE6]/45">
              {unlockedIds.length}/{TOTAL_ACHIEVEMENTS}
            </span>
          </div>
          <div className="font-pixel mt-1 text-[12px] tracking-[0.08em] text-[#F3EFE6]">
            {activeToast.title}
          </div>
          <div className="font-mono-tech mt-0.5 text-[10px] leading-snug text-[#F3EFE6]/65">
            {activeToast.description}
          </div>
        </div>
      )}

      {/* Discrete unlocked counter badge (desktop only so it never crowds mobile controls) */}
      {unlockedIds.length > 0 && !activeToast && (
        <div
          ref={trayRef}
          className="pointer-events-auto relative hidden flex-col items-end md:flex"
        >
          {trayOpen && (
            <div
              className={`${
                placement === 'top-right' ? 'mt-2 order-2' : 'mb-2'
              } w-[256px] border border-[#28262E] bg-[#09090B]/95 p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.7)]`}
            >
              <div className="font-mono-tech mb-2.5 text-[9px] font-semibold tracking-[0.24em] text-[#F3EFE6]/50">
                SIGNALS UNLOCKED ({unlockedIds.length}/{TOTAL_ACHIEVEMENTS})
              </div>
              <div className="space-y-2">
                {(Object.values(ACHIEVEMENTS) as AchievementDef[]).map((ach) => {
                  const unlocked = unlockedIds.includes(ach.id);
                  return (
                    <div key={ach.id} className="flex items-center justify-between gap-2">
                      <span
                        className={`font-pixel text-[10px] tracking-[0.08em] ${
                          unlocked ? 'text-[#F3EFE6]' : 'text-[#F3EFE6]/25'
                        }`}
                      >
                        {unlocked ? `◆ ${ach.title}` : '◇ ???'}
                      </span>
                      <span className="font-mono-tech text-[9px] tracking-[0.16em] text-[#FF1755]/80">
                        {unlocked ? 'OK' : '--'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setTrayOpen((v) => !v)}
            className="font-mono-tech cursor-pointer border border-[#28262E]/80 bg-[#09090B]/85 px-2.5 py-1 text-[10px] tracking-[0.2em] text-[#F3EFE6]/60 transition-colors hover:border-[#FF1755] hover:text-[#F3EFE6]"
            aria-label="View discovered achievements"
            aria-expanded={trayOpen}
          >
            <span className="text-[#FF1755]">◆</span> {unlockedIds.length}/
            {TOTAL_ACHIEVEMENTS}
          </button>
        </div>
      )}
    </div>
  );
}
