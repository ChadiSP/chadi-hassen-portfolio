import type { FilterMode, PortfolioProject } from '../data/portfolio';

interface IndexDrawerProps {
  open: boolean;
  projects: PortfolioProject[];
  filterMode: FilterMode;
  onFilterChange: (next: FilterMode) => void;
  onSelectProject: (project: PortfolioProject) => void;
  onClose: () => void;
}

/**
 * Minimal Index overlay triggered via `INDEX` in the top nav.
 * Lets visitors jump directly to any project node or inspect keyboard controls.
 */
export function IndexDrawer({
  open,
  projects,
  filterMode,
  onFilterChange,
  onSelectProject,
  onClose,
}: IndexDrawerProps) {
  if (!open) return null;

  const filtered =
    filterMode === 'ALL'
      ? projects
      : projects.filter((p) => p.category === filterMode);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="index-drawer-title"
      data-modal="index"
    >
      <div
        className="fixed inset-0 bg-[#030304]/75 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-[#28262E] bg-[#09090B]/95 px-7 py-8 sm:px-9 sm:py-10">
        <div className="flex items-center justify-between border-b border-[#1F1E25] pb-5">
          <h2
            id="index-drawer-title"
            className="font-mono-tech text-[11px] font-semibold tracking-[0.24em] text-[#F3EFE6]"
          >
            INDEX // 01–04
          </h2>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            data-modal-close="index"
            className="font-mono-tech relative z-20 cursor-pointer border-0 bg-transparent px-2 py-1.5 text-[11px] tracking-[0.22em] text-[#F3EFE6]/70 transition-colors hover:text-[#FF1755] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
          >
            [ESC] CLOSE
          </button>
        </div>

        {/* Filter bar */}
        <div className="mt-6 flex items-center gap-5">
          {(['ALL', 'SWE', 'AUDIO'] as const).map((mode) => {
            const active = filterMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onFilterChange(mode)}
                className={`font-pixel cursor-pointer border-0 bg-transparent p-0 text-[12px] tracking-[0.2em] transition-colors ${
                  active
                    ? mode === 'AUDIO'
                      ? 'text-[#FF1755]'
                      : 'text-[#F3EFE6]'
                    : 'text-[#F3EFE6]/40 hover:text-[#F3EFE6]/80'
                }`}
              >
                {active ? `[${mode}]` : mode}
              </button>
            );
          })}
        </div>

        {/* Project list */}
        <div className="mt-6 divide-y divide-[#1F1E25] border-y border-[#1F1E25]">
          {filtered.map((project) => {
            const isAudio = project.category === 'AUDIO';
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectProject(project);
                }}
                className="group flex w-full cursor-pointer items-center justify-between border-0 bg-transparent py-5 text-left transition-colors hover:bg-[#111014]/70 focus:outline-none"
              >
                <div>
                  <span
                    className="font-mono-tech block text-[10px] font-semibold tracking-[0.24em]"
                    style={{
                      color: isAudio ? 'var(--crimson)' : 'rgba(243,239,230,0.72)',
                    }}
                  >
                    {project.index} // {project.category}
                  </span>
                  <span className="font-pixel mt-1 block text-[17px] tracking-[0.04em] text-[#F3EFE6] transition-colors group-hover:text-[#FF1755]">
                    {project.title}
                  </span>
                  <span className="font-mono-tech mt-1 block text-[11px] tracking-[0.18em] text-[#F3EFE6]/48">
                    {project.subtitle}
                  </span>
                </div>
                <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#F3EFE6]/45 transition-transform group-hover:translate-x-1 group-hover:text-[#F3EFE6]">
                  OPEN →
                </span>
              </button>
            );
          })}
        </div>

        {/* Minimal monolith key reference */}
        <div className="mt-auto pt-8">
          <div className="border-t border-[#1F1E25] pt-5">
            <div className="font-mono-tech text-[10px] tracking-[0.24em] text-[#F3EFE6]/45">
              MONOLITH CONTROLS
            </div>
            <div className="font-mono-tech mt-3 space-y-1.5 text-[11px] tracking-[0.14em] text-[#F3EFE6]/65">
              <div>A S D F G H / 1–6 &nbsp;→&nbsp; PLAY SYNTH PADS</div>
              <div>[LOOP] &nbsp;→&nbsp; 4-CH GROOVE (PADS MUTE/UNMUTE)</div>
              <div>SWE / AUDIO &nbsp;→&nbsp; FILTER NODES &amp; SYNTH PATCH</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
