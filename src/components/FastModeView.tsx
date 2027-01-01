import { useState } from 'react';
import { PROFILE, PROJECTS } from '../data/portfolio';
import type { FilterMode, PortfolioProject } from '../data/portfolio';
import { BrandCube } from './BrandCube';

interface FastModeViewProps {
  muted: boolean;
  onToggleMute: () => void;
  onExitFastMode: () => void;
  onSelectProject: (project: PortfolioProject) => void;
  onCopyEmail: () => void;
}

/**
 * Recruiter Speedrun Mode ([FAST MODE]):
 * Crisp, high-contrast, scannable single-column obsidian + bone-white + crimson view
 * with one-click email copy, downloadable resume summary placeholder, and clean toggle back.
 */
export function FastModeView({
  muted,
  onToggleMute,
  onExitFastMode,
  onSelectProject,
  onCopyEmail,
}: FastModeViewProps) {
  const [filter, setFilter] = useState<FilterMode>('ALL');
  const [copied, setCopied] = useState(false);
  const [resumeDownloaded, setResumeDownloaded] = useState(false);

  const visibleProjects =
    filter === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === filter);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const el = document.createElement('textarea');
      el.value = PROFILE.email;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    onCopyEmail();
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadResume = () => {
    const content = [
      `${PROFILE.name.toUpperCase()} — ${PROFILE.role}`,
      `Email: ${PROFILE.email}`,
      `Location: ${PROFILE.location}`,
      `Availability: ${PROFILE.availability}`,
      '',
      'SUMMARY',
      PROFILE.bio,
      '',
      'HIGHLIGHTS',
      ...PROFILE.resumeHighlights.map((h) => `- ${h}`),
      '',
      'SOFTWARE ENGINEERING',
      PROFILE.skills.swe.join(', '),
      '',
      'AUDIO & DSP',
      PROFILE.skills.audio.join(', '),
      '',
      'SELECTED PROJECTS',
      ...PROJECTS.map(
        (p) =>
          `${p.index} // ${p.category} — ${p.title} (${p.subtitle}, ${p.year})\n   ${p.summary}\n   Stack: ${p.stack.join(', ')}`,
      ),
      '',
      'LINKS',
      ...PROFILE.socials.map((s) => `${s.label}: ${s.href}`),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = PROFILE.resumeFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setResumeDownloaded(true);
    window.setTimeout(() => setResumeDownloaded(false), 2400);
  };

  return (
    <div
      data-view="fast-mode"
      className="min-h-screen w-full bg-[#09090B] text-[#F3EFE6]"
    >
      {/* Top minimal bar */}
      <header className="sticky top-0 z-30 border-b border-[#1A191F] bg-[#09090B]/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[760px] items-center justify-between px-6 py-5 sm:px-10">
          <BrandCube initials={PROFILE.initials} onClick={onExitFastMode} />

          <div className="flex items-center gap-5 sm:gap-7">
            <button
              type="button"
              onClick={onToggleMute}
              className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 text-[11px] font-medium tracking-[0.2em] text-[#F3EFE6]/70 transition-colors hover:text-[#F3EFE6]"
            >
              [SFX:{' '}
              <span className={muted ? 'text-[#F3EFE6]/50' : 'text-[#FF1755]'}>
                {muted ? 'OFF' : 'ON'}
              </span>
              ]
            </button>

            <button
              type="button"
              onClick={onExitFastMode}
              data-fast-mode-toggle="exit"
              className="font-mono-tech cursor-pointer border border-[#FF1755] bg-transparent px-3 py-1.5 text-[11px] font-medium tracking-[0.2em] text-[#FF1755] transition-colors hover:bg-[#FF1755] hover:text-[#09090B]"
            >
              [ISO WORLD]
            </button>
          </div>
        </div>
      </header>

      {/* Main single-column scannable content */}
      <main className="mx-auto max-w-[760px] px-6 py-12 sm:px-10 sm:py-14">
        {/* Identity Header */}
        <section>
          <div className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#FF1755]">
            FAST MODE // RECRUITER BRIEF
          </div>
          <h1 className="font-display mt-3 text-[44px] leading-[0.96] font-bold tracking-[-0.03em] text-[#F3EFE6] sm:text-[58px]">
            {PROFILE.firstName} {PROFILE.lastName}
          </h1>

          <div className="mt-5 flex items-center gap-2.5">
            <span className="h-[2px] w-14 bg-[#FF1755]" />
            <span className="h-[6px] w-[6px] bg-[#F3EFE6]" />
            <span className="font-pixel ml-2 text-[13px] tracking-[0.22em] text-[#F3EFE6]">
              SWE <span className="text-[#FF1755]">/</span> AUDIO
            </span>
          </div>

          <p className="font-mono-tech mt-6 max-w-[650px] text-[14px] leading-[1.8] text-[#F3EFE6]/85">
            {PROFILE.bio}
          </p>

          {/* One-click actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              data-copy-email="fast"
              className="font-mono-tech cursor-pointer border border-[#FF1755] bg-[#FF1755] px-4 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-[#09090B] transition-opacity hover:opacity-90"
            >
              {copied ? '[COPIED ✓] ' + PROFILE.email : '[COPY EMAIL] ' + PROFILE.email}
            </button>

            <button
              type="button"
              onClick={handleDownloadResume}
              className="font-mono-tech cursor-pointer border border-[#28262E] bg-transparent px-4 py-2.5 text-[11px] font-medium tracking-[0.2em] text-[#F3EFE6] transition-colors hover:border-[#F3EFE6]"
            >
              {resumeDownloaded ? '[RESUME SAVED ✓]' : '[RESUME PLACEHOLDER ↓]'}
            </button>

            <div className="flex items-center gap-5 pl-1">
              {PROFILE.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-tech text-[11px] tracking-[0.2em] text-[#F3EFE6]/65 no-underline transition-colors hover:text-[#FF1755]"
                >
                  {s.label} ↗
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Core Highlights */}
        <section className="mt-12 border-t border-[#1F1E25] pt-9">
          <h2 className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#F3EFE6]/50">
            CORE CAPABILITIES
          </h2>
          <ul className="mt-4 space-y-2.5">
            {PROFILE.resumeHighlights.map((line) => (
              <li
                key={line}
                className="font-mono-tech flex items-start gap-3 text-[13px] leading-[1.7] text-[#F3EFE6]/82"
              >
                <span className="mt-[8px] h-[5px] w-[5px] shrink-0 bg-[#FF1755]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.24em] text-[#F3EFE6]/55">
                SOFTWARE ENGINEERING
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {PROFILE.skills.swe.map((item) => (
                  <span
                    key={item}
                    className="font-mono-tech border border-[#28262E] bg-[#0E0D11] px-2.5 py-1 text-[11px] tracking-[0.1em] text-[#F3EFE6]/85"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.24em] text-[#FF1755]/85">
                AUDIO &amp; DSP
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {PROFILE.skills.audio.map((item) => (
                  <span
                    key={item}
                    className="font-mono-tech border border-[#28262E] bg-[#0E0D11] px-2.5 py-1 text-[11px] tracking-[0.1em] text-[#F3EFE6]/85"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Projects List */}
        <section className="mt-12 border-t border-[#1F1E25] pt-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#F3EFE6]/50">
              SELECTED WORK (01–04)
            </h2>
            <div className="flex items-center gap-5">
              {(['ALL', 'SWE', 'AUDIO'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFilter(mode)}
                  className={`font-pixel cursor-pointer border-0 bg-transparent p-0 text-[11px] tracking-[0.2em] ${
                    filter === mode
                      ? mode === 'AUDIO'
                        ? 'text-[#FF1755]'
                        : 'text-[#F3EFE6]'
                      : 'text-[#F3EFE6]/40 hover:text-[#F3EFE6]/80'
                  }`}
                >
                  {filter === mode ? `[${mode}]` : mode}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 divide-y divide-[#1F1E25] border-y border-[#1F1E25]">
            {visibleProjects.map((project) => {
              const isAudio = project.category === 'AUDIO';
              return (
                <article key={project.id} className="py-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-3">
                      <span
                        className="font-mono-tech text-[10px] font-semibold tracking-[0.24em]"
                        style={{
                          color: isAudio ? 'var(--crimson)' : 'rgba(243,239,230,0.75)',
                        }}
                      >
                        {project.index} // {project.category}
                      </span>
                      <h3 className="font-pixel text-[20px] tracking-[0.04em] text-[#F3EFE6]">
                        {project.title}
                      </h3>
                      <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#F3EFE6]/45">
                        {project.subtitle}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 text-[11px] tracking-[0.2em] text-[#F3EFE6]/70 transition-colors hover:text-[#FF1755]"
                    >
                      [INSPECT →]
                    </button>
                  </div>

                  <p className="font-mono-tech mt-3 text-[13px] leading-[1.75] text-[#F3EFE6]/78">
                    {project.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech border border-[#28262E] px-2 py-0.5 text-[10px] tracking-[0.14em] text-[#F3EFE6]/70"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 text-[11px] tracking-[0.2em] text-[#F3EFE6]/45">
          <span>
            {PROFILE.initials} // {PROFILE.availability}
          </span>
          <button
            type="button"
            onClick={onExitFastMode}
            className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 text-[11px] tracking-[0.2em] text-[#FF1755] hover:underline"
          >
            RETURN TO ISOMETRIC MONOLITH →
          </button>
        </footer>
      </main>
    </div>
  );
}
