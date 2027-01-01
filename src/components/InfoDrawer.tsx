import { useState } from 'react';
import type { FormEvent } from 'react';
import { PROFILE } from '../data/portfolio';

interface InfoDrawerProps {
  open: boolean;
  onClose: () => void;
  onCopyEmail: () => void;
}

/**
 * Clean minimal INFO / Contact drawer for Chadi Hassen.
 * Bio placeholder, clean skill tags (zero progress bars), one-click email copy,
 * and minimal contact transmission form.
 */
export function InfoDrawer({ open, onClose, onCopyEmail }: InfoDrawerProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-drawer-title"
      data-modal="info"
    >
      <div
        className="fixed inset-0 bg-[#030304]/75 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-[520px] flex-col overflow-y-auto border-l border-[#28262E] bg-[#09090B]/95 px-7 py-8 sm:px-10 sm:py-10">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#1F1E25] pb-5">
          <span className="font-mono-tech text-[11px] font-semibold tracking-[0.24em] text-[#FF1755]">
            INFO // SIGNAL PROFILE
          </span>
          <button
            type="button"
            onClick={onClose}
            data-modal-close="info"
            className="font-mono-tech relative z-20 cursor-pointer border-0 bg-transparent px-2 py-1.5 text-[11px] tracking-[0.22em] text-[#F3EFE6]/70 transition-colors hover:text-[#FF1755] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
          >
            [ESC] CLOSE
          </button>
        </div>

        {/* Identity */}
        <div className="mt-7">
          <h2
            id="info-drawer-title"
            className="font-display text-[34px] leading-none font-bold tracking-[-0.03em] text-[#F3EFE6]"
          >
            {PROFILE.name.toUpperCase()}
          </h2>
          <p className="font-pixel mt-2.5 text-[12px] tracking-[0.2em] text-[#F3EFE6]/80">
            SWE <span className="text-[#FF1755]">/</span> AUDIO
          </p>
          <p className="font-mono-tech mt-2 text-[10px] tracking-[0.22em] text-[#F3EFE6]/45">
            {PROFILE.availability} &nbsp;·&nbsp; {PROFILE.location}
          </p>

          <p className="font-mono-tech mt-6 text-[13px] leading-[1.78] text-[#F3EFE6]/82">
            {PROFILE.bio}
          </p>
        </div>

        {/* Direct Contact + One-Click Email Copy */}
        <div className="mt-7 border-y border-[#1F1E25] py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono-tech text-[9px] tracking-[0.24em] text-[#F3EFE6]/45">
                DIRECT FREQUENCY
              </div>
              <div className="font-mono-tech mt-1 text-[13px] tracking-[0.06em] text-[#F3EFE6]">
                {PROFILE.email}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              data-copy-email="info"
              className="font-mono-tech cursor-pointer border border-[#FF1755] bg-transparent px-4 py-2 text-[11px] font-medium tracking-[0.2em] text-[#FF1755] transition-colors hover:bg-[#FF1755] hover:text-[#09090B] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F3EFE6]"
            >
              {copied ? '[COPIED ✓]' : '[COPY EMAIL]'}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-5">
            {PROFILE.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech text-[11px] tracking-[0.2em] text-[#F3EFE6]/65 no-underline transition-colors hover:text-[#F3EFE6]"
              >
                {s.label} ↗
              </a>
            ))}
          </div>
        </div>

        {/* Clean Skills Tags (strictly zero progress bars) */}
        <div className="mt-7 space-y-5">
          <div>
            <h3 className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#F3EFE6]/50">
              SOFTWARE ENGINEERING
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {PROFILE.skills.swe.map((skill) => (
                <span
                  key={skill}
                  className="font-mono-tech border border-[#28262E] bg-[#0E0D11] px-2.5 py-1 text-[11px] tracking-[0.12em] text-[#F3EFE6]/85"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#FF1755]/85">
              AUDIO &amp; DSP
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {PROFILE.skills.audio.map((skill) => (
                <span
                  key={skill}
                  className="font-mono-tech border border-[#28262E] bg-[#0E0D11] px-2.5 py-1 text-[11px] tracking-[0.12em] text-[#F3EFE6]/85"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Simple Minimal Contact Form */}
        <div className="mt-8 border-t border-[#1F1E25] pt-7">
          <h3 className="font-mono-tech text-[10px] font-semibold tracking-[0.26em] text-[#F3EFE6]/50">
            SEND TRANSMISSION
          </h3>

          {submitted ? (
            <div className="mt-4 border border-[#FF1755]/60 bg-[#0E0D11] p-4">
              <div className="font-pixel text-[12px] tracking-[0.12em] text-[#FF1755]">
                SIGNAL RECEIVED
              </div>
              <p className="font-mono-tech mt-2 text-[12px] leading-relaxed text-[#F3EFE6]/78">
                Transmission queued for {PROFILE.name}. You can also reach out directly at{' '}
                <span className="text-[#F3EFE6]">{PROFILE.email}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="font-mono-tech mt-4 cursor-pointer border-0 bg-transparent p-0 text-[10px] tracking-[0.22em] text-[#F3EFE6]/60 underline hover:text-[#FF1755]"
              >
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="font-mono-tech block text-[10px] tracking-[0.22em] text-[#F3EFE6]/45"
                >
                  NAME
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="font-mono-tech mt-1.5 w-full border border-[#28262E] bg-[#0E0D11] px-3 py-2 text-[12px] text-[#F3EFE6] placeholder-[#F3EFE6]/30 focus:border-[#FF1755] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="font-mono-tech block text-[10px] tracking-[0.22em] text-[#F3EFE6]/45"
                >
                  EMAIL
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="font-mono-tech mt-1.5 w-full border border-[#28262E] bg-[#0E0D11] px-3 py-2 text-[12px] text-[#F3EFE6] placeholder-[#F3EFE6]/30 focus:border-[#FF1755] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="font-mono-tech block text-[10px] tracking-[0.22em] text-[#F3EFE6]/45"
                >
                  MESSAGE
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Role, collaboration, or project brief..."
                  className="font-mono-tech mt-1.5 w-full resize-none border border-[#28262E] bg-[#0E0D11] px-3 py-2 text-[12px] text-[#F3EFE6] placeholder-[#F3EFE6]/30 focus:border-[#FF1755] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="font-mono-tech cursor-pointer border border-[#F3EFE6] bg-transparent px-5 py-2.5 text-[11px] font-medium tracking-[0.22em] text-[#F3EFE6] transition-colors hover:border-[#FF1755] hover:bg-[#FF1755] hover:text-[#09090B]"
              >
                [TRANSMIT SIGNAL]
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
