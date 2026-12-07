import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { artwork, expressions, project } from '../content/copy';
import { useElementSize } from '../hooks/useElementSize';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { HeroArtwork } from './HeroArtwork';
import { MinimalNavigation } from './MinimalNavigation';
import { PixelParticles } from './PixelParticles';
import { ShadowEchoes } from './ShadowEchoes';
import { ShadowLighting } from './ShadowLighting';

/*
 * SHADOW GENERATION: the single-screen experience. Layers, back to front:
 *   ShadowBackground (App) → HeroArtwork (image + darkness + lit window)
 *   → PixelParticles (canvas) → ShadowEchoes (HTML text) → typography → navigation
 * ShadowLighting drives the light for all of them.
 *
 * Entrance: environment (0 s) → portrait emerges (0.25–2.6 s) → fragments (1.2 s)
 * → title (0.7 s) → statement (1.3 s) → echoes (≈2.6 s). All text is in the
 * DOM from the first paint; nothing waits on the animation.
 */
const ease = [0.16, 1, 0.3, 1] as const;

function Line({ children, delay, className }: { children: ReactNode; delay: number; className: string }) {
  return (
    <span className="-mb-[0.1em] block overflow-y-clip pb-[0.12em]">
      <motion.span className={`block ${className}`} initial={{ y: '106%' }} animate={{ y: '0%' }} transition={{ duration: 1.2, delay, ease }}>
        {children}
      </motion.span>
    </span>
  );
}

function FadeIn({ children, delay, className }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <motion.div
      data-echo-avoid
      className={className}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

export function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(rootRef);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const reduced = useReducedMotion() ?? false;
  const layout = desktop ? 'desktop' : 'mobile';
  const textRef = useRef<HTMLDivElement>(null);
  const [textLeft, setTextLeft] = useState(0);
  useLayoutEffect(() => {
    const t = textRef.current?.getBoundingClientRect();
    const r = rootRef.current?.getBoundingClientRect();
    if (t && r) setTextLeft(Math.round(t.left - r.left));
  }, [width, height, desktop]);

  return (
    <div ref={rootRef} className="relative isolate h-[100svh] min-h-[600px] w-full overflow-hidden">
      <ShadowLighting root={rootRef} reduced={reduced} compact={!desktop} />
      <HeroArtwork layout={layout} width={width} height={height} textLeft={textLeft} label={artwork.label} reduced={reduced} />
      <PixelParticles width={width} height={height} reduced={reduced} compact={!desktop} />
      <ShadowEchoes phrases={expressions} root={rootRef} width={width} height={height} compact={!desktop} reduced={reduced} />

      <MinimalNavigation showHint={desktop && !reduced} />

      <main className="relative z-10 mx-auto flex h-full max-w-[1760px] flex-col justify-end px-5 pb-[max(2.25rem,calc(env(safe-area-inset-bottom)+1.5rem))] sm:px-8 lg:justify-center lg:px-14 lg:pb-0">
        <div ref={textRef} className="lg:w-[40%] lg:min-w-[30rem]">
          <h1
            id="hero-title"
            data-echo-avoid
            className="font-display text-[clamp(3.1rem,14.5vw,6rem)] leading-[1.06] font-black lg:text-[clamp(4.75rem,7.4vw,11rem)]"
          >
            <Line delay={0.7} className="text-bone">
              {project.titleLines[0]}
            </Line>
            <Line delay={0.85} className="text-ember">
              {project.titleLines[1]}
            </Line>
          </h1>

          <FadeIn delay={1.3} className="mt-5 flex items-center gap-4 lg:mt-9 lg:gap-5">
            <span aria-hidden="true" className="h-[3px] w-7 shrink-0 bg-ember lg:w-10" />
            <p className="font-display text-[clamp(1.12rem,5.2vw,1.6rem)] leading-snug font-bold text-bone lg:text-[clamp(1.5rem,2.1vw,2.6rem)]">
              {project.headline}
            </p>
          </FadeIn>

          <FadeIn delay={1.5} className="mt-3 lg:mt-5">
            <p className="font-body text-base font-medium text-bone/70 lg:text-[clamp(1.05rem,1.15vw,1.4rem)]">{project.support}</p>
          </FadeIn>

          <FadeIn delay={1.7} className="mt-5 max-w-[34rem] border-t border-bone/10 pt-4 lg:mt-10 lg:pt-6">
            <p className="font-body text-[0.95rem] leading-relaxed text-bone/55 lg:text-[clamp(1rem,1vw,1.2rem)]">
              {project.narrative.map((part, i) =>
                part.quote ? (
                  <q key={i} className="font-bold text-bone/90 [quotes:none]">
                    {part.text}
                  </q>
                ) : (
                  <span key={i}>{part.text}</span>
                ),
              )}
            </p>
          </FadeIn>
        </div>
      </main>
    </div>
  );
}
