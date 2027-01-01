import { PROFILE, PROJECTS, SYNTH_PADS, SYNTH_PRESETS } from '../data/portfolio';
import type { FilterMode, PortfolioProject, SynthPatchId } from '../data/portfolio';
import type { LoopChannelState } from '../audio/synthEngine';
import { BrandCube } from './BrandCube';
import { MonolithGeometry } from './Monolith';

interface MobileLayoutProps {
  filterMode: FilterMode;
  muted: boolean;
  looping: boolean;
  channels: LoopChannelState;
  activeStep: number;
  activePads: Record<number, boolean>;
  patchId: SynthPatchId;
  overclock: boolean;
  glitching: boolean;
  overdriveActive: boolean;
  knobAngle: number;
  onReset: () => void;
  onFilterToggle: (cat: 'SWE' | 'AUDIO') => void;
  onToggleMute: () => void;
  onToggleLoop: () => void;
  onPadPress: (padIndex: number) => void;
  onCubeClick: (cube: 'left' | 'right') => void;
  onToggleOverclock: () => void;
  onSelectProject: (project: PortfolioProject) => void;
  onOpenInfo: () => void;
  onEnterFastMode: () => void;
}

/** Mini isometric icon matching each concept-b tile variant */
function MiniIsoTileIcon({ index, overclock }: { index: PortfolioProject['index']; overclock: boolean }) {
  const sweStroke = overclock ? '#FF1755' : '#F3EFE6';
  const audioStroke = overclock ? '#F3EFE6' : '#FF1755';

  return (
    <svg
      width="56"
      height="46"
      viewBox="0 0 140 112"
      fill="none"
      shapeRendering="crispEdges"
      className="shrink-0"
      aria-hidden="true"
    >
      <polygon points="70,18 128,51.5 70,85 12,51.5" fill="#25232B" />
      <polygon points="12,51.5 70,85 70,99 12,65.5" fill="#17161C" />
      <polygon points="70,85 128,51.5 128,65.5 70,99" fill="#0E0D12" />
      <polyline
        points="12,51.5 70,18 128,51.5"
        stroke={index === '03' || index === '04' ? audioStroke : sweStroke}
        strokeWidth="2.2"
        fill="none"
      />
      {index === '01' && (
        <>
          <polygon points="70,29 88,39.5 70,50 52,39.5" fill="#F3EFE6" />
          <polygon points="52,39.5 70,50 70,63 52,52.5" fill="#B5AFA4" />
          <polygon points="70,50 88,39.5 88,52.5 70,63" fill="#78736B" />
        </>
      )}
      {index === '02' && (
        <>
          <polygon points="70,35 94,49 70,63 46,49" fill="#8C877E" />
          <polygon points="70,24 88,34.5 70,45 52,34.5" fill="#F3EFE6" />
        </>
      )}
      {index === '03' && (
        <>
          <rect x="52" y="36" width="6" height="22" fill={audioStroke} />
          <rect x="67" y="26" width="6" height="32" fill="#F3EFE6" />
          <rect x="82" y="32" width="6" height="26" fill={audioStroke} />
        </>
      )}
      {index === '04' && (
        <>
          <polygon points="70,32 96,47 70,62 44,47" fill={audioStroke} />
          <polygon points="70,40 83,47.5 70,55 57,47.5" fill="#09090B" />
        </>
      )}
    </svg>
  );
}

/**
 * Responsive Mobile Layout (< 960px, audited at 390x844):
 * Vertically stacks hero, scaled interactive monolith + controls, and the 4 project nodes
 * with zero horizontal overflow and touch-friendly tap targets.
 */
export function MobileLayout({
  filterMode,
  muted,
  looping,
  channels,
  activeStep,
  activePads,
  patchId,
  overclock,
  glitching,
  overdriveActive,
  knobAngle,
  onReset,
  onFilterToggle,
  onToggleMute,
  onToggleLoop,
  onPadPress,
  onCubeClick,
  onToggleOverclock,
  onSelectProject,
  onOpenInfo,
  onEnterFastMode,
}: MobileLayoutProps) {
  const channelKeys: ('kick' | 'snare' | 'bass' | 'arp')[] = [
    'kick',
    'snare',
    'bass',
    'arp',
  ];

  return (
    <div
      data-view="mobile"
      className="void-backdrop relative z-10 min-h-screen w-full max-w-full overflow-x-hidden pb-16"
    >
      {/* Compact Touch-Friendly Header */}
      <header className="flex items-center justify-between px-5 pt-5 pb-3">
        <BrandCube initials={PROFILE.initials} overclock={overclock} onClick={onReset} />

        <nav className="flex items-center gap-3.5" aria-label="Mobile navigation">
          <button
            type="button"
            onClick={onToggleMute}
            className="font-mono-tech min-h-[40px] cursor-pointer border-0 bg-transparent px-1 text-[11px] tracking-[0.16em] text-[#F3EFE6]/75"
          >
            [SFX:
            <span className={muted ? 'text-[#F3EFE6]/45' : 'text-[#FF1755]'}>
              {muted ? 'OFF' : 'ON'}
            </span>
            ]
          </button>
          <button
            type="button"
            onClick={onEnterFastMode}
            data-fast-mode-toggle="enter-mobile"
            className="font-mono-tech min-h-[40px] cursor-pointer border-0 bg-transparent px-1 text-[11px] tracking-[0.16em] text-[#F3EFE6]/75"
          >
            [FAST]
          </button>
          <button
            type="button"
            onClick={onOpenInfo}
            className="font-mono-tech min-h-[40px] cursor-pointer border-0 bg-transparent px-1 text-[11px] tracking-[0.16em] text-[#F3EFE6]"
          >
            INFO
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="px-5 pt-3">
        <h1 className="font-display text-[38px] leading-[0.95] font-bold tracking-[-0.03em] text-[#F3EFE6]">
          {PROFILE.firstName}
          <br />
          {PROFILE.lastName}
        </h1>

        <div className="mt-3 mb-2 flex items-center gap-2.5">
          <span className="h-[2px] w-12 bg-[#FF1755]" />
          <span className="h-[6px] w-[6px] bg-[#F3EFE6]" />
        </div>

        {/* Interactive SWE / AUDIO Filter */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onFilterToggle('SWE')}
            className={`font-pixel min-h-[40px] cursor-pointer border-0 bg-transparent pr-2 text-[13px] tracking-[0.22em] transition-opacity ${
              filterMode === 'AUDIO' ? 'opacity-40' : 'opacity-100'
            }`}
            style={{
              color: filterMode === 'SWE' ? '#FFFFFF' : 'var(--bone-top)',
              textDecoration: filterMode === 'SWE' ? 'underline' : 'none',
              textUnderlineOffset: '6px',
            }}
          >
            SWE
          </button>
          <span className="font-pixel text-[13px] text-[#FF1755]">/</span>
          <button
            type="button"
            onClick={() => onFilterToggle('AUDIO')}
            className={`font-pixel min-h-[40px] cursor-pointer border-0 bg-transparent pl-2 text-[13px] tracking-[0.22em] transition-opacity ${
              filterMode === 'SWE' ? 'opacity-40' : 'opacity-100'
            }`}
            style={{
              color: filterMode === 'AUDIO' ? 'var(--crimson)' : 'var(--bone-top)',
              textDecoration: filterMode === 'AUDIO' ? 'underline' : 'none',
              textUnderlineOffset: '6px',
            }}
          >
            AUDIO
          </button>
          {filterMode !== 'ALL' && (
            <span className="font-mono-tech ml-2 text-[10px] tracking-[0.18em] text-[#F3EFE6]/45">
              [{SYNTH_PRESETS[patchId].name}]
            </span>
          )}
          {overclock && (
            <button
              type="button"
              onClick={onToggleOverclock}
              className="font-mono-tech ml-2 cursor-pointer border-0 bg-transparent p-0 text-[10px] tracking-[0.18em] text-[#FF1755]"
            >
              [EXIT OVERCLOCK]
            </button>
          )}
        </div>
      </section>

      {/* Scaled Interactive Monolith */}
      <section className="relative mx-auto mt-1 flex w-full max-w-[350px] flex-col items-center px-3">
        <svg
          viewBox="536 72 372 604"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="crispEdges"
          className="h-auto w-full max-w-[228px] select-none"
          aria-label="Interactive Isometric Synth Monolith"
        >
          <MonolithGeometry
            activePads={activePads}
            looping={looping}
            channels={channels}
            activeStep={activeStep}
            patchId={patchId}
            signalPulseActive={false}
            overclock={overclock}
            glitching={glitching}
            knobAngle={knobAngle}
            onPadPress={onPadPress}
            includeOrbitingCubes
            onCubeClick={onCubeClick}
            overdriveActive={overdriveActive}
          />
        </svg>

        {/* Touch-friendly synth trigger bar + [LOOP] */}
        <div className="mt-2 flex w-full items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            {SYNTH_PADS.slice(0, 4).map((pad, idx) => {
              const isMutedChan = looping && !channels[channelKeys[idx]];
              return (
                <button
                  key={pad.id}
                  type="button"
                  onClick={() => onPadPress(pad.index)}
                  className={`font-mono-tech min-h-[40px] cursor-pointer border px-2.5 text-[10px] tracking-[0.14em] transition-colors ${
                    activePads[pad.index]
                      ? 'border-[#FF1755] bg-[#FF1755] text-[#09090B]'
                      : isMutedChan
                        ? 'border-[#1F1E25] bg-transparent text-[#F3EFE6]/30'
                        : 'border-[#28262E] bg-[#0E0D11]/80 text-[#F3EFE6]/80'
                  }`}
                >
                  {pad.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleLoop}
            data-loop-toggle="mobile"
            className={`font-mono-tech min-h-[40px] cursor-pointer border px-3 text-[10px] font-semibold tracking-[0.18em] transition-colors ${
              looping
                ? 'border-[#FF1755] bg-[#FF1755]/15 text-[#FF1755]'
                : 'border-[#28262E] bg-transparent text-[#F3EFE6]/75'
            }`}
          >
            {looping ? '[LOOP: ON]' : '[LOOP]'}
          </button>
        </div>
      </section>

      {/* Stacked Isometric Project Nodes 01–04 */}
      <section className="mt-6 px-5" aria-label="Projects">
        <div className="mb-3 flex items-center justify-between border-b border-[#1F1E25] pb-2">
          <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#F3EFE6]/45">
            NODES // 01–04
          </span>
          <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#F3EFE6]/35">
            TAP TO INSPECT
          </span>
        </div>

        <div className="divide-y divide-[#1A191F]">
          {PROJECTS.map((project) => {
            const isAudio = project.category === 'AUDIO';
            const dimmed = filterMode !== 'ALL' && project.category !== filterMode;
            return (
              <button
                key={project.id}
                type="button"
                data-mobile-project={project.id}
                onClick={() => onSelectProject(project)}
                className="flex min-h-[76px] w-full cursor-pointer items-center gap-4 border-0 bg-transparent py-4 text-left transition-opacity"
                style={{ opacity: dimmed ? 0.25 : 1 }}
              >
                <MiniIsoTileIcon index={project.index} overclock={overclock} />
                <div className="min-w-0 flex-1">
                  <span
                    className="font-mono-tech block text-[10px] font-semibold tracking-[0.24em]"
                    style={{
                      color: isAudio ? 'var(--crimson)' : 'rgba(243,239,230,0.78)',
                    }}
                  >
                    {project.index} // {project.category}
                  </span>
                  <span className="font-pixel mt-0.5 block truncate text-[16px] tracking-[0.04em] text-[#F3EFE6]">
                    {project.title}
                  </span>
                  <span className="font-mono-tech mt-0.5 block text-[11px] tracking-[0.18em] text-[#F3EFE6]/48">
                    {project.subtitle}
                  </span>
                </div>
                <span className="font-mono-tech text-[12px] text-[#F3EFE6]/45">→</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
