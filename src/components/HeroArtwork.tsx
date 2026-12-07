import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { desktopArt, mobileArt, type Box, type HeroArt } from '../content/heroArt';
import manifest from '../assets/hero/manifest.json';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useElementSize } from '../hooks/useElementSize';
import { HeroParticles } from './HeroParticles';

/*
 * Layer 2 of the hero: the pre-rendered pixel-mosaic artwork, shown as delivered
 * (no runtime filters, thresholds or canvas re-sampling) at its intrinsic
 * aspect ratio. The asset holds one pixel per mosaic cell; the browser enlarges
 * it with nearest-neighbour scaling, so every cell is an exact square, and a CSS
 * mask tiled to the cell size cuts the thin gaps between squares.
 * Layer 3, the particle overlay, is drawn above it.
 *
 * The assets are looked up with a glob so a missing file is reported as a
 * missing dependency instead of breaking the build or being faked.
 */
const files = import.meta.glob<string>('../assets/hero/hero-{desktop,mobile}.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const DESKTOP_SRC = files['../assets/hero/hero-desktop.webp'];
const MOBILE_SRC = files['../assets/hero/hero-mobile.webp'];

if (import.meta.env.DEV) {
  if (!DESKTOP_SRC) console.warn('[hero] Missing dependency: src/assets/hero/hero-desktop.webp (run `npm run hero -- <desktop> <mobile>`)');
  if (!MOBILE_SRC) console.warn('[hero] Missing dependency: src/assets/hero/hero-mobile.webp (run `npm run hero -- <desktop> <mobile>`)');
}

type Meta = { width: number; height: number; offsetX: number; offsetY: number; cols: number; rows: number; cell: number };
const META = manifest as Record<string, Meta | undefined>;

/** Art-direction boxes are measured on the full source; shift them onto the trimmed frame. */
function onFrame(art: HeroArt, m: Meta | undefined): HeroArt {
  if (!m) return art;
  const shift = ([x, y, w, h]: Box): Box => [x - m.offsetX, y - m.offsetY, w, h];
  return { width: m.width, height: m.height, faces: art.faces.map(shift), group: shift(art.group) };
}

/** Gap mask tiled to the exact (integer) cell size: one device pixel between squares. */
function gridMask(cell: number, dpr: number) {
  const gap = cell * dpr >= 6 ? Math.max(1, Math.round(cell * dpr * 0.12)) / dpr : 1 / dpr;
  const image = `linear-gradient(to right, #000 calc(100% - ${gap}px), transparent 0), linear-gradient(to bottom, #000 calc(100% - ${gap}px), transparent 0)`;
  const size = `${cell}px ${cell}px`;
  return {
    maskImage: image,
    WebkitMaskImage: image,
    maskSize: size,
    WebkitMaskSize: size,
    maskComposite: 'intersect',
    WebkitMaskComposite: 'source-in',
  } as const;
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const boxStyle = (b: Box, art: HeroArt) => ({
  left: pct(b[0], art.width),
  top: pct(b[1], art.height),
  width: pct(b[2], art.width),
  height: pct(b[3], art.height),
});

export function HeroArtwork({ label }: { label: string }) {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const meta = META[desktop ? 'hero-desktop' : 'hero-mobile'];
  const art = onFrame(desktop ? desktopArt : mobileArt, meta);
  const src = desktop ? DESKTOP_SRC : MOBILE_SRC;
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { width: W, height: H } = useElementSize(stageRef);
  const [dpr, setDpr] = useState(1);
  useEffect(() => setDpr(window.devicePixelRatio || 1), [W, H]);

  // Snap the display size to a whole number of device pixels per cell, so every square
  // is identical and the gaps form a perfectly regular grid.
  //   Desktop: ≤ 72 % of the width, ≤ 1360 px, ≤ 88 % of the height; left edge, centred vertically.
  //   Mobile:  ≤ full width, ≤ 47 % of the height (faces end above the headline); centred at the top.
  const ratio = art.width / art.height;
  const target = desktop ? Math.min(W * 0.72, 1360, H * 0.88 * ratio) : Math.min(W, H * 0.47);
  const cols = meta?.cols || 0;
  // Quantised in DEVICE pixels: on 2× screens cells can be 4.5 CSS px, still exact on the panel.
  const cell = cols ? Math.max(2, Math.floor((target * dpr) / cols)) / dpr : 0;
  const fw = cols ? cell * cols : Math.round(target);
  const fh = cols ? cell * (meta?.rows ?? 0) : Math.round(target / ratio);
  const frame = desktop
    ? { left: 0, top: Math.round(((H - fh) / 2 + 24) * dpr) / dpr, width: fw, height: fh }
    : { left: Math.round(((W - fw) / 2) * dpr) / dpr, top: 0, width: fw, height: fh };
  // Keyed by source, so switching breakpoints never shows a stale state.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const loaded = loadedSrc === src;
  const failed = failedSrc === src;

  // Missing asset or decode failure: leave the space empty (the typography still
  // works on its own) rather than invent a replacement.
  const missing = !src || failed;

  return (
    <div ref={stageRef} aria-hidden={missing ? true : undefined} className="pointer-events-none absolute inset-0 -z-10">
      {!missing && W > 0 && (
        // Never stretched: width and height are both whole multiples of the same cell.
        <div ref={frameRef} className="absolute" style={frame}>
          <motion.img
            key={src}
            src={src}
            alt={label}
            width={art.width}
            height={art.height}
            decoding="async"
            fetchPriority="high"
            draggable={false}
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className="absolute inset-0 block h-full w-full select-none [image-rendering:pixelated]"
            // The edge dissolve is part of the asset (cells drop out towards the frame edge).
            style={cols ? gridMask(cell, dpr) : undefined}
            initial={false}
            animate={{ opacity: loaded ? 1 : 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          />
          {/* Protected zone: the background expressions keep out of the group (and so of every face). */}
          <div data-pixel-avoid aria-hidden="true" className="absolute" style={boxStyle(art.group, art)} />
        </div>
      )}
      {!missing && <HeroParticles art={art} frameRef={frameRef} active={loaded} compact={!desktop} />}
    </div>
  );
}
