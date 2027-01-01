import { useState } from 'react';
import type { PortfolioProject } from '../data/portfolio';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onPreviewSignal: (project: PortfolioProject) => void;
}

/**
 * Minimal razor-sharp obsidian slide-over inspector for Projects 01–04.
 * Closes via button, backdrop click, or Escape key.
 */
export function ProjectModal({
  project,
  onClose,
  onPreviewSignal,
}: ProjectModalProps) {
  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null);

  if (!project) return null;

  const previewing = previewProjectId === project.id;
  const isAudio = project.category === 'AUDIO';

  const handlePreview = () => {
    onPreviewSignal(project);
    const id = project.id;
    setPreviewProjectId(id);
    window.setTimeout(() => {
      setPreviewProjectId((cur) => (cur === id ? null : cur));
    }, 620);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      data-modal="project"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#030304]/75 backdrop-blur-[3px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-[520px] flex-col overflow-y-auto border-l border-[#28262E] bg-[#09090B]/95 px-7 py-6 sm:px-9 sm:py-7">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#1F1E25] pb-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-block h-2 w-2"
              style={{ backgroundColor: isAudio ? 'var(--crimson)' : 'var(--bone-top)' }}
            />
            <span
              className="font-mono-tech text-[11px] font-semibold tracking-[0.24em]"
              style={{ color: isAudio ? 'var(--crimson)' : 'var(--bone-top)' }}
            >
              {project.index} // {project.category}
            </span>
            <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#F3EFE6]/45">
              [{project.year}]
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            data-modal-close="project"
            className="font-mono-tech relative z-20 cursor-pointer border-0 bg-transparent px-2 py-1 text-[11px] tracking-[0.22em] text-[#F3EFE6]/70 transition-colors hover:text-[#FF1755] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
          >
            [ESC] CLOSE
          </button>
        </div>

        {/* Title Header */}
        <div className="mt-5">
          <h2
            id="project-modal-title"
            className="font-pixel text-[26px] leading-tight tracking-[0.04em] text-[#F3EFE6] sm:text-[30px]"
          >
            {project.title}
          </h2>
          <p className="font-mono-tech mt-1.5 text-[11px] tracking-[0.22em] text-[#F3EFE6]/55">
            {project.subtitle} &nbsp;//&nbsp; {project.role}
          </p>

          <div className="mt-4 flex items-center gap-2.5">
            <span
              className="h-[2px] w-12"
              style={{ backgroundColor: isAudio ? 'var(--crimson)' : 'var(--bone-top)' }}
            />
            <span
              className="h-[5px] w-[5px]"
              style={{ backgroundColor: isAudio ? 'var(--bone-top)' : 'var(--crimson)' }}
            />
          </div>
        </div>

        {/* Summary */}
        <p className="font-mono-tech mt-5 text-[12.5px] leading-[1.72] text-[#F3EFE6]/82">
          {project.summary}
        </p>

        {/* Metrics hairline strip */}
        <div className="mt-5 grid grid-cols-3 gap-4 border-y border-[#1F1E25] py-4">
          {project.metrics.map((m) => (
            <div key={m.label}>
              <div className="font-mono-tech text-[9px] tracking-[0.22em] text-[#F3EFE6]/45">
                {m.label}
              </div>
              <div className="font-pixel mt-1 text-[13px] tracking-[0.05em] text-[#F3EFE6]">
                {m.value}
              </div>
            </div>
          ))}
        </div>

        {/* Key Highlights */}
        <div className="mt-5">
          <h3 className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#F3EFE6]/50">
            ARCHITECTURE &amp; SIGNAL NOTES
          </h3>
          <ul className="mt-3 space-y-2.5">
            {project.highlights.map((item) => (
              <li
                key={item}
                className="font-mono-tech flex items-start gap-3 text-[12px] leading-[1.62] text-[#F3EFE6]/78"
              >
                <span
                  className="mt-[7px] h-[5px] w-[5px] shrink-0"
                  style={{ backgroundColor: isAudio ? 'var(--crimson)' : 'var(--bone-top)' }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Stack Tags (razor-sharp mono tags, no progress bars) */}
        <div className="mt-5">
          <h3 className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#F3EFE6]/50">
            STACK // TOOLCHAIN
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {project.stack.map((tag) => (
              <span
                key={tag}
                className="font-mono-tech border border-[#28262E] bg-[#0E0D11] px-2.5 py-1 text-[11px] tracking-[0.14em] text-[#F3EFE6]/85"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Audio preview & external links */}
        <div className="mt-auto pt-6">
          <div className="flex flex-wrap items-center gap-3 border-t border-[#1F1E25] pt-5">
            <button
              type="button"
              onClick={handlePreview}
              className="font-mono-tech cursor-pointer border border-[#FF1755] bg-transparent px-4 py-2.5 text-[11px] font-medium tracking-[0.2em] text-[#FF1755] transition-colors hover:bg-[#FF1755] hover:text-[#09090B] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F3EFE6]"
            >
              {previewing ? '[SIGNAL ACTIVE ■]' : '[PREVIEW SIGNAL ▶]'}
            </button>

            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech border border-[#28262E] px-4 py-2.5 text-[11px] tracking-[0.2em] text-[#F3EFE6]/80 no-underline transition-colors hover:border-[#F3EFE6] hover:text-[#F3EFE6]"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
