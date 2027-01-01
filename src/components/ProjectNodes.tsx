import { useScrambleText } from '../hooks/useScrambleText';
import type { FilterMode, PortfolioProject } from '../data/portfolio';

interface ProjectTilesSvgProps {
  projects: PortfolioProject[];
  hoveredId: string | null;
  filterMode: FilterMode;
  overclock: boolean;
  onHover: (project: PortfolioProject | null) => void;
  onSelect: (project: PortfolioProject) => void;
}

interface ProjectLabelsOverlayProps {
  projects: PortfolioProject[];
  hoveredId: string | null;
  filterMode: FilterMode;
  scrambleSeed: Record<string, number>;
  overclock: boolean;
  visible: boolean;
  onHover: (project: PortfolioProject | null) => void;
  onSelect: (project: PortfolioProject) => void;
}

/**
 * Signal-trace paths linking each floating isometric node directly into the central monolith.
 * Exact concept-b dotted links are preserved, with subtle resting traces for all 4 nodes
 * that fire glowing crimson/white data-pulses on hover.
 */
const SIGNAL_TRACES: Record<string, { d: string; color: string; restOpacity: number }> = {
  // 01 relays through concept-b's (256,654)->(412,714) link up into the monolith plinth
  '01': {
    d: 'M 256 654 L 412 714 L 516 688 L 632 516',
    color: '#F3EFE6',
    restOpacity: 0.18,
  },
  // 02 shoots straight from top-right edge into monolith lower-left plinth
  '02': {
    d: 'M 516 688 L 632 516',
    color: '#F3EFE6',
    restOpacity: 0.14,
  },
  // 03 uses concept-b's exact (964,564)->(876,450) crimson trace into monolith
  '03': {
    d: 'M 964 564 L 876 450',
    color: '#FF1755',
    restOpacity: 0.25,
  },
  // 04 traces cleanly from its left edge into monolith upper-right plinth
  '04': {
    d: 'M 1121 316 L 856 414',
    color: '#FF1755',
    restOpacity: 0.14,
  },
};

function isDimmed(project: PortfolioProject, filterMode: FilterMode): boolean {
  return filterMode !== 'ALL' && project.category !== filterMode;
}

/**
 * SVG layer for isometric project tiles 01–04 and signal traces into the monolith.
 * Rendered directly inside the 1440x900 isometric scene SVG.
 */
export function ProjectTilesSvg({
  projects,
  hoveredId,
  filterMode,
  overclock,
  onHover,
  onSelect,
}: ProjectTilesSvgProps) {
  const byIndex = Object.fromEntries(projects.map((p) => [p.index, p])) as Record<
    PortfolioProject['index'],
    PortfolioProject
  >;

  const p01 = byIndex['01'];
  const p02 = byIndex['02'];
  const p03 = byIndex['03'];
  const p04 = byIndex['04'];

  const sweStroke = overclock ? '#FF1755' : '#F3EFE6';
  const audioStroke = overclock ? '#F3EFE6' : '#FF1755';

  const renderTrace = (project: PortfolioProject) => {
    const trace = SIGNAL_TRACES[project.index];
    const isHovered = hoveredId === project.id;
    const dimmed = isDimmed(project, filterMode);
    const activeColor =
      project.category === 'AUDIO' ? audioStroke : isHovered ? '#FF1755' : sweStroke;

    // For 01, only render the first segment at rest so it matches concept-b's (256,654)-(412,714) cleanly;
    // when 01 is hovered, fire the full relay pulse into the monolith.
    const restPath = project.index === '01' ? 'M 256 654 L 412 714' : trace.d;

    return (
      <g key={`trace-${project.index}`} style={{ opacity: dimmed ? 0.08 : 1 }}>
        <path
          d={isHovered ? trace.d : restPath}
          stroke={isHovered ? activeColor : trace.color}
          strokeWidth={isHovered ? 1.5 : 1}
          strokeDasharray="3 7"
          fill="none"
          opacity={isHovered ? 0.85 : trace.restOpacity}
          style={{ transition: 'opacity 0.25s ease, stroke 0.25s ease' }}
        />
        {isHovered && (
          <>
            {/* Normalized pathLength=100 ensures every trace fires one continuous, uniform-speed pulse into the monolith */}
            <path
              d={trace.d}
              pathLength={100}
              stroke="#FF1755"
              strokeWidth="2.4"
              strokeLinecap="square"
              fill="none"
              className="animate-signal-packet"
              style={{ filter: 'drop-shadow(0 0 6px rgba(255, 23, 85, 0.95))' }}
            />
            <path
              d={trace.d}
              pathLength={100}
              stroke="#F3EFE6"
              strokeWidth="1.2"
              strokeLinecap="square"
              fill="none"
              className="animate-signal-packet"
              style={{ animationDelay: '0.1s' }}
            />
          </>
        )}
      </g>
    );
  };

  return (
    <g id="iso-project-nodes">
      {/* Dotted signal traces & animated hover data-pulses */}
      {projects.map((p) => renderTrace(p))}

      {/* Tile 01 (SWE — SYNTHGRID) */}
      {p01 && (
        <g
          id="iso-tile-01"
          className="iso-tile-group"
          style={{ opacity: isDimmed(p01, filterMode) ? 0.22 : 1 }}
        >
          <polyline
            points="184,697 184,752 104,752"
            stroke={hoveredId === p01.id ? '#FF1755' : sweStroke}
            strokeWidth={hoveredId === p01.id ? 1.5 : 1}
            fill="none"
            opacity={hoveredId === p01.id ? 1 : 0.58}
          />
          <rect
            x="100"
            y="750"
            width="4"
            height="4"
            fill={hoveredId === p01.id ? '#FF1755' : sweStroke}
          />
          <g
            role="button"
            tabIndex={0}
            aria-label={`${p01.index} ${p01.category} — ${p01.title}: ${p01.subtitle}`}
            data-project-tile={p01.id}
            className="cursor-pointer focus:outline-none"
            onMouseEnter={() => onHover(p01)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(p01)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(p01)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(p01);
              }
            }}
          >
            <polygon
              points="184,650 249,687.5 184,725 119,687.5"
              fill="#030304"
              className="iso-tile-shadow"
              opacity={hoveredId === p01.id ? 0.48 : 0.72}
              style={{
                transform: hoveredId === p01.id ? 'scale(1.08)' : 'scale(1)',
              }}
            />
            <g
              className="iso-tile-body"
              style={{
                transform: hoveredId === p01.id ? 'translateY(-10px)' : 'translateY(0px)',
              }}
            >
              <polygon points="184,606 249,643.5 184,681 119,643.5" fill="#25232B" />
              <polygon points="119,643.5 184,681 184,697 119,659.5" fill="#17161C" />
              <polygon points="184,681 249,643.5 249,659.5 184,697" fill="#0E0D12" />
              <polyline
                points="119,643.5 184,606 249,643.5"
                stroke={hoveredId === p01.id ? '#FF1755' : sweStroke}
                strokeWidth={hoveredId === p01.id ? 2 : 1.5}
                fill="none"
                opacity={hoveredId === p01.id ? 1 : 0.88}
              />
              <polygon points="184,618 204,629.5 184,641 164,629.5" fill="#F3EFE6" />
              <polygon points="164,629.5 184,641 184,655 164,643.5" fill="#B5AFA4" />
              <polygon points="184,641 204,629.5 204,643.5 184,655" fill="#78736B" />
            </g>
          </g>
        </g>
      )}

      {/* Tile 02 (SWE — KINETIC OS) */}
      {p02 && (
        <g
          id="iso-tile-02"
          className="iso-tile-group"
          style={{ opacity: isDimmed(p02, filterMode) ? 0.22 : 1 }}
        >
          <polyline
            points="549,725 606,725 628,747 654,747"
            stroke={hoveredId === p02.id ? '#FF1755' : sweStroke}
            strokeWidth={hoveredId === p02.id ? 1.5 : 1}
            fill="none"
            opacity={hoveredId === p02.id ? 1 : 0.58}
          />
          <rect
            x="654"
            y="745"
            width="4"
            height="4"
            fill={hoveredId === p02.id ? '#FF1755' : sweStroke}
          />
          <g
            role="button"
            tabIndex={0}
            aria-label={`${p02.index} ${p02.category} — ${p02.title}: ${p02.subtitle}`}
            data-project-tile={p02.id}
            className="cursor-pointer focus:outline-none"
            onMouseEnter={() => onHover(p02)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(p02)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(p02)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(p02);
              }
            }}
          >
            <polygon
              points="484,724 549,761.5 484,799 419,761.5"
              fill="#030304"
              className="iso-tile-shadow"
              opacity={hoveredId === p02.id ? 0.48 : 0.72}
              style={{
                transform: hoveredId === p02.id ? 'scale(1.08)' : 'scale(1)',
              }}
            />
            <g
              className="iso-tile-body"
              style={{
                transform: hoveredId === p02.id ? 'translateY(-10px)' : 'translateY(0px)',
              }}
            >
              <polygon points="484,680 549,717.5 484,755 419,717.5" fill="#25232B" />
              <polygon points="419,717.5 484,755 484,771 419,733.5" fill="#17161C" />
              <polygon points="484,755 549,717.5 549,733.5 484,771" fill="#0E0D12" />
              <polyline
                points="419,717.5 484,680 549,717.5"
                stroke={hoveredId === p02.id ? '#FF1755' : sweStroke}
                strokeWidth={hoveredId === p02.id ? 2 : 1.5}
                fill="none"
                opacity={hoveredId === p02.id ? 1 : 0.88}
              />
              <polygon points="484,696 510,711 484,726 458,711" fill="#8C877E" />
              <polygon points="484,684 504,695.5 484,707 464,695.5" fill="#F3EFE6" />
            </g>
          </g>
        </g>
      )}

      {/* Tile 03 (AUDIO — NOCTURNE) */}
      {p03 && (
        <g
          id="iso-tile-03"
          className="iso-tile-group"
          style={{ opacity: isDimmed(p03, filterMode) ? 0.22 : 1 }}
        >
          <polyline
            points="1099,581 1148,581 1170,603 1196,603"
            stroke={hoveredId === p03.id ? '#F3EFE6' : audioStroke}
            strokeWidth={hoveredId === p03.id ? 1.5 : 1}
            fill="none"
            opacity={hoveredId === p03.id ? 1 : 0.88}
          />
          <rect
            x="1196"
            y="601"
            width="4"
            height="4"
            fill={hoveredId === p03.id ? '#F3EFE6' : audioStroke}
          />
          <g
            role="button"
            tabIndex={0}
            aria-label={`${p03.index} ${p03.category} — ${p03.title}: ${p03.subtitle}`}
            data-project-tile={p03.id}
            className="cursor-pointer focus:outline-none"
            onMouseEnter={() => onHover(p03)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(p03)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(p03)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(p03);
              }
            }}
          >
            <polygon
              points="1034,580 1099,617.5 1034,655 969,617.5"
              fill="#030304"
              className="iso-tile-shadow"
              opacity={hoveredId === p03.id ? 0.48 : 0.72}
              style={{
                transform: hoveredId === p03.id ? 'scale(1.08)' : 'scale(1)',
              }}
            />
            <g
              className="iso-tile-body"
              style={{
                transform: hoveredId === p03.id ? 'translateY(-10px)' : 'translateY(0px)',
              }}
            >
              <polygon points="1034,536 1099,573.5 1034,611 969,573.5" fill="#252229" />
              <polygon points="969,573.5 1034,611 1034,627 969,589.5" fill="#17151B" />
              <polygon points="1034,611 1099,573.5 1099,589.5 1034,627" fill="#0F0D11" />
              <polyline
                points="969,573.5 1034,536 1099,573.5"
                stroke={hoveredId === p03.id ? '#F3EFE6' : audioStroke}
                strokeWidth={hoveredId === p03.id ? 2 : 1.5}
                fill="none"
              />
              <rect x="1014" y="556" width="6" height="22" fill={audioStroke} />
              <rect x="1028" y="546" width="6" height="32" fill="#F3EFE6" />
              <rect x="1042" y="552" width="6" height="26" fill={audioStroke} />
            </g>
          </g>
        </g>
      )}

      {/* Tile 04 (AUDIO — SUB-ZERO) */}
      {p04 && (
        <g
          id="iso-tile-04"
          className="iso-tile-group"
          style={{ opacity: isDimmed(p04, filterMode) ? 0.22 : 1 }}
        >
          <polyline
            points="1186,272 1186,220 1136,220"
            stroke={hoveredId === p04.id ? '#F3EFE6' : audioStroke}
            strokeWidth={hoveredId === p04.id ? 1.5 : 1}
            fill="none"
            opacity={hoveredId === p04.id ? 1 : 0.88}
          />
          <rect
            x="1132"
            y="218"
            width="4"
            height="4"
            fill={hoveredId === p04.id ? '#F3EFE6' : audioStroke}
          />
          <g
            role="button"
            tabIndex={0}
            aria-label={`${p04.index} ${p04.category} — ${p04.title}: ${p04.subtitle}`}
            data-project-tile={p04.id}
            className="cursor-pointer focus:outline-none"
            onMouseEnter={() => onHover(p04)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(p04)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(p04)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(p04);
              }
            }}
          >
            <polygon
              points="1186,316 1251,353.5 1186,391 1121,353.5"
              fill="#030304"
              className="iso-tile-shadow"
              opacity={hoveredId === p04.id ? 0.48 : 0.72}
              style={{
                transform: hoveredId === p04.id ? 'scale(1.08)' : 'scale(1)',
              }}
            />
            <g
              className="iso-tile-body"
              style={{
                transform: hoveredId === p04.id ? 'translateY(-10px)' : 'translateY(0px)',
              }}
            >
              <polygon points="1186,272 1251,309.5 1186,347 1121,309.5" fill="#252229" />
              <polygon points="1121,309.5 1186,347 1186,363 1121,325.5" fill="#17151B" />
              <polygon points="1186,347 1251,309.5 1251,325.5 1186,363" fill="#0F0D11" />
              <polyline
                points="1121,309.5 1186,272 1251,309.5"
                stroke={hoveredId === p04.id ? '#F3EFE6' : audioStroke}
                strokeWidth={hoveredId === p04.id ? 2 : 1.5}
                fill="none"
              />
              <polygon points="1186,288 1214,304 1186,320 1158,304" fill={audioStroke} />
              <polygon points="1186,296 1200,304 1186,312 1172,304" fill="#09090B" />
            </g>
          </g>
        </g>
      )}
    </g>
  );
}

interface SingleLabelProps {
  project: PortfolioProject;
  style: React.CSSProperties;
  isHovered: boolean;
  dimmed: boolean;
  scrambleKey: number;
  overclock: boolean;
  onHover: (project: PortfolioProject | null) => void;
  onSelect: (project: PortfolioProject) => void;
}

function ProjectLabelItem({
  project,
  style,
  isHovered,
  dimmed,
  scrambleKey,
  overclock,
  onHover,
  onSelect,
}: SingleLabelProps) {
  const titleScramble = useScrambleText(project.title, scrambleKey, 250);
  const subtitleScramble = useScrambleText(project.subtitle, scrambleKey, 240);
  const isAudio = project.category === 'AUDIO';

  const idxColor = isAudio
    ? overclock
      ? '#F3EFE6'
      : 'var(--crimson)'
    : overclock
      ? 'var(--crimson)'
      : 'rgba(243, 239, 230, 0.78)';

  return (
    <button
      type="button"
      data-project-label={project.id}
      style={{
        ...style,
        opacity: dimmed ? 0.22 : 1,
        transition: 'opacity 0.3s ease, transform 0.25s ease',
        transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
      }}
      onMouseEnter={() => onHover(project)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(project)}
      onBlur={() => onHover(null)}
      onClick={() => onSelect(project)}
      className="pointer-events-auto absolute z-10 cursor-pointer border-0 bg-transparent p-0 text-inherit focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
    >
      <span
        className="font-mono-tech mb-[4px] block text-[10px] font-semibold tracking-[0.24em]"
        style={{ color: idxColor }}
      >
        {project.index} // {project.category}
      </span>
      <span
        className={`font-pixel block text-[17px] tracking-[0.04em] whitespace-nowrap transition-colors duration-150 ${
          titleScramble.isChromatic ? 'chromatic-split' : ''
        }`}
        style={{
          color: isHovered ? (isAudio ? 'var(--crimson)' : '#FFFFFF') : 'var(--bone-top)',
        }}
      >
        {titleScramble.displayText}
      </span>
      <span
        className={`font-mono-tech mt-[3px] block text-[11px] tracking-[0.18em] whitespace-nowrap ${
          subtitleScramble.isChromatic ? 'chromatic-split' : ''
        }`}
        style={{ color: isHovered ? 'var(--bone-muted)' : 'var(--bone-subtle)' }}
      >
        {subtitleScramble.displayText}
      </span>
    </button>
  );
}

const LABEL_POSITIONS: Record<PortfolioProject['index'], React.CSSProperties> = {
  '01': { left: 64, top: 766, textAlign: 'left' },
  '02': { left: 670, top: 732, textAlign: 'left' },
  '03': { left: 1212, top: 586, textAlign: 'left' },
  // Locked right-aligned 12px left of the crimson leader dot at x=1132
  '04': { right: 320, top: 202, textAlign: 'right' },
};

/**
 * HTML text labels pinned cleanly in Layer 1 parallax alongside the isometric tiles.
 */
export function ProjectLabelsOverlay({
  projects,
  hoveredId,
  filterMode,
  scrambleSeed,
  overclock,
  visible,
  onHover,
  onSelect,
}: ProjectLabelsOverlayProps) {
  return (
    <div
      className={`boot-piece pointer-events-none absolute inset-0 z-10 ${
        visible ? 'boot-piece-visible' : 'boot-piece-hidden-down'
      }`}
    >
      {projects.map((project) => (
        <ProjectLabelItem
          key={project.id}
          project={project}
          style={LABEL_POSITIONS[project.index]}
          isHovered={hoveredId === project.id}
          dimmed={isDimmed(project, filterMode)}
          scrambleKey={scrambleSeed[project.id] || 0}
          overclock={overclock}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
