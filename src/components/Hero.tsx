import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { content } from '../content';
import { useElementSize } from '../hooks/useElementSize';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { HeroArtwork } from './HeroArtwork';
import { MinimalFooter } from './MinimalFooter';
import { MinimalNavigation } from './MinimalNavigation';
import { PixelEnvironment } from './PixelEnvironment';
import { ShadowEchoes } from './ShadowEchoes';
import { ShadowLighting } from './ShadowLighting';
import { StickerEngine } from './StickerEngine';

/*
 * SHADOW GENERATION: the single-screen experience. Layers, back to front:
 *   ShadowBackground (App) → HeroArtwork (image + darkness + lit window)
 *   → PixelEnvironment (canvas) → ShadowEchoes (HTML text) → HeroTypography
 *   → StickerEngine (the owner's stickers, easter eggs) → MinimalNavigation + MinimalFooter
 * ShadowLighting drives the light for all of them.
 *
 * Desktop: one composition, artwork ≈ 60–65 % of the width on the left, the
 * typography in the remaining column on the right (RTL start).
 * Mobile: brand → portrait → transition → title → statement → support → narrative;
 * the screen grows rather than letting the text run over the faces.
 *
 * Entrance (MotionController): 0–0.5 s title, statement and group are already
 * there and the first fragments appear → 0.5–1.2 s the shadows and pixel
 * clusters deepen → 1.2–2 s the echoes begin and the light wakes → then a calm
 * ambient state. All text is in the DOM from the first paint; nothing essential
 * waits on the animation.
 */
const ease = [0.16, 1, 0.3, 1] as const;

function Line({ children, delay, className }: { children: ReactNode; delay: number; className: string }) {
  return (
    <span className="-mb-[0.1em] block overflow-y-clip pb-[0.12em]">
      <motion.span className={`block ${className}`} initial={{ y: '106%' }} animate={{ y: '0%' }} transition={{ duration: 0.9, delay, ease }}>
        {children}
      </motion.span>
    </span>
  );
}

function FadeIn({ children, delay, className, ...data }: { children: ReactNode; delay: number; className?: string; 'data-narrative'?: boolean }) {
  return (
    <motion.div
      {...data}
      data-echo-avoid
      className={className}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

export function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(rootRef);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const mouse = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion() ?? false;
  const layout = desktop ? 'desktop' : 'mobile';
  const textRef = useRef<HTMLDivElement>(null);
  const [textLeft, setTextLeft] = useState(0);
  const [viewHeight, setViewHeight] = useState(0);
  const [faceEnd, setFaceEnd] = useState(0);
  const [lightOn, setLightOn] = useState(true);
  useLayoutEffect(() => {
    const t = textRef.current?.getBoundingClientRect();
    const r = rootRef.current?.getBoundingClientRect();
    if (t && r) setTextLeft(Math.round(t.left - r.left));
  }, [width, height, desktop]);
  // The visible viewport (the hero itself may grow taller on short phones).
  useEffect(() => {
    const read = () => setViewHeight(window.innerHeight);
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  const onFaceEnd = useCallback((y: number) => setFaceEnd(Math.round(y)), []);

  return (
    <div ref={rootRef} className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden lg:h-[100svh] lg:min-h-[640px]">
      <ShadowLighting root={rootRef} reduced={reduced} compact={!desktop} interactive={lightOn} />
      <HeroArtwork
        layout={layout}
        width={width}
        height={height}
        viewHeight={viewHeight}
        textLeft={textLeft}
        label={content.hero.artworkAlt}
        reduced={reduced}
        onFaceEnd={onFaceEnd}
      />
      <PixelEnvironment root={rootRef} width={width} height={height} viewHeight={viewHeight} reduced={reduced} compact={!desktop} />
      <ShadowEchoes root={rootRef} width={width} height={height} compact={!desktop} reduced={reduced} />

      <StickerEngine root={rootRef} compact={!desktop} reduced={reduced} />

      <MinimalNavigation showLight={desktop && mouse && !reduced} lightOn={lightOn} onToggleLight={() => setLightOn((v) => !v)} />

      <main
        className="relative z-10 flex w-full flex-1 flex-col justify-end px-5 pb-4 sm:px-8 lg:justify-center lg:px-[max(3.5rem,4vw)] lg:pt-16 lg:pb-0"
        // Mobile: the text never starts above the last face (the screen grows instead).
        style={!desktop && faceEnd ? { paddingTop: faceEnd - 8 } : undefined}
      >
        <div ref={textRef} data-text-column className="lg:w-[34%] lg:min-w-[25rem]">
          <h1
            id="hero-title"
            data-echo-avoid
            className="font-display text-[clamp(3.1rem,14.5vw,6rem)] leading-[1.06] font-black lg:text-[clamp(4.5rem,6.9vw,10.5rem)]"
          >
            {/* Title lines from content.json: warm white, the last one orange. */}
            {content.hero.titleLines.map((line, i, lines) => (
              <Line key={i} delay={0.05 + i * 0.1} className={i === lines.length - 1 && lines.length > 1 ? 'text-ember' : 'text-bone'}>
                {line}
              </Line>
            ))}
          </h1>

          <FadeIn delay={0.3} className="mt-5 flex items-center gap-4 lg:mt-9 lg:gap-5">
            <span aria-hidden="true" className="h-[3px] w-7 shrink-0 bg-ember lg:w-10" />
            <p className="font-display text-[clamp(1.12rem,5.2vw,1.6rem)] leading-snug font-bold text-pretty break-words text-bone lg:text-[clamp(1.5rem,2.1vw,2.6rem)]">
              {content.hero.headline}
            </p>
          </FadeIn>

          <FadeIn delay={0.4} className="mt-3 lg:mt-5">
            <p className="font-body text-base font-medium text-pretty break-words text-bone/70 lg:text-[clamp(1.05rem,1.15vw,1.4rem)]">{content.hero.support}</p>
          </FadeIn>

          <FadeIn delay={0.5} data-narrative className="mt-5 max-w-[34rem] border-t border-bone/10 pt-4 lg:mt-10 lg:pt-6">
            <p className="font-body text-[0.95rem] leading-relaxed text-pretty break-words text-bone/55 lg:text-[clamp(1rem,1vw,1.2rem)]">
              {content.hero.narrative.map((part, i) =>
                part.highlight ? (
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

      <MinimalFooter />
    </div>
  );
}
