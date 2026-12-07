import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { artwork, project } from '../content/copy';
import { HeroArtwork } from './HeroArtwork';
import { MedinaSkyline } from './MedinaSkyline';

const ease = [0.16, 1, 0.3, 1] as const;

function Line({ children, delay, className }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <span className="-mb-[0.12em] block overflow-y-clip pb-[0.14em]">
      <motion.span
        className={`block ${className ?? ''}`}
        initial={{ y: '105%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1.1, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate min-h-[100svh] overflow-hidden">
      {/* Layers 2–3: pre-rendered artwork + particle overlay (desktop: left; mobile: top). */}
      <HeroArtwork label={artwork.label} />

      {/* Medina skyline: kept as a quiet horizon, never competing with the faces. */}
      <MedinaSkyline className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-[11svh] w-full opacity-30 lg:h-[13svh] lg:opacity-25" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[14svh] bg-gradient-to-t from-ink to-transparent"
      />

      <div className="mx-auto grid min-h-[100svh] max-w-[1600px] grid-cols-1 px-5 sm:px-8 lg:grid-cols-12 lg:px-14">
        <div className="flex min-h-[100svh] flex-col justify-end pt-[42svh] pb-[calc(7svh+4.5rem)] lg:col-span-6 lg:col-start-1 lg:justify-center lg:py-28 xl:col-span-5">
          <h1 id="hero-title" data-pixel-avoid className="display leading-[1.02] text-[clamp(3.25rem,15.75vw,6.3rem)] lg:text-[clamp(4.5rem,7.6vw,8.6rem)]">
            <Line delay={0.35} className="text-bone">
              {project.titleLines[0]}
            </Line>
            <Line delay={0.5} className="text-ember">
              <span className="relative inline-block">
                {project.titleLines[1]}
                {/* trailing pixels — the word itself starting to break */}
                <span aria-hidden="true" className="absolute bottom-[0.16em] -left-[0.32em] flex items-end gap-[0.06em]">
                  <span className="size-[0.11em] bg-ember" />
                  <span className="size-[0.07em] bg-ember/70" />
                  <span className="size-[0.045em] bg-bone/50 motion-safe:animate-pulse" />
                </span>
              </span>
            </Line>
          </h1>

          <motion.p
            data-pixel-avoid
            className="ember-band display mt-6 self-start px-5 py-2 whitespace-nowrap text-[clamp(1.05rem,5.1vw,1.8rem)] text-ink sm:px-7 lg:mt-8 lg:text-[clamp(1.5rem,2.35vw,2.5rem)]"
            initial={{ opacity: 0, clipPath: 'inset(0 0 0 100%)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0 0%)' }}
            transition={{ duration: 1, delay: 1, ease }}
          >
            {project.headline}
          </motion.p>

          <motion.div
            data-pixel-avoid
            className="mt-6 flex flex-col gap-4 lg:mt-10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.45, ease }}
          >
            <p className="font-body text-base font-medium text-bone/80 sm:text-lg lg:text-xl">{project.support}</p>
            <div className="flex h-[3px] w-56 sm:w-72" aria-hidden="true">
              <span className="flex-[1.3] bg-bone/80" />
              <span className="flex-1 bg-ember" />
              <span className="flex-1 bg-bone/20" />
            </div>
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#manifesto"
        data-pixel-avoid
        aria-label="انزل للبيان"
        className="group absolute bottom-6 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full border-2 border-ember text-ember transition-colors hover:bg-ember hover:text-ink lg:bottom-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
      >
        <svg viewBox="0 0 24 24" className="size-6 motion-safe:animate-bounce" fill="none" aria-hidden="true">
          <path d="M6 9.5l6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
        </svg>
      </motion.a>
    </section>
  );
}
