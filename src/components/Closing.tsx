import { useState } from 'react';
import { closing, project } from '../content/copy';
import { Eyebrow } from './Eyebrow';
import { PixelDivider } from './PixelDivider';
import { PixelMark } from './PixelMark';
import { Reveal } from './Reveal';

export function Closing() {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const data = { title: project.name, text: project.headline, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      /* user dismissed the share sheet */
    }
  };

  return (
    <>
      <section id="closing" aria-labelledby="closing-title" className="relative px-5 pt-20 pb-32 sm:px-8 lg:px-14 lg:pt-28 lg:pb-48">
        <div className="mx-auto max-w-[1400px]">
          <Reveal data-pixel-avoid>
            <Eyebrow index="03">{closing.eyebrow}</Eyebrow>
            <h2 id="closing-title" className="display text-[clamp(2.9rem,6.6vw,7rem)] leading-[1.2]">
              <span className="block text-bone">{closing.statement}</span>
              <span className="block text-ember">{closing.statementAccent}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15} className="mt-12 flex flex-col items-start gap-8 lg:mt-16 lg:flex-row lg:items-center lg:justify-between" data-pixel-avoid>
            <p className="max-w-xl font-body text-lg leading-[1.85] text-bone/65 lg:text-xl">{closing.text}</p>
            <button
              type="button"
              onClick={share}
              className="group relative inline-flex items-center gap-4 border-2 border-ember px-8 py-4 font-display text-lg font-bold text-ember transition-colors duration-300 hover:bg-ember hover:text-ink"
            >
              <span aria-live="polite">{copied ? closing.copied : closing.share}</span>
              <svg viewBox="0 0 24 24" className="size-5 transition-transform duration-300 group-hover:-translate-x-1" fill="none" aria-hidden="true">
                <path d="M19 12H5m6-6l-6 6 6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
              </svg>
            </button>
          </Reveal>
        </div>
      </section>

      <footer className="px-5 pb-10 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-[1400px]">
          <PixelDivider seed={29} className="mb-8 h-3 w-full" />
          <div className="flex flex-col gap-4 font-body text-sm text-bone/45 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-bone/80">
              <PixelMark className="size-6" />
              <span className="display text-base font-bold">{project.name}</span>
            </div>
            <p>
              <span dir="ltr">© {new Date().getFullYear()}</span> — {closing.rights}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
