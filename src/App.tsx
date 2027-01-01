import { useCallback, useEffect, useRef, useState } from 'react';
import { synthEngine } from './audio/synthEngine';
import type { LoopChannel, LoopChannelState } from './audio/synthEngine';
import {
  ACHIEVEMENTS,
  PROFILE,
  PROJECTS,
  SYNTH_PADS,
  SYNTH_PRESETS,
} from './data/portfolio';
import type {
  AchievementDef,
  AchievementId,
  FilterMode,
  PortfolioProject,
  SynthPatchId,
} from './data/portfolio';
import { useKonamiCode } from './hooks/useKonamiCode';
import { useParallax } from './hooks/useParallax';
import { useScrambleText } from './hooks/useScrambleText';
import { VoidGridCanvas } from './components/VoidGridCanvas';
import { BrandCube } from './components/BrandCube';
import { MonolithGeometry } from './components/Monolith';
import { OrbitingCubes } from './components/OrbitingCubes';
import {
  ProjectLabelsOverlay,
  ProjectTilesSvg,
} from './components/ProjectNodes';
import { ProjectModal } from './components/ProjectModal';
import { InfoDrawer } from './components/InfoDrawer';
import { IndexDrawer } from './components/IndexDrawer';
import { FastModeView } from './components/FastModeView';
import { AchievementToast } from './components/AchievementToast';
import { MobileLayout } from './components/MobileLayout';

const CHANNEL_ORDER: LoopChannel[] = ['kick', 'snare', 'bass', 'arp'];

const KEY_TO_PAD: Record<string, number> = {
  a: 0,
  '1': 0,
  s: 1,
  '2': 1,
  d: 2,
  '3': 2,
  f: 3,
  '4': 3,
  g: 4,
  '5': 4,
  h: 5,
  '6': 5,
};

function computeDesktopScale(width: number, height: number): number {
  if (width === 1440 && height === 900) return 1;
  return Math.min(width / 1440, height / 900, 1.18);
}

export function App() {
  const stageRootRef = useRef<HTMLDivElement | null>(null);

  // Viewport responsiveness
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const isMobile = viewport.w < 960;

  // Snappy boot sequence (~1.15s total, skippable on click or keypress)
  // 0: init -> 1: monolith -> 2: nodes & chrome -> 3: complete
  const [bootPhase, setBootPhase] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 3;
    }
    return 0;
  });

  // Core navigation / modal state
  const [filterMode, setFilterMode] = useState<FilterMode>('ALL');
  const [fastMode, setFastMode] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [audioHudVisible, setAudioHudVisible] = useState(false);

  // Interactive hover & cyber-pixel scramble state
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const hoveredProjectIdRef = useRef<string | null>(null);
  const [hoveredPadIndex, setHoveredPadIndex] = useState<number | null>(null);
  const [scrambleSeed, setScrambleSeed] = useState<Record<string, number>>({});
  const [heroScrambleKey, setHeroScrambleKey] = useState(0);

  // Synthesizer & loop state (starts MUTED by default)
  const [muted, setMuted] = useState(true);
  const [looping, setLooping] = useState(false);
  const [patchId, setPatchId] = useState<SynthPatchId>('ALL');
  const [channels, setChannels] = useState<LoopChannelState>({
    kick: true,
    snare: true,
    bass: true,
    arp: true,
  });
  const [activeStep, setActiveStep] = useState(0);
  const [activePads, setActivePads] = useState<Record<number, boolean>>({});
  const [knobAngle, setKnobAngle] = useState(0);
  const padTimersRef = useRef<Map<number, number>>(new Map());

  // Secrets, glitch & StrictMode-safe achievement toast queue
  const [overclock, setOverclock] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const glitchTimerRef = useRef<number | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<AchievementId[]>([]);
  const unlockedSetRef = useRef<Set<AchievementId>>(new Set());
  const toastQueueRef = useRef<AchievementDef[]>([]);
  const [activeToast, setActiveToast] = useState<AchievementDef | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // 2.5D cursor parallax + radial void spotlight
  const pointerRef = useParallax(stageRootRef, !isMobile && !fastMode);

  // Hero identity scramble on filter switches
  const sweScramble = useScrambleText('SWE', heroScrambleKey, 230);
  const audioScramble = useScrambleText('AUDIO', heroScrambleKey, 230);

  // Viewport resize listener
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Lock background scroll whenever a slide-over modal/drawer is open
  useEffect(() => {
    const modalOpen = Boolean(selectedProject || infoOpen || indexOpen);
    if (!modalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedProject, infoOpen, indexOpen]);

  // Mount-only ~1.15s boot timeline (never resets mid-sequence) + instant skip on click/keypress
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const t1 = window.setTimeout(() => setBootPhase((p) => Math.max(p, 1)), 120);
    const t2 = window.setTimeout(() => setBootPhase((p) => Math.max(p, 2)), 440);
    const t3 = window.setTimeout(() => setBootPhase(3), 1150);

    const skipBoot = () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      setBootPhase(3);
    };

    window.addEventListener('pointerdown', skipBoot, { once: true });
    window.addEventListener('keydown', skipBoot, { once: true });

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('pointerdown', skipBoot);
      window.removeEventListener('keydown', skipBoot);
    };
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    const padTimers = padTimersRef.current;
    return () => {
      padTimers.forEach((id) => window.clearTimeout(id));
      padTimers.clear();
      if (glitchTimerRef.current !== null) window.clearTimeout(glitchTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Subscribe to sequencer beat ticks
  useEffect(() => {
    return synthEngine.onStep((step) => {
      setActiveStep(step);
    });
  }, []);

  const triggerGlitchFlash = useCallback(() => {
    setGlitching(true);
    if (glitchTimerRef.current !== null) {
      window.clearTimeout(glitchTimerRef.current);
    }
    glitchTimerRef.current = window.setTimeout(() => {
      setGlitching(false);
      glitchTimerRef.current = null;
    }, 360);
  }, []);

  // FIFO achievement toast pump (StrictMode-safe: never runs side effects inside setState updaters)
  const pumpToastQueue = useCallback(() => {
    const runNext = () => {
      if (toastTimerRef.current !== null) return;
      const next = toastQueueRef.current.shift();
      if (!next) {
        setActiveToast(null);
        return;
      }

      setActiveToast(next);
      const displayMs = toastQueueRef.current.length > 0 ? 2200 : 3200;
      toastTimerRef.current = window.setTimeout(() => {
        toastTimerRef.current = null;
        if (toastQueueRef.current.length > 0) {
          runNext();
        } else {
          setActiveToast(null);
        }
      }, displayMs);
    };

    runNext();
  }, []);

  const unlockAchievement = useCallback(
    (id: AchievementId) => {
      if (unlockedSetRef.current.has(id)) return;
      unlockedSetRef.current.add(id);
      setUnlockedAchievements((prev) => (prev.includes(id) ? prev : [...prev, id]));

      toastQueueRef.current.push(ACHIEVEMENTS[id]);
      synthEngine.playAchievementChime();
      pumpToastQueue();
    },
    [pumpToastQueue],
  );

  // Trigger a monolith pad/knob (0–5)
  const handlePadPress = useCallback(
    (padIndex: number) => {
      // Auto-unmute on direct pad interaction
      if (synthEngine.isMuted()) {
        synthEngine.setMuted(false);
        setMuted(false);
      }

      // If looping, pads 0–3 toggle real-time channel mute/unmute without blasting a muted channel
      if (synthEngine.isLooping() && padIndex < 4) {
        const { state, enabled } = synthEngine.toggleChannel(CHANNEL_ORDER[padIndex]);
        setChannels(state);
        if (enabled) {
          synthEngine.triggerPad(padIndex);
        } else {
          synthEngine.playMuteTick();
        }
      } else {
        synthEngine.triggerPad(padIndex);
      }

      if (padIndex === 4 || padIndex === 5) {
        setKnobAngle((a) => a + 1);
      }

      setActivePads((prev) => ({ ...prev, [padIndex]: true }));
      const prevTimer = padTimersRef.current.get(padIndex);
      if (prevTimer !== undefined) {
        window.clearTimeout(prevTimer);
      }
      const nextTimer = window.setTimeout(() => {
        padTimersRef.current.delete(padIndex);
        setActivePads((prev) => ({ ...prev, [padIndex]: false }));
      }, 150);
      padTimersRef.current.set(padIndex, nextTimer);

      unlockAchievement('signal-live');
    },
    [unlockAchievement],
  );

  // Toggle 4-channel [LOOP]
  const handleToggleLoop = useCallback(() => {
    const nextLooping = synthEngine.toggleLoop();
    setLooping(nextLooping);
    setMuted(synthEngine.isMuted());

    if (nextLooping) {
      unlockAchievement('groove-locked');
    }
  }, [unlockAchievement]);

  // Toggle [SFX: OFF/ON]
  const handleToggleMute = useCallback(() => {
    const nextMuted = synthEngine.setMuted(!muted);
    setMuted(nextMuted);
    if (nextMuted) {
      setLooping(false);
    } else {
      synthEngine.playUiChime(true);
    }
  }, [muted]);

  // Toggle Dual-Class Filter (SWE / AUDIO)
  const handleFilterToggle = useCallback((category: 'SWE' | 'AUDIO') => {
    setFilterMode((prev) => {
      const next: FilterMode = prev === category ? 'ALL' : category;
      synthEngine.setPatch(next);
      setPatchId(next);
      if (next !== 'AUDIO') {
        setAudioHudVisible(false);
      }
      return next;
    });

    setHeroScrambleKey((k) => k + 1);
    setScrambleSeed((prev) => {
      const next = { ...prev };
      PROJECTS.forEach((p) => {
        next[p.id] = (prev[p.id] || 0) + 1;
      });
      return next;
    });

    synthEngine.playUiChime(category === 'SWE');
  }, []);

  // Hovering an isometric project node (guards against mouseenter+focus double-triggering)
  const handleHoverProject = useCallback((project: PortfolioProject | null) => {
    const nextId = project ? project.id : null;
    if (hoveredProjectIdRef.current === nextId) return;
    hoveredProjectIdRef.current = nextId;
    setHoveredProjectId(nextId);

    if (project) {
      setScrambleSeed((prev) => ({
        ...prev,
        [project.id]: (prev[project.id] || 0) + 1,
      }));
      synthEngine.playHoverBlip(project.hoverBlipHz);
    }
  }, []);

  // Opening a project clears any stuck tile hover behind the modal backdrop
  const handleSelectProject = useCallback((project: PortfolioProject) => {
    hoveredProjectIdRef.current = null;
    setHoveredProjectId(null);
    setSelectedProject(project);
    synthEngine.playUiChime(true);
  }, []);

  // Clicking an orbiting mini-cube easter egg toggles Overdrive Arp visually + audibly
  const handleCubeClick = useCallback(
    (cube: 'left' | 'right') => {
      triggerGlitchFlash();
      const activatingSecret = patchId !== 'SECRET';
      const nextPatch: SynthPatchId = activatingSecret
        ? 'SECRET'
        : filterMode === 'ALL'
          ? 'ALL'
          : filterMode;

      synthEngine.setPatch(nextPatch);
      setPatchId(nextPatch);

      if (synthEngine.isMuted()) {
        synthEngine.setMuted(false);
        setMuted(false);
      }
      synthEngine.playGlitchBurst(false, cube === 'right');

      unlockAchievement('anomaly-found');
    },
    [filterMode, patchId, triggerGlitchFlash, unlockAchievement],
  );

  // Konami Code Overclock / Signal Corruption toggle
  const handleToggleOverclock = useCallback(() => {
    triggerGlitchFlash();
    setOverclock((prev) => {
      const next = !prev;
      if (next) {
        if (!synthEngine.isMuted()) {
          synthEngine.playGlitchBurst(true);
        }
        unlockAchievement('signal-corrupted');
      } else if (!synthEngine.isMuted()) {
        synthEngine.playUiChime(false);
      }
      return next;
    });
  }, [triggerGlitchFlash, unlockAchievement]);

  const konamiCompletedAtRef = useKonamiCode(handleToggleOverclock);

  // Global keyboard shortcuts (Escape + A–H / 1–6 synth triggers)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (selectedProject) {
          setSelectedProject(null);
          return;
        }
        if (infoOpen) {
          setInfoOpen(false);
          return;
        }
        if (indexOpen) {
          setIndexOpen(false);
          return;
        }
        return;
      }

      if (event.repeat) return;
      // Do not fire Pad 0 ('A') on the final keystroke of the Konami sequence
      if (performance.now() - konamiCompletedAtRef.current < 80) return;

      if (fastMode || infoOpen || indexOpen || selectedProject) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const padIdx = KEY_TO_PAD[event.key.toLowerCase()];
      if (padIdx !== undefined) {
        handlePadPress(padIdx);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fastMode, handlePadPress, indexOpen, infoOpen, konamiCompletedAtRef, selectedProject]);

  // Project modal audio preview
  const handlePreviewSignal = useCallback((project: PortfolioProject) => {
    synthEngine.playProjectPreview(project.synthPreviewFreqs);
    setMuted(false);
  }, []);

  // Enter Fast Mode
  const handleEnterFastMode = useCallback(() => {
    hoveredProjectIdRef.current = null;
    setHoveredProjectId(null);
    setFastMode(true);
    setInfoOpen(false);
    setIndexOpen(false);
    unlockAchievement('speedrunner');
  }, [unlockAchievement]);

  // Reset view when clicking top-left CH brand mark
  const handleResetView = useCallback(() => {
    setFilterMode('ALL');
    setPatchId('ALL');
    synthEngine.setPatch('ALL');
    hoveredProjectIdRef.current = null;
    setHoveredProjectId(null);
    setSelectedProject(null);
    setInfoOpen(false);
    setIndexOpen(false);
    setAudioHudVisible(false);
  }, []);

  // Top nav `AUDIO` button cleanly toggles AUDIO focus mode + synth HUD on and off
  const handleAudioNavClick = useCallback(() => {
    if (filterMode === 'AUDIO' && audioHudVisible) {
      setAudioHudVisible(false);
      handleFilterToggle('AUDIO'); // Resets back to ALL
    } else {
      setAudioHudVisible(true);
      if (filterMode !== 'AUDIO') {
        handleFilterToggle('AUDIO');
      } else {
        synthEngine.playUiChime(false);
      }
    }
  }, [audioHudVisible, filterMode, handleFilterToggle]);

  const stageScale = computeDesktopScale(viewport.w, viewport.h);
  const overdriveActive = patchId === 'SECRET';
  const hoveredPad = hoveredPadIndex !== null ? SYNTH_PADS[hoveredPadIndex] : null;

  // Build contextual micro-readout tucked cleanly under [LOOP] (hidden at rest!)
  let monolithReadout: string | null = null;
  if (hoveredPad) {
    if (looping && hoveredPad.index < 4) {
      const ch = CHANNEL_ORDER[hoveredPad.index];
      monolithReadout = `${channels[ch] ? 'MUTE' : 'UNMUTE'} ${hoveredPad.label} [${hoveredPad.keyHint}]`;
    } else {
      monolithReadout = `${hoveredPad.label} [${hoveredPad.keyHint} / ${hoveredPad.numHint}]`;
    }
  } else if (looping || audioHudVisible || overdriveActive) {
    monolithReadout = `${SYNTH_PRESETS[patchId].name} · KEYS A–H`;
  }

  // Fast Mode Recruiter View
  if (fastMode) {
    return (
      <div className={overclock ? 'overclock-active' : undefined}>
        <FastModeView
          muted={muted}
          onToggleMute={handleToggleMute}
          onExitFastMode={() => setFastMode(false)}
          onSelectProject={handleSelectProject}
          onCopyEmail={() => synthEngine.playUiChime(true)}
        />
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onPreviewSignal={handlePreviewSignal}
        />
        <AchievementToast
          activeToast={activeToast}
          unlockedIds={unlockedAchievements}
          placement="top-right"
        />
      </div>
    );
  }

  return (
    <div
      ref={stageRootRef}
      className={`void-backdrop relative min-h-screen w-full overflow-hidden ${
        overclock ? 'overclock-active' : ''
      }`}
    >
      {/* Layer 0: Cursor-reactive 30° isometric void spotlight grid (directly above radial void, behind scene!) */}
      {!isMobile && (
        <VoidGridCanvas pointerRef={pointerRef} overclock={overclock} />
      )}

      {/* Subtle Konami Overclock scanline overlay */}
      {overclock && (
        <div
          aria-hidden="true"
          className="overclock-scanlines pointer-events-none fixed inset-0 z-30"
        />
      )}

      {/* Responsive Switch: Mobile (< 960px) vs Desktop 1440×900 Isometric Stage */}
      {isMobile ? (
        <MobileLayout
          filterMode={filterMode}
          muted={muted}
          looping={looping}
          channels={channels}
          activeStep={activeStep}
          activePads={activePads}
          patchId={patchId}
          overclock={overclock}
          glitching={glitching}
          overdriveActive={overdriveActive}
          knobAngle={knobAngle}
          onReset={handleResetView}
          onFilterToggle={handleFilterToggle}
          onToggleMute={handleToggleMute}
          onToggleLoop={handleToggleLoop}
          onPadPress={handlePadPress}
          onCubeClick={handleCubeClick}
          onToggleOverclock={handleToggleOverclock}
          onSelectProject={handleSelectProject}
          onOpenInfo={() => {
            setInfoOpen(true);
            synthEngine.playUiChime(true);
          }}
          onEnterFastMode={handleEnterFastMode}
        />
      ) : (
        <main
          aria-label="Chadi Hassen — Isometric Portfolio & Synthesizer"
          className="relative z-10 flex h-screen w-screen items-center justify-center overflow-hidden bg-transparent"
        >
          {/* Fixed-coordinate 1440x900 spatial composition matching concept-b/reference-1440x900.png */}
          <div
            className="relative h-[900px] w-[1440px] shrink-0 overflow-hidden select-none"
            style={{
              transform: `scale(${stageScale})`,
              transformOrigin: 'center center',
            }}
          >
            {/* Layer 0b: Sparse floating pixel stars (deep subtle parallax) */}
            <svg
              viewBox="0 0 1440 900"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              shapeRendering="crispEdges"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] h-[900px] w-[1440px]"
              style={{
                transform:
                  'translate3d(calc(var(--px, 0) * -6px), calc(var(--py, 0) * -4px), 0)',
                willChange: 'transform',
              }}
            >
              <rect x="242" y="88" width="2" height="2" fill="#F3EFE6" opacity="0.38" />
              <rect x="468" y="132" width="3" height="3" fill="#FF1755" opacity="0.65" />
              <rect x="974" y="106" width="2" height="2" fill="#F3EFE6" opacity="0.35" />
              <rect x="1326" y="182" width="3" height="3" fill="#F3EFE6" opacity="0.5" />
              <rect x="118" y="424" width="2" height="2" fill="#F3EFE6" opacity="0.35" />
              <rect x="1348" y="644" width="2" height="2" fill="#FF1755" opacity="0.5" />
              <rect x="812" y="814" width="3" height="3" fill="#F3EFE6" opacity="0.35" />
              <rect x="1220" y="790" width="2" height="2" fill="#FF1755" opacity="0.55" />
            </svg>

            {/* Layer 1: Central Monolith + Isometric Project Nodes + Labels + [LOOP] */}
            <div
              className="absolute inset-0 z-[2]"
              style={{
                transform:
                  'translate3d(calc(var(--px, 0) * 10px), calc(var(--py, 0) * 7px), 0)',
                willChange: 'transform',
              }}
            >
              <svg
                viewBox="0 0 1440 900"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                shapeRendering="crispEdges"
                className="absolute inset-0 h-[900px] w-[1440px]"
              >
                {/* Project Tiles 01–04 + Signal Traces (Boot phase >= 2) */}
                <g
                  className={`boot-piece ${
                    bootPhase >= 2 ? 'boot-piece-visible' : 'boot-piece-hidden-down'
                  }`}
                >
                  <ProjectTilesSvg
                    projects={PROJECTS}
                    hoveredId={hoveredProjectId}
                    filterMode={filterMode}
                    overclock={overclock}
                    onHover={handleHoverProject}
                    onSelect={handleSelectProject}
                  />
                </g>

                {/* Central Isometric Monolith Synth (Boot phase >= 1) */}
                <g
                  className={`boot-piece ${
                    bootPhase >= 1 ? 'boot-piece-visible' : 'boot-piece-hidden-up'
                  }`}
                >
                  <MonolithGeometry
                    activePads={activePads}
                    looping={looping}
                    channels={channels}
                    activeStep={activeStep}
                    patchId={patchId}
                    signalPulseActive={hoveredProjectId !== null}
                    overclock={overclock}
                    glitching={glitching}
                    knobAngle={knobAngle}
                    onPadPress={handlePadPress}
                    onPadHover={setHoveredPadIndex}
                  />
                </g>
              </svg>

              {/* Floating Isometric Project Labels (synchronized inside Layer 1) */}
              <ProjectLabelsOverlay
                projects={PROJECTS}
                hoveredId={hoveredProjectId}
                filterMode={filterMode}
                scrambleSeed={scrambleSeed}
                overclock={overclock}
                visible={bootPhase >= 2}
                onHover={handleHoverProject}
                onSelect={handleSelectProject}
              />

              {/* Tiny [LOOP] toggle tucked cleanly beside the monolith console deck */}
              <div
                className={`boot-piece absolute z-20 flex flex-col items-start gap-1.5 ${
                  bootPhase >= 2 ? 'boot-piece-visible' : 'boot-piece-hidden-down'
                }`}
                style={{ left: 794, top: 530 }}
              >
                <button
                  type="button"
                  onClick={handleToggleLoop}
                  data-loop-toggle="desktop"
                  className="group font-mono-tech flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-[11px] font-medium tracking-[0.2em] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
                  style={{
                    color: looping ? 'var(--crimson)' : 'rgba(243, 239, 230, 0.52)',
                  }}
                  title="Toggle 4-channel Web Audio groove (click monolith pads to mute/unmute layers)"
                >
                  <span className="transition-colors group-hover:text-[#F3EFE6]">
                    {looping ? '[LOOP: ON]' : '[LOOP]'}
                  </span>
                  {looping && (
                    <span className="flex items-center gap-1" aria-hidden="true">
                      {CHANNEL_ORDER.map((ch, idx) => (
                        <span
                          key={ch}
                          className="inline-block h-[4px] w-[4px] transition-opacity"
                          style={{
                            backgroundColor: channels[ch]
                              ? activeStep % 4 === idx
                                ? '#F3EFE6'
                                : '#FF1755'
                              : '#28262E',
                          }}
                        />
                      ))}
                    </span>
                  )}
                </button>

                {/* Whisper-quiet hover/active readout (completely hidden at rest) */}
                {monolithReadout && (
                  <div
                    data-monolith-readout
                    className="font-mono-tech pointer-events-none text-[9px] tracking-[0.2em] text-[#F3EFE6]/50 whitespace-nowrap"
                  >
                    {monolithReadout}
                  </div>
                )}
              </div>
            </div>

            {/* Layer 2: Foreground Orbiting Satellite Mini-Cubes (zero-lag 2.5D parallax) */}
            <OrbitingCubes
              onCubeClick={handleCubeClick}
              overdriveActive={overdriveActive}
              overclock={overclock}
              visible={bootPhase >= 2}
            />

            {/* Top-Left Brand Mark: brand-cube.svg + CH */}
            <div
              className={`boot-piece absolute z-30 ${
                bootPhase >= 2 ? 'boot-piece-visible' : 'boot-piece-hidden-up'
              }`}
              style={{ top: 44, left: 64 }}
            >
              <BrandCube
                initials={PROFILE.initials}
                overclock={overclock}
                onClick={handleResetView}
              />
            </div>

            {/* Top-Right Minimal Navigation */}
            <nav
              aria-label="Primary navigation"
              className={`boot-piece font-mono-tech absolute z-30 flex items-center gap-8 text-[12px] font-medium tracking-[0.22em] ${
                bootPhase >= 2 ? 'boot-piece-visible' : 'boot-piece-hidden-up'
              }`}
              style={{ top: 46, right: 64, color: 'var(--bone-muted)' }}
            >
              <button
                type="button"
                onClick={() => {
                  setIndexOpen(true);
                  synthEngine.playUiChime(true);
                }}
                className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 tracking-[0.22em] text-inherit transition-colors hover:text-[#F3EFE6] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
              >
                INDEX
              </button>

              <button
                type="button"
                onClick={handleAudioNavClick}
                data-nav="audio"
                aria-pressed={filterMode === 'AUDIO'}
                className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 tracking-[0.22em] transition-colors hover:text-[#F3EFE6] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
                style={{
                  color: filterMode === 'AUDIO' ? 'var(--crimson)' : 'inherit',
                }}
              >
                AUDIO
              </button>

              <button
                type="button"
                onClick={() => {
                  setInfoOpen(true);
                  synthEngine.playUiChime(true);
                }}
                data-nav="info"
                className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 tracking-[0.22em] text-inherit transition-colors hover:text-[#F3EFE6] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
              >
                INFO
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                data-sfx-toggle="desktop"
                className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 tracking-[0.18em] transition-colors hover:text-[#F3EFE6] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
                style={{ color: muted ? 'var(--bone-subtle)' : 'var(--bone-top)' }}
              >
                [SFX:{' '}
                <span style={{ color: muted ? 'inherit' : 'var(--crimson)' }}>
                  {muted ? 'OFF' : 'ON'}
                </span>
                ]
              </button>

              <button
                type="button"
                onClick={handleEnterFastMode}
                data-fast-mode-toggle="enter"
                className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 tracking-[0.18em] text-[#F3EFE6]/65 transition-colors hover:text-[#FF1755] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
              >
                [FAST MODE]
              </button>
            </nav>

            {/* Hero Display Block — exact concept-b coordinates (top: 138, left: 64) */}
            <header
              className={`boot-piece absolute z-30 ${
                bootPhase >= 2 ? 'boot-piece-visible' : 'boot-piece-hidden-up'
              }`}
              style={{ top: 138, left: 64 }}
            >
              <h1
                className="font-display m-0 font-bold whitespace-nowrap"
                style={{
                  fontSize: '62px',
                  lineHeight: 0.96,
                  letterSpacing: '-0.03em',
                  color: 'var(--bone-top)',
                }}
              >
                {PROFILE.firstName}
                <br />
                {PROFILE.lastName}
              </h1>

              {/* Signature crimson slash rule + bone square */}
              <div
                className="flex items-center gap-[10px]"
                style={{ margin: '20px 0 16px' }}
              >
                <span
                  className="inline-block h-[2px] w-[56px]"
                  style={{
                    backgroundColor: overclock ? 'var(--bone-top)' : 'var(--crimson)',
                  }}
                />
                <span
                  className="inline-block h-[6px] w-[6px]"
                  style={{
                    backgroundColor: overclock ? 'var(--crimson)' : 'var(--bone-top)',
                  }}
                />
              </div>

              {/* Dual-Class Interactive Filter: SWE / AUDIO */}
              <div
                className="font-pixel flex items-center"
                style={{ fontSize: '15px', letterSpacing: '0.22em' }}
                role="group"
                aria-label="Filter projects by discipline"
              >
                <button
                  type="button"
                  data-filter="SWE"
                  aria-pressed={filterMode === 'SWE'}
                  onClick={() => handleFilterToggle('SWE')}
                  className={`font-pixel cursor-pointer border-0 bg-transparent p-0 tracking-[0.22em] transition-all hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755] ${
                    sweScramble.isChromatic ? 'chromatic-split' : ''
                  }`}
                  style={{
                    color:
                      filterMode === 'AUDIO'
                        ? 'rgba(243, 239, 230, 0.34)'
                        : 'var(--bone-top)',
                    textDecoration: filterMode === 'SWE' ? 'underline' : 'none',
                    textUnderlineOffset: '6px',
                  }}
                >
                  {sweScramble.displayText}
                </button>

                <span
                  style={{
                    color: overclock ? 'var(--bone-top)' : 'var(--crimson)',
                    margin: '0 8px',
                  }}
                >
                  /
                </span>

                <button
                  type="button"
                  data-filter="AUDIO"
                  aria-pressed={filterMode === 'AUDIO'}
                  onClick={() => handleFilterToggle('AUDIO')}
                  className={`font-pixel cursor-pointer border-0 bg-transparent p-0 tracking-[0.22em] transition-all hover:text-[#FF1755] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755] ${
                    audioScramble.isChromatic ? 'chromatic-split' : ''
                  }`}
                  style={{
                    color:
                      filterMode === 'AUDIO'
                        ? 'var(--crimson)'
                        : filterMode === 'SWE'
                          ? 'rgba(243, 239, 230, 0.34)'
                          : 'var(--bone-top)',
                    textDecoration: filterMode === 'AUDIO' ? 'underline' : 'none',
                    textUnderlineOffset: '6px',
                  }}
                >
                  {audioScramble.displayText}
                </button>
              </div>

              {/* Minimal active mode / overclock readout (hidden at clean default state) */}
              {(filterMode !== 'ALL' || overclock) && (
                <div className="mt-3 flex items-center gap-3">
                  {filterMode !== 'ALL' && (
                    <button
                      type="button"
                      onClick={() => handleFilterToggle(filterMode)}
                      className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 text-[10px] tracking-[0.2em] text-[#F3EFE6]/45 hover:text-[#F3EFE6]"
                    >
                      [{SYNTH_PRESETS[patchId].name} · RESET]
                    </button>
                  )}
                  {overclock && (
                    <button
                      type="button"
                      onClick={handleToggleOverclock}
                      className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 text-[10px] tracking-[0.2em] text-[#FF1755] hover:underline"
                    >
                      [OVERCLOCK ACTIVE · EXIT]
                    </button>
                  )}
                </div>
              )}
            </header>

            {/* Snappy Boot Micro-Stamp (disappears cleanly after ~1.15s or instant click/key) */}
            {bootPhase < 3 && (
              <div
                aria-hidden="true"
                className="font-mono-tech pointer-events-none absolute bottom-7 left-16 z-30 flex items-center gap-3 text-[10px] tracking-[0.24em] text-[#F3EFE6]/45"
              >
                <span className="inline-block h-1.5 w-1.5 bg-[#FF1755]" />
                <span>SYS.INIT // CH.MONOLITH</span>
              </div>
            )}
          </div>
        </main>
      )}

      {/* Overlays & Modals */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onPreviewSignal={handlePreviewSignal}
      />

      <InfoDrawer
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        onCopyEmail={() => synthEngine.playUiChime(true)}
      />

      <IndexDrawer
        open={indexOpen}
        projects={PROJECTS}
        filterMode={filterMode}
        onFilterChange={(next) => {
          setFilterMode(next);
          synthEngine.setPatch(next);
          setPatchId(next);
        }}
        onSelectProject={handleSelectProject}
        onClose={() => setIndexOpen(false)}
      />

      <AchievementToast
        activeToast={activeToast}
        unlockedIds={unlockedAchievements}
      />
    </div>
  );
}

export default App;
