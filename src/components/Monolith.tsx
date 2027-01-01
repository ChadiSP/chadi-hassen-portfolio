import { useEffect, useRef } from 'react';
import { synthEngine } from '../audio/synthEngine';
import type { LoopChannelState } from '../audio/synthEngine';
import type { SynthPatchId } from '../data/portfolio';

interface MonolithGeometryProps {
  activePads: Record<number, boolean>;
  looping: boolean;
  channels: LoopChannelState;
  activeStep: number;
  patchId: SynthPatchId;
  signalPulseActive: boolean;
  overclock: boolean;
  glitching: boolean;
  knobAngle: number;
  onPadPress: (padIndex: number) => void;
  onPadHover?: (padIndex: number | null) => void;
  /** Render the orbiting cubes inside this SVG (used in standalone mobile view) */
  includeOrbitingCubes?: boolean;
  onCubeClick?: (cube: 'left' | 'right') => void;
  overdriveActive?: boolean;
}

interface WaveformBarSpec {
  x: number;
  baseY: number;
  defaultH: number;
  maxH: number;
  color: string;
  opacity: number;
  capColor: string | null;
  capH: number;
}

const WAVEFORM_BARS: WaveformBarSpec[] = [
  { x: 646, baseY: 166, defaultH: 24, maxH: 64, color: '#F3EFE6', opacity: 0.65, capColor: null, capH: 0 },
  { x: 660, baseY: 174, defaultH: 54, maxH: 90, color: '#F3EFE6', opacity: 1.0, capColor: '#FF1755', capH: 6 },
  { x: 674, baseY: 182, defaultH: 44, maxH: 88, color: '#F3EFE6', opacity: 0.72, capColor: null, capH: 0 },
  { x: 688, baseY: 190, defaultH: 94, maxH: 118, color: '#FF1755', opacity: 1.0, capColor: '#F3EFE6', capH: 8 },
  { x: 702, baseY: 198, defaultH: 86, maxH: 116, color: '#F3EFE6', opacity: 1.0, capColor: '#FF1755', capH: 8 },
  { x: 716, baseY: 206, defaultH: 70, maxH: 106, color: '#F3EFE6', opacity: 0.78, capColor: null, capH: 0 },
  { x: 730, baseY: 214, defaultH: 96, maxH: 122, color: '#FF1755', opacity: 1.0, capColor: '#F3EFE6', capH: 8 },
  { x: 744, baseY: 222, defaultH: 66, maxH: 104, color: '#F3EFE6', opacity: 0.82, capColor: null, capH: 0 },
  { x: 758, baseY: 230, defaultH: 48, maxH: 82, color: '#F3EFE6', opacity: 0.55, capColor: null, capH: 0 },
];

const PAD_CHANNELS: ('kick' | 'snare' | 'bass' | 'arp')[] = ['kick', 'snare', 'bass', 'arp'];

/**
 * Interactive Central Monolith SVG refactored directly from ./concept-b/monolith.svg.
 * - Preserves exact 30° integer isometric geometry and crispEdges rendering
 * - 6 interactive deck controls (4 step-sequencer keys + 2 rotary knobs)
 * - Real-time Web Audio AnalyserNode FFT waveform visualizer with gentle idle pulse
 */
export function MonolithGeometry({
  activePads,
  looping,
  channels,
  activeStep,
  patchId,
  signalPulseActive,
  overclock,
  glitching,
  knobAngle,
  onPadPress,
  onPadHover,
  includeOrbitingCubes = false,
  onCubeClick,
  overdriveActive = false,
}: MonolithGeometryProps) {
  const barRefs = useRef<(SVGRectElement | null)[]>([]);
  const capRefs = useRef<(SVGRectElement | null)[]>([]);
  const smoothHeightsRef = useRef<number[]>(WAVEFORM_BARS.map((b) => b.defaultH));
  const peakCapsRef = useRef<number[]>(WAVEFORM_BARS.map((b) => b.defaultH));

  // Real-time 60fps AnalyserNode waveform loop (zero React re-renders)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const animateBars = (timeMs: number) => {
      const { levels, energy } = synthEngine.getWaveformLevels();
      const hasAudio = energy > 0.012;
      const t = timeMs * 0.0022;

      for (let i = 0; i < WAVEFORM_BARS.length; i++) {
        const spec = WAVEFORM_BARS[i];
        let targetH: number;

        if (hasAudio) {
          // Real-time FFT reactive height
          const boost = levels[i];
          const minActive = Math.max(16, spec.defaultH * 0.35);
          targetH = minActive + boost * (spec.maxH - minActive);
        } else if (reducedMotion) {
          targetH = spec.defaultH;
        } else {
          // Gentle, organic idle pulse centered on the exact monolith.svg silhouette
          const wave =
            Math.sin(t * 1.4 + i * 0.72) * 0.08 + Math.cos(t * 0.85 - i * 0.5) * 0.04;
          targetH = Math.max(12, spec.defaultH * (1 + wave));
        }

        // Smooth attack / release
        const cur = smoothHeightsRef.current[i];
        const alpha = targetH > cur ? 0.38 : 0.16;
        const nextH = cur + (targetH - cur) * alpha;
        smoothHeightsRef.current[i] = nextH;

        // Floating peak-hold cap
        if (nextH >= peakCapsRef.current[i]) {
          peakCapsRef.current[i] = nextH;
        } else {
          peakCapsRef.current[i] = Math.max(nextH, peakCapsRef.current[i] - 0.65);
        }

        const barEl = barRefs.current[i];
        if (barEl) {
          const roundedH = Math.round(nextH);
          barEl.setAttribute('y', String(spec.baseY - roundedH));
          barEl.setAttribute('height', String(roundedH));
        }

        const capEl = capRefs.current[i];
        if (capEl && spec.capColor) {
          const capOffset = Math.round(peakCapsRef.current[i]) + 4 + spec.capH;
          capEl.setAttribute('y', String(spec.baseY - capOffset));
        }
      }

      rafId = window.requestAnimationFrame(animateBars);
    };

    rafId = window.requestAnimationFrame(animateBars);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const isBeat = looping && activeStep % 4 === 0;
  const accentCrimson = overclock ? '#F3EFE6' : '#FF1755';
  const accentBone = overclock ? '#FF1755' : '#F3EFE6';

  const modePortalColor =
    patchId === 'SWE'
      ? accentBone
      : patchId === 'SECRET'
        ? '#FF1755'
        : accentCrimson;

  const crownGlowOpacity = signalPulseActive
    ? 0.62
    : isBeat
      ? 0.48
      : patchId === 'SECRET'
        ? 0.44
        : 0.24;

  const padOpacity = (idx: number) => {
    if (!looping || idx >= 4) return 1;
    return channels[PAD_CHANNELS[idx]] ? 1 : 0.34;
  };

  const knobDotOffset = [
    { dx: 0, dy: 0 },
    { dx: 4, dy: -2 },
    { dx: 4, dy: 2 },
    { dx: -4, dy: 2 },
  ][knobAngle % 4];

  return (
    <g
      id="iso-monolith"
      className={glitching ? 'animate-glitch-flash' : undefined}
    >
      {/* Soft floating shadow diamond beneath plinth */}
      <polygon
        points="720,484 876,574 720,664 564,574"
        fill="#030304"
        opacity="0.82"
      />

      <g className="animate-float-monolith">
        {/* Lower floating sub-pedestal (detached underneath) */}
        <polygon points="720,492 785,529.5 720,567 655,529.5" fill="#212026" />
        <polygon points="655,529.5 720,567 720,587 655,549.5" fill="#16151A" />
        <polygon points="720,567 785,529.5 785,549.5 720,587" fill="#0F0E12" />
        <polygon
          points="670,547 704,566.5 704,570.5 670,551"
          fill={modePortalColor}
          opacity={isBeat || signalPulseActive ? 1 : 0.9}
        />

        {/* Main Stepped Base Plinth (6x6 isometric deck) */}
        <polygon points="720,336 876,426 720,516 564,426" fill="#28262E" />
        <polygon
          points="720,336 876,426 871,429 720,342 569,429 564,426"
          fill={signalPulseActive ? accentCrimson : accentBone}
          opacity={signalPulseActive ? 0.85 : 0.24}
        />
        <polygon points="564,426 720,516 720,546 564,456" fill="#1A191F" />
        <polygon points="720,516 876,426 876,456 720,546" fill="#111014" />
        <polygon
          points="564,444 720,534 720,538 564,448"
          fill={accentBone}
          opacity={signalPulseActive ? 1 : 0.85}
        />
        <polygon
          points="720,534 748,518 748,522 720,538"
          fill={modePortalColor}
        />

        {/* Synthesizer Console Deck (Front-Right stepped terrace on plinth) */}
        <polygon points="726,386 842,453 764,498 648,431" fill="#F3EFE6" />
        <polygon points="648,431 764,498 764,512 648,445" fill="#C9C3B8" />
        <polygon points="764,498 842,453 842,467 764,512" fill="#928C82" />

        {/* Interactive Pad 1 (Key A / 1 — KICK) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Monolith Pad 1 — Kick (Key A or 1)"
          data-pad-index="0"
          className={`monolith-pad ${activePads[0] ? 'monolith-pad-active' : ''}`}
          style={{ opacity: padOpacity(0) }}
          onMouseEnter={() => onPadHover?.(0)}
          onMouseLeave={() => onPadHover?.(null)}
          onClick={(e) => {
            e.stopPropagation();
            onPadPress(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPadPress(0);
            }
          }}
        >
          <polygon
            points="676,431 699,444.5 683,455 660,441.5"
            fill="transparent"
          />
          <polygon
            points="676,434 696,445.5 683,453 663,441.5"
            fill={activePads[0] ? '#FF1755' : '#09090B'}
          />
          {looping && channels.kick && activeStep % 4 === 0 && (
            <polygon
              points="676,437 690,445 683,449 669,441"
              fill="#FF1755"
              opacity="0.85"
            />
          )}
        </g>

        {/* Interactive Pad 2 (Key S / 2 — SNARE) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Monolith Pad 2 — Snare (Key S or 2)"
          data-pad-index="1"
          className={`monolith-pad ${activePads[1] ? 'monolith-pad-active' : ''}`}
          style={{ opacity: padOpacity(1) }}
          onMouseEnter={() => onPadHover?.(1)}
          onMouseLeave={() => onPadHover?.(null)}
          onClick={(e) => {
            e.stopPropagation();
            onPadPress(1);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPadPress(1);
            }
          }}
        >
          <polygon
            points="702,446 725,459.5 709,470 686,456.5"
            fill="transparent"
          />
          <polygon
            points="702,449 722,460.5 709,468 689,456.5"
            fill={activePads[1] ? '#F3EFE6' : accentCrimson}
          />
        </g>

        {/* Interactive Pad 3 (Key D / 3 — BASS) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Monolith Pad 3 — Bass (Key D or 3)"
          data-pad-index="2"
          className={`monolith-pad ${activePads[2] ? 'monolith-pad-active' : ''}`}
          style={{ opacity: padOpacity(2) }}
          onMouseEnter={() => onPadHover?.(2)}
          onMouseLeave={() => onPadHover?.(null)}
          onClick={(e) => {
            e.stopPropagation();
            onPadPress(2);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPadPress(2);
            }
          }}
        >
          <polygon
            points="728,461 751,474.5 735,485 712,471.5"
            fill="transparent"
          />
          <polygon
            points="728,464 748,475.5 735,483 715,471.5"
            fill={activePads[2] ? '#FF1755' : '#09090B'}
          />
          {looping && channels.bass && activeStep % 2 === 0 && (
            <polygon
              points="728,467 742,475 735,479 721,471"
              fill="#F3EFE6"
              opacity="0.7"
            />
          )}
        </g>

        {/* Interactive Pad 4 (Key F / 4 — ARP) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Monolith Pad 4 — Arp Lead (Key F or 4)"
          data-pad-index="3"
          className={`monolith-pad ${activePads[3] ? 'monolith-pad-active' : ''}`}
          style={{ opacity: padOpacity(3) }}
          onMouseEnter={() => onPadHover?.(3)}
          onMouseLeave={() => onPadHover?.(null)}
          onClick={(e) => {
            e.stopPropagation();
            onPadPress(3);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPadPress(3);
            }
          }}
        >
          <polygon
            points="754,476 777,489.5 761,500 738,486.5"
            fill="transparent"
          />
          <polygon
            points="754,479 774,490.5 761,498 741,486.5"
            fill={activePads[3] ? '#FF1755' : '#2E2C34'}
          />
          {looping && channels.arp && (
            <polygon
              points="754,482 768,490 761,494 747,486"
              fill={accentCrimson}
              opacity={activeStep % 2 === 1 ? 0.9 : 0.35}
            />
          )}
        </g>

        {/* Interactive Rotary Knob 1 (Key G / 5 — Crimson Cap / Chord & Filter) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Monolith Knob 1 — Synth Chord & Filter Sweep (Key G or 5)"
          data-pad-index="4"
          className={`monolith-pad ${activePads[4] ? 'monolith-pad-active' : ''}`}
          onMouseEnter={() => onPadHover?.(4)}
          onMouseLeave={() => onPadHover?.(null)}
          onClick={(e) => {
            e.stopPropagation();
            onPadPress(4);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPadPress(4);
            }
          }}
        >
          <polygon
            points="748,412 764,421 748,430 732,421"
            fill={activePads[4] ? '#F3EFE6' : accentCrimson}
          />
          <polygon points="732,421 748,430 748,440 732,431" fill="#1C1B21" />
          <polygon points="748,430 764,421 764,431 748,440" fill="#09090B" />
        </g>

        {/* Interactive Rotary Knob 2 (Key H / 6 — Obsidian Cap / Shimmer) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Monolith Knob 2 — Hi-Hat Shimmer (Key H or 6)"
          data-pad-index="5"
          className={`monolith-pad ${activePads[5] ? 'monolith-pad-active' : ''}`}
          onMouseEnter={() => onPadHover?.(5)}
          onMouseLeave={() => onPadHover?.(null)}
          onClick={(e) => {
            e.stopPropagation();
            onPadPress(5);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPadPress(5);
            }
          }}
        >
          <polygon
            points="790,436 806,445 790,454 774,445"
            fill={activePads[5] ? '#FF1755' : '#26242C'}
          />
          <polygon
            points={`${790 + knobDotOffset.dx},${441 + knobDotOffset.dy} ${796 + knobDotOffset.dx},${444.5 + knobDotOffset.dy} ${790 + knobDotOffset.dx},${448 + knobDotOffset.dy} ${784 + knobDotOffset.dx},${444.5 + knobDotOffset.dy}`}
            fill="#F3EFE6"
          />
          <polygon points="774,445 790,454 790,464 774,455" fill="#16151A" />
          <polygon points="790,454 806,445 806,455 790,464" fill="#09090B" />
        </g>

        {/* Tall Vertical Monolith Tower */}
        <polygon points="702,216 780,261 702,306 624,261" fill="#F3EFE6" />
        <polygon points="624,261 702,306 702,442 624,397" fill="#1F1E25" />
        <polygon points="702,306 780,261 780,397 702,442" fill="#131217" />

        {/* Carved Glowing Portal Arch */}
        <polygon points="722,356 760,334 760,408 722,430" fill="#070709" />
        <polygon
          points="722,356 734,349 734,423 722,430"
          fill={modePortalColor}
          opacity={signalPulseActive || isBeat ? 1 : 0.92}
        />
        <polygon
          points="722,430 760,408 748,401 722,416"
          fill={modePortalColor}
          opacity={signalPulseActive || isBeat ? 0.65 : 0.34}
        />

        {/* Speaker / Vent Louvers */}
        <polygon
          points="642,296 684,320 684,325 642,301"
          fill={accentBone}
          opacity={looping && activeStep % 4 === 0 ? 1 : 0.88}
        />
        <polygon
          points="642,310 684,334 684,339 642,315"
          fill={accentBone}
          opacity={looping && activeStep % 4 === 1 ? 0.95 : 0.4}
        />
        <polygon
          points="642,324 684,348 684,353 642,329"
          fill={accentBone}
          opacity={looping && activeStep % 4 === 2 ? 0.95 : 0.4}
        />
        <polygon
          points="642,338 684,362 684,367 642,343"
          fill={modePortalColor}
          opacity={looping && activeStep % 4 === 3 ? 1 : 0.95}
        />

        {/* Floating Upper Crown Terrace */}
        <polygon points="702,172 754,202 702,232 650,202" fill="#2A2830" />
        <polygon points="650,202 702,232 702,244 650,214" fill="#1B1A20" />
        <polygon points="702,232 754,202 754,214 702,244" fill="#111014" />
        <polygon
          points="702,184 732,201.3 702,218.6 672,201.3"
          fill={modePortalColor}
          opacity={crownGlowOpacity}
        />

        {/* Real-time Floating Pixelated Isometric Waveform */}
        <g id="iso-waveform">
          {WAVEFORM_BARS.map((bar, idx) => {
            const barFill =
              overclock
                ? bar.color === '#FF1755'
                  ? '#F3EFE6'
                  : '#FF1755'
                : patchId === 'SECRET' && idx % 2 === 1
                  ? '#FF1755'
                  : bar.color;
            const capFill =
              bar.capColor && overclock
                ? bar.capColor === '#FF1755'
                  ? '#F3EFE6'
                  : '#FF1755'
                : bar.capColor;

            return (
              <g key={bar.x}>
                <rect
                  ref={(el) => {
                    barRefs.current[idx] = el;
                  }}
                  x={bar.x}
                  y={bar.baseY - bar.defaultH}
                  width="8"
                  height={bar.defaultH}
                  fill={barFill}
                  opacity={bar.opacity}
                />
                {capFill && (
                  <rect
                    ref={(el) => {
                      capRefs.current[idx] = el;
                    }}
                    x={bar.x}
                    y={bar.baseY - bar.defaultH - 4 - bar.capH}
                    width="8"
                    height={bar.capH}
                    fill={capFill}
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* Optional orbiting cubes (for standalone Mobile SVG rendering) */}
        {includeOrbitingCubes && onCubeClick && (
          <>
            <g
              role="button"
              tabIndex={0}
              aria-label="Orbiting anomaly cube left — click to unlock secret synth variation"
              className="animate-float-cube-a cursor-pointer outline-none"
              onClick={() => onCubeClick('left')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onCubeClick('left');
                }
              }}
            >
              <circle cx="560" cy="233" r="24" fill="transparent" />
              <polygon
                points="560,218 573,225.5 560,233 547,225.5"
                fill={overclock || overdriveActive ? '#FF1755' : '#F3EFE6'}
              />
              <polygon points="547,225.5 560,233 560,248 547,240.5" fill="#ABA59B" />
              <polygon points="560,233 573,225.5 573,240.5 560,248" fill="#232128" />
            </g>
            <g
              role="button"
              tabIndex={0}
              aria-label="Orbiting anomaly cube right — click to unlock secret synth variation"
              className="animate-float-cube-b cursor-pointer outline-none"
              onClick={() => onCubeClick('right')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onCubeClick('right');
                }
              }}
            >
              <circle cx="884" cy="279" r="24" fill="transparent" />
              <polygon
                points="884,264 897,271.5 884,279 871,271.5"
                fill={overclock || overdriveActive ? '#F3EFE6' : '#FF1755'}
              />
              <polygon points="871,271.5 884,279 884,294 871,286.5" fill="#24222A" />
              <polygon points="884,279 897,271.5 897,286.5 884,294" fill="#121116" />
            </g>
          </>
        )}
      </g>
    </g>
  );
}
